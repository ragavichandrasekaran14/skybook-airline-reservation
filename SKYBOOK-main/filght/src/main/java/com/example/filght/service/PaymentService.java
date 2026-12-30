package com.example.filght.service;

import com.example.filght.bean.*;
import com.example.filght.dao.BookingRepository;
import com.example.filght.dao.PaymentRepository;
import com.example.filght.dto.PaymentDto;
import com.example.filght.dto.PaymentRequest;
import com.example.filght.exception.BadRequestException;
import com.example.filght.exception.ConflictException;
import com.example.filght.exception.ResourceNotFoundException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.UUID;

@Service
public class PaymentService {

    private final BookingRepository bookingRepository;
    private final PaymentRepository paymentRepository;

    public PaymentService(BookingRepository bookingRepository, PaymentRepository paymentRepository) {
        this.bookingRepository = bookingRepository;
        this.paymentRepository = paymentRepository;
    }

    @Transactional
    public PaymentDto processPayment(String userEmail, PaymentRequest request) {
        Booking booking = bookingRepository.findById(request.getBookingId())
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with id: " + request.getBookingId()));

        if (!booking.getUser().getEmail().equalsIgnoreCase(userEmail)) {
            throw new AccessDeniedException("You are not authorized to pay for this booking");
        }
        if (booking.getStatus() == BookingStatus.CANCELLED) {
            throw new BadRequestException("Cannot pay for a cancelled booking");
        }
        if (booking.getStatus() == BookingStatus.CONFIRMED || paymentRepository.findByBookingId(booking.getId()).isPresent()) {
            throw new ConflictException("Payment has already been completed for this booking");
        }

        String cardLastFour = validateAndExtractDetails(request);

        Payment payment = new Payment();
        payment.setBooking(booking);
        payment.setTransactionId("TXN-" + UUID.randomUUID().toString().replace("-", "").substring(0, 12).toUpperCase());
        payment.setAmount(booking.getTotalAmount());
        payment.setPaymentMethod(request.getPaymentMethod());
        payment.setCardLastFour(cardLastFour);
        payment.setStatus(PaymentStatus.SUCCESS);
        payment.setPaymentDate(LocalDateTime.now());

        booking.setStatus(BookingStatus.CONFIRMED);
        booking.setPayment(payment);

        Payment saved = paymentRepository.save(payment);
        bookingRepository.save(booking);
        return PaymentDto.fromEntity(saved);
    }

    @Transactional(readOnly = true)
    public PaymentDto getPaymentByBookingId(Long bookingId, String requesterEmail, boolean isAdmin) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with id: " + bookingId));
        if (!isAdmin && !booking.getUser().getEmail().equalsIgnoreCase(requesterEmail)) {
            throw new AccessDeniedException("You are not authorized to view this payment");
        }
        Payment payment = paymentRepository.findByBookingId(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("No payment record found for booking id: " + bookingId));
        return PaymentDto.fromEntity(payment);
    }

    private String validateAndExtractDetails(PaymentRequest request) {
        PaymentMethod method = request.getPaymentMethod();
        if (method == PaymentMethod.CREDIT_CARD || method == PaymentMethod.DEBIT_CARD) {
            String digits = request.getCardNumber() != null
                    ? request.getCardNumber().replaceAll("\\s+", "") : "";
            if (digits.length() < 12 || digits.length() > 19 || !digits.chars().allMatch(Character::isDigit)) {
                throw new BadRequestException("Please enter a valid card number (12-19 digits)");
            }
            if (request.getCardHolderName() == null || request.getCardHolderName().isBlank()) {
                throw new BadRequestException("Card holder name is required");
            }
            if (request.getCvv() == null || request.getCvv().trim().length() < 3) {
                throw new BadRequestException("Please enter a valid 3 or 4 digit CVV");
            }
            return digits.substring(digits.length() - 4);
        }
        if (method == PaymentMethod.UPI) {
            if (request.getUpiId() == null || !request.getUpiId().contains("@")) {
                throw new BadRequestException("Please enter a valid UPI ID (e.g. name@upi)");
            }
        }
        if (method == PaymentMethod.NET_BANKING) {
            if (request.getBankName() == null || request.getBankName().isBlank()) {
                throw new BadRequestException("Please select a bank for Net Banking");
            }
        }
        return null;
    }
}
