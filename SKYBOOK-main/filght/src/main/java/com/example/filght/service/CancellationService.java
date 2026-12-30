package com.example.filght.service;

import com.example.filght.bean.*;
import com.example.filght.dao.*;
import com.example.filght.dto.CancellationDto;
import com.example.filght.dto.CancellationRequest;
import com.example.filght.exception.ConflictException;
import com.example.filght.exception.ResourceNotFoundException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Objects;

@Service
public class CancellationService {

    private final BookingRepository bookingRepository;
    private final FlightRepository flightRepository;
    private final SeatRepository seatRepository;
    private final PaymentRepository paymentRepository;
    private final CancellationRepository cancellationRepository;

    public CancellationService(
            BookingRepository bookingRepository,
            FlightRepository flightRepository,
            SeatRepository seatRepository,
            PaymentRepository paymentRepository,
            CancellationRepository cancellationRepository
    ) {
        this.bookingRepository = bookingRepository;
        this.flightRepository = flightRepository;
        this.seatRepository = seatRepository;
        this.paymentRepository = paymentRepository;
        this.cancellationRepository = cancellationRepository;
    }

    @Transactional
    public CancellationDto cancelBooking(String requesterEmail, boolean isAdmin, CancellationRequest request) {
        Booking booking = bookingRepository.findById(request.getBookingId())
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with id: " + request.getBookingId()));

        if (!isAdmin && !booking.getUser().getEmail().equalsIgnoreCase(requesterEmail)) {
            throw new AccessDeniedException("You are not authorized to cancel this booking");
        }
        if (booking.getStatus() == BookingStatus.CANCELLED || cancellationRepository.findByBookingId(booking.getId()).isPresent()) {
            throw new ConflictException("Booking is already cancelled");
        }

        Flight flight = flightRepository.findByIdForUpdate(booking.getFlight().getId())
                .orElseThrow(() -> new ResourceNotFoundException("Flight not found"));

        List<Long> seatIds = booking.getPassengers().stream()
                .map(Passenger::getSeat)
                .filter(Objects::nonNull)
                .map(Seat::getId)
                .toList();

        if (!seatIds.isEmpty()) {
            List<Seat> lockedSeats = seatRepository.findAllByFlightIdAndIdInForUpdate(flight.getId(), seatIds);
            for (Seat seat : lockedSeats) {
                seat.setBooked(false);
            }
            seatRepository.saveAll(lockedSeats);
        }

        for (Passenger passenger : booking.getPassengers()) {
            passenger.setSeat(null);
        }

        long available = seatRepository.countByFlightIdAndBookedFalse(flight.getId());
        flight.setAvailableSeats((int) available);
        flightRepository.save(flight);

        BigDecimal fee = BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        BigDecimal refund = BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        String refundStatus = "NO_PAYMENT_COLLECTED";

        if (booking.getStatus() == BookingStatus.CONFIRMED && booking.getPayment() != null) {
            long hoursUntilDeparture = Duration.between(LocalDateTime.now(), flight.getDepartureTime()).toHours();
            BigDecimal feeRate = hoursUntilDeparture >= 24 ? new BigDecimal("0.15") : new BigDecimal("0.30");
            fee = booking.getTotalAmount().multiply(feeRate).setScale(2, RoundingMode.HALF_UP);
            refund = booking.getTotalAmount().subtract(fee).max(BigDecimal.ZERO).setScale(2, RoundingMode.HALF_UP);
            refundStatus = "PROCESSED";

            Payment payment = booking.getPayment();
            payment.setStatus(PaymentStatus.REFUNDED);
            paymentRepository.save(payment);
        }

        booking.setStatus(BookingStatus.CANCELLED);

        Cancellation cancellation = new Cancellation();
        cancellation.setBooking(booking);
        cancellation.setReason(request.getReason().trim());
        cancellation.setCancellationFee(fee);
        cancellation.setRefundAmount(refund);
        cancellation.setCancelledAt(LocalDateTime.now());
        cancellation.setRefundStatus(refundStatus);
        booking.setCancellation(cancellation);

        Cancellation saved = cancellationRepository.save(cancellation);
        bookingRepository.save(booking);
        return CancellationDto.fromEntity(saved);
    }

    @Transactional(readOnly = true)
    public CancellationDto getCancellationByBookingId(Long bookingId, String requesterEmail, boolean isAdmin) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with id: " + bookingId));
        if (!isAdmin && !booking.getUser().getEmail().equalsIgnoreCase(requesterEmail)) {
            throw new AccessDeniedException("You are not authorized to view this cancellation");
        }
        Cancellation cancellation = cancellationRepository.findByBookingId(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("No cancellation found for booking id: " + bookingId));
        return CancellationDto.fromEntity(cancellation);
    }
}
