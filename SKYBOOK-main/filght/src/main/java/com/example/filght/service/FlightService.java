package com.example.filght.service;

import com.example.filght.bean.*;
import com.example.filght.dao.BookingRepository;
import com.example.filght.dao.FlightRepository;
import com.example.filght.dao.SeatRepository;
import com.example.filght.dto.FlightDto;
import com.example.filght.dto.FlightRequest;
import com.example.filght.dto.SeatDto;
import com.example.filght.exception.BadRequestException;
import com.example.filght.exception.ConflictException;
import com.example.filght.exception.ResourceNotFoundException;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class FlightService {

    private static final String[] SEAT_COLUMNS = {"A", "B", "C", "D", "E", "F"};
    private static final SeatType[] COLUMN_TYPES = {
            SeatType.WINDOW, SeatType.MIDDLE, SeatType.AISLE,
            SeatType.AISLE, SeatType.MIDDLE, SeatType.WINDOW
    };

    private final FlightRepository flightRepository;
    private final SeatRepository seatRepository;
    private final BookingRepository bookingRepository;

    public FlightService(
            FlightRepository flightRepository,
            SeatRepository seatRepository,
            BookingRepository bookingRepository
    ) {
        this.flightRepository = flightRepository;
        this.seatRepository = seatRepository;
        this.bookingRepository = bookingRepository;
    }

    @Transactional
    public FlightDto createFlight(FlightRequest request) {
        String normalizedNumber = request.getFlightNumber().trim().toUpperCase();
        if (flightRepository.existsByFlightNumberIgnoreCase(normalizedNumber)) {
            throw new ConflictException("Flight number already exists: " + normalizedNumber);
        }
        validateTimes(request.getDepartureTime(), request.getArrivalTime());

        Flight flight = new Flight();
        applyRequestFields(flight, request, normalizedNumber);
        flight.setAvailableSeats(request.getTotalSeats());
        Flight saved = flightRepository.save(flight);

        List<Seat> seats = generateSeatsForFlight(saved);
        seatRepository.saveAll(seats);
        return FlightDto.fromEntity(saved);
    }

    @Transactional
    public FlightDto updateFlight(Long id, FlightRequest request) {
        Flight flight = flightRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Flight not found with id: " + id));

        String normalizedNumber = request.getFlightNumber().trim().toUpperCase();
        if (!flight.getFlightNumber().equalsIgnoreCase(normalizedNumber)
                && flightRepository.existsByFlightNumberIgnoreCase(normalizedNumber)) {
            throw new ConflictException("Flight number already exists: " + normalizedNumber);
        }
        validateTimes(request.getDepartureTime(), request.getArrivalTime());

        List<Seat> existingSeats = seatRepository.findByFlightIdOrderByIdAsc(id);
        long bookedCount = existingSeats.stream().filter(Seat::isBooked).count();
        if (request.getTotalSeats() < bookedCount) {
            throw new BadRequestException("Total seats cannot be less than already booked seats (" + bookedCount + ")");
        }

        boolean seatCountChanged = !Objects.equals(flight.getTotalSeats(), request.getTotalSeats());
        applyRequestFields(flight, request, normalizedNumber);

        if (seatCountChanged) {
            if (bookedCount > 0) {
                throw new BadRequestException("Cannot resize seat map after bookings exist on this flight");
            }
            existingSeats.clear();
            seatRepository.flush();
            flight.getSeats().clear();
            flightRepository.saveAndFlush(flight);
            List<Seat> regenerated = generateSeatsForFlight(flight);
            seatRepository.saveAll(regenerated);
            flight.setAvailableSeats(regenerated.size());
        } else {
            for (Seat seat : existingSeats) {
                if (!seat.isBooked()) {
                    seat.setPrice(priceForClass(flight, seat.getSeatClass()));
                }
            }
            seatRepository.saveAll(existingSeats);
            flight.setAvailableSeats((int) existingSeats.stream().filter(s -> !s.isBooked()).count());
        }

        return FlightDto.fromEntity(flightRepository.save(flight));
    }

    @Transactional
    public void deleteFlight(Long id) {
        Flight flight = flightRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Flight not found with id: " + id));

        boolean hasBookings = bookingRepository.findAllByOrderByBookingDateDesc().stream()
                .anyMatch(b -> b.getFlight().getId().equals(id));
        if (hasBookings) {
            throw new ConflictException("Cannot delete flight with existing bookings. Set its status to CANCELLED instead.");
        }
        flightRepository.delete(flight);
    }

    public List<FlightDto> getAllFlightsForAdmin() {
        return flightRepository.findAllByOrderByDepartureTimeAsc()
                .stream()
                .map(FlightDto::fromEntity)
                .toList();
    }

    public FlightDto getFlightById(Long id) {
        Flight flight = flightRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Flight not found with id: " + id));
        return FlightDto.fromEntity(flight);
    }

    public List<SeatDto> getSeatsForFlight(Long flightId, SeatClass seatClass) {
        if (!flightRepository.existsById(flightId)) {
            throw new ResourceNotFoundException("Flight not found with id: " + flightId);
        }
        List<Seat> seats = seatClass != null
                ? seatRepository.findByFlightIdAndSeatClassOrderByIdAsc(flightId, seatClass)
                : seatRepository.findByFlightIdOrderByIdAsc(flightId);
        return seats.stream().map(SeatDto::fromEntity).toList();
    }

    public List<FlightDto> searchFlights(
            String origin,
            String destination,
            LocalDate date,
            Integer passengers,
            SeatClass cabinClass,
            String airline,
            BigDecimal minPrice,
            BigDecimal maxPrice,
            Integer maxStops,
            String departureSlot,
            String sortBy
    ) {
        Specification<Flight> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            predicates.add(cb.notEqual(root.get("status"), FlightStatus.CANCELLED));

            if (origin != null && !origin.isBlank()) {
                String pattern = "%" + origin.trim().toLowerCase() + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("origin")), pattern),
                        cb.like(cb.lower(root.get("originCode")), pattern)
                ));
            }
            if (destination != null && !destination.isBlank()) {
                String pattern = "%" + destination.trim().toLowerCase() + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("destination")), pattern),
                        cb.like(cb.lower(root.get("destinationCode")), pattern)
                ));
            }
            if (date != null) {
                LocalDateTime start = date.atStartOfDay();
                LocalDateTime end = date.plusDays(1).atStartOfDay();
                predicates.add(cb.greaterThanOrEqualTo(root.get("departureTime"), start));
                predicates.add(cb.lessThan(root.get("departureTime"), end));
            }
            if (passengers != null && passengers > 0) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("availableSeats"), passengers));
            }
            if (airline != null && !airline.isBlank()) {
                predicates.add(cb.equal(cb.lower(root.get("airlineName")), airline.trim().toLowerCase()));
            }
            if (minPrice != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("basePrice"), minPrice));
            }
            if (maxPrice != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("basePrice"), maxPrice));
            }
            if (maxStops != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("stops"), maxStops));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };

        Sort sort = resolveSort(sortBy, cabinClass);
        List<Flight> flights = flightRepository.findAll(spec, sort);

        return flights.stream()
                .filter(f -> matchesDepartureSlot(f.getDepartureTime(), departureSlot))
                .map(FlightDto::fromEntity)
                .toList();
    }

    public Map<String, Object> getFilterMetadata() {
        List<Flight> flights = flightRepository.findAllByOrderByDepartureTimeAsc();
        List<String> airlines = flights.stream()
                .map(Flight::getAirlineName)
                .distinct()
                .sorted()
                .toList();
        List<Map<String, String>> origins = flights.stream()
                .map(f -> Map.of("city", f.getOrigin(), "code", f.getOriginCode()))
                .distinct()
                .toList();
        List<Map<String, String>> destinations = flights.stream()
                .map(f -> Map.of("city", f.getDestination(), "code", f.getDestinationCode()))
                .distinct()
                .toList();

        return Map.of(
                "airlines", airlines,
                "origins", origins,
                "destinations", destinations
        );
    }

    private void validateTimes(LocalDateTime departure, LocalDateTime arrival) {
        if (!arrival.isAfter(departure)) {
            throw new BadRequestException("Arrival time must be after departure time");
        }
    }

    private void applyRequestFields(Flight flight, FlightRequest req, String normalizedNumber) {
        flight.setFlightNumber(normalizedNumber);
        flight.setAirlineName(req.getAirlineName().trim());
        flight.setOrigin(req.getOrigin().trim());
        flight.setOriginCode(req.getOriginCode().trim().toUpperCase());
        flight.setDestination(req.getDestination().trim());
        flight.setDestinationCode(req.getDestinationCode().trim().toUpperCase());
        flight.setDepartureTime(req.getDepartureTime());
        flight.setArrivalTime(req.getArrivalTime());
        long minutes = Duration.between(req.getDepartureTime(), req.getArrivalTime()).toMinutes();
        flight.setDurationMinutes((int) Math.max(minutes, 1));

        BigDecimal base = req.getBasePrice().setScale(2, RoundingMode.HALF_UP);
        BigDecimal business = req.getBusinessPrice() != null
                ? req.getBusinessPrice().setScale(2, RoundingMode.HALF_UP)
                : base.multiply(new BigDecimal("2.10")).setScale(2, RoundingMode.HALF_UP);
        BigDecimal first = req.getFirstClassPrice() != null
                ? req.getFirstClassPrice().setScale(2, RoundingMode.HALF_UP)
                : base.multiply(new BigDecimal("3.25")).setScale(2, RoundingMode.HALF_UP);

        flight.setBasePrice(base);
        flight.setBusinessPrice(business);
        flight.setFirstClassPrice(first);
        flight.setTotalSeats(req.getTotalSeats());
        flight.setAircraftType(req.getAircraftType() != null && !req.getAircraftType().isBlank()
                ? req.getAircraftType().trim() : "Airbus A320neo");
        flight.setStops(req.getStops() != null ? req.getStops() : 0);
        flight.setStatus(req.getStatus() != null ? req.getStatus() : FlightStatus.SCHEDULED);
    }

    private List<Seat> generateSeatsForFlight(Flight flight) {
        int total = flight.getTotalSeats();
        int totalRows = (int) Math.ceil(total / 6.0);
        int firstRows = total >= 18 ? Math.max(1, totalRows / 8) : 0;
        int businessRows = total >= 12 ? Math.max(1, totalRows / 4) : 0;

        List<Seat> seats = new ArrayList<>(total);
        int count = 0;
        for (int row = 1; row <= totalRows && count < total; row++) {
            SeatClass seatClass;
            if (row <= firstRows) {
                seatClass = SeatClass.FIRST;
            } else if (row <= firstRows + businessRows) {
                seatClass = SeatClass.BUSINESS;
            } else {
                seatClass = SeatClass.ECONOMY;
            }
            BigDecimal price = priceForClass(flight, seatClass);

            for (int col = 0; col < 6 && count < total; col++) {
                Seat seat = new Seat();
                seat.setFlight(flight);
                seat.setSeatNumber(row + SEAT_COLUMNS[col]);
                seat.setSeatClass(seatClass);
                seat.setSeatType(COLUMN_TYPES[col]);
                seat.setPrice(price);
                seat.setBooked(false);
                seats.add(seat);
                count++;
            }
        }
        return seats;
    }

    private BigDecimal priceForClass(Flight flight, SeatClass seatClass) {
        return switch (seatClass) {
            case FIRST -> flight.getFirstClassPrice();
            case BUSINESS -> flight.getBusinessPrice();
            case ECONOMY -> flight.getBasePrice();
        };
    }

    private boolean matchesDepartureSlot(LocalDateTime departureTime, String slot) {
        if (slot == null || slot.isBlank()) {
            return true;
        }
        int hour = departureTime.getHour();
        return switch (slot.trim().toUpperCase()) {
            case "MORNING" -> hour >= 5 && hour < 12;
            case "AFTERNOON" -> hour >= 12 && hour < 17;
            case "EVENING" -> hour >= 17 && hour < 21;
            case "NIGHT" -> hour >= 21 || hour < 5;
            default -> true;
        };
    }

    private Sort resolveSort(String sortBy, SeatClass cabinClass) {
        String priceField = "basePrice";
        if (cabinClass == SeatClass.BUSINESS) {
            priceField = "businessPrice";
        } else if (cabinClass == SeatClass.FIRST) {
            priceField = "firstClassPrice";
        }

        if (sortBy == null || sortBy.isBlank()) {
            return Sort.by(Sort.Direction.ASC, "departureTime");
        }
        return switch (sortBy.trim().toLowerCase()) {
            case "price_asc" -> Sort.by(Sort.Direction.ASC, priceField);
            case "price_desc" -> Sort.by(Sort.Direction.DESC, priceField);
            case "duration_asc" -> Sort.by(Sort.Direction.ASC, "durationMinutes");
            default -> Sort.by(Sort.Direction.ASC, "departureTime");
        };
    }
}
