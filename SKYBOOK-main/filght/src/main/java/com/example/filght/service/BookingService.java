package com.example.filght.service;

import com.example.filght.bean.*;
import com.example.filght.dao.BookingRepository;
import com.example.filght.dao.FlightRepository;
import com.example.filght.dao.SeatRepository;
import com.example.filght.dao.UserRepository;
import com.example.filght.dto.BookingDto;
import com.example.filght.dto.BookingRequest;
import com.example.filght.dto.PassengerRequest;
import com.example.filght.exception.BadRequestException;
import com.example.filght.exception.ConflictException;
import com.example.filght.exception.ResourceNotFoundException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.*;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class BookingService {

    private static final String PNR_CHARS = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
    private static final SecureRandom RANDOM = new SecureRandom();

    private final BookingRepository bookingRepository;
    private final FlightRepository flightRepository;
    private final SeatRepository seatRepository;
    private final UserRepository userRepository;

    public BookingService(
            BookingRepository bookingRepository,
            FlightRepository flightRepository,
            SeatRepository seatRepository,
            UserRepository userRepository
    ) {
        this.bookingRepository = bookingRepository;
        this.flightRepository = flightRepository;
        this.seatRepository = seatRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public BookingDto createBooking(String userEmail, BookingRequest request) {
        User user = userRepository.findByEmailIgnoreCase(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Flight flight = flightRepository.findByIdForUpdate(request.getFlightId())
                .orElseThrow(() -> new ResourceNotFoundException("Flight not found with id: " + request.getFlightId()));

        if (flight.getStatus() == FlightStatus.CANCELLED || flight.getStatus() == FlightStatus.COMPLETED) {
            throw new BadRequestException("Flight is not available for booking (status: " + flight.getStatus() + ")");
        }

        List<PassengerRequest> passengerRequests = request.getPassengers();
        int passengerCount = passengerRequests.size();
        if (flight.getAvailableSeats() < passengerCount) {
            throw new ConflictException("Not enough seats available on this flight");
        }

        List<Long> requestedSeatIds = passengerRequests.stream()
                .map(PassengerRequest::getSeatId)
                .toList();
        Set<Long> uniqueSeatIds = new HashSet<>(requestedSeatIds);
        if (uniqueSeatIds.size() != requestedSeatIds.size()) {
            throw new BadRequestException("Each passenger must select a distinct seat");
        }

        List<Seat> lockedSeats = seatRepository.findAllByFlightIdAndIdInForUpdate(flight.getId(), requestedSeatIds);
        if (lockedSeats.size() != requestedSeatIds.size()) {
            throw new BadRequestException("One or more selected seats do not belong to this flight");
        }

        Map<Long, Seat> seatById = lockedSeats.stream()
                .collect(Collectors.toMap(Seat::getId, Function.identity()));

        BigDecimal totalAmount = BigDecimal.ZERO;
        for (Long seatId : requestedSeatIds) {
            Seat seat = seatById.get(seatId);
            if (seat.isBooked()) {
                throw new ConflictException("Seat " + seat.getSeatNumber() + " is already booked. Please choose another seat.");
            }
            seat.setBooked(true);
            totalAmount = totalAmount.add(seat.getPrice());
        }
        seatRepository.saveAll(lockedSeats);

        long remainingSeats = seatRepository.countByFlightIdAndBookedFalse(flight.getId());
        flight.setAvailableSeats((int) remainingSeats);
        flightRepository.save(flight);

        Booking booking = new Booking();
        booking.setPnrNumber(generateUniquePnr());
        booking.setUser(user);
        booking.setFlight(flight);
        booking.setBookingDate(LocalDateTime.now());
        booking.setTotalAmount(totalAmount);
        booking.setPassengerCount(passengerCount);
        booking.setCabinClass(request.getCabinClass() != null ? request.getCabinClass() : SeatClass.ECONOMY);
        booking.setStatus(BookingStatus.PENDING_PAYMENT);
        booking.setContactEmail(request.getContactEmail().trim());
        booking.setContactPhone(request.getContactPhone().trim());

        List<Passenger> passengers = new ArrayList<>(passengerCount);
        for (PassengerRequest pReq : passengerRequests) {
            Seat seat = seatById.get(pReq.getSeatId());
            Passenger passenger = new Passenger();
            passenger.setBooking(booking);
            passenger.setSeat(seat);
            passenger.setSeatNumber(seat.getSeatNumber());
            passenger.setFirstName(pReq.getFirstName().trim());
            passenger.setLastName(pReq.getLastName().trim());
            passenger.setAge(pReq.getAge());
            passenger.setGender(pReq.getGender().trim().toUpperCase());
            passenger.setIdProofNumber(pReq.getIdProofNumber() != null && !pReq.getIdProofNumber().isBlank()
                    ? pReq.getIdProofNumber().trim() : null);
            passengers.add(passenger);
        }
        booking.setPassengers(passengers);

        Booking saved = bookingRepository.save(booking);
        return BookingDto.fromEntity(saved);
    }

    @Transactional(readOnly = true)
    public List<BookingDto> getMyBookings(String userEmail) {
        User user = userRepository.findByEmailIgnoreCase(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return bookingRepository.findByUserIdOrderByBookingDateDesc(user.getId())
                .stream()
                .map(BookingDto::fromEntity)
                .toList();
    }

    @Transactional(readOnly = true)
    public BookingDto getBookingById(Long bookingId, String requesterEmail, boolean isAdmin) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with id: " + bookingId));
        enforceOwnershipOrAdmin(booking, requesterEmail, isAdmin);
        return BookingDto.fromEntity(booking);
    }

    @Transactional(readOnly = true)
    public BookingDto getBookingByPnr(String pnr, String requesterEmail, boolean isAdmin) {
        Booking booking = bookingRepository.findByPnrNumberIgnoreCase(pnr.trim())
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with PNR: " + pnr));
        enforceOwnershipOrAdmin(booking, requesterEmail, isAdmin);
        return BookingDto.fromEntity(booking);
    }

    @Transactional(readOnly = true)
    public List<BookingDto> getAllBookingsForAdmin() {
        return bookingRepository.findAllByOrderByBookingDateDesc()
                .stream()
                .map(BookingDto::fromEntity)
                .toList();
    }

    private void enforceOwnershipOrAdmin(Booking booking, String requesterEmail, boolean isAdmin) {
        if (!isAdmin && !booking.getUser().getEmail().equalsIgnoreCase(requesterEmail)) {
            throw new AccessDeniedException("You are not authorized to access this booking");
        }
    }

    private String generateUniquePnr() {
        for (int attempt = 0; attempt < 20; attempt++) {
            StringBuilder sb = new StringBuilder("SB");
            for (int i = 0; i < 6; i++) {
                sb.append(PNR_CHARS.charAt(RANDOM.nextInt(PNR_CHARS.length())));
            }
            String pnr = sb.toString();
            if (!bookingRepository.existsByPnrNumber(pnr)) {
                return pnr;
            }
        }
        throw new IllegalStateException("Unable to generate a unique PNR number");
    }
}
