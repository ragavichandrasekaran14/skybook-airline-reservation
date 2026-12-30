package com.example.filght.service;

import com.example.filght.bean.Booking;
import com.example.filght.bean.BookingStatus;
import com.example.filght.dao.BookingRepository;
import com.example.filght.dto.ETicketDto;
import com.example.filght.exception.BadRequestException;
import com.example.filght.exception.ResourceNotFoundException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class TicketService {

    private final BookingRepository bookingRepository;

    public TicketService(BookingRepository bookingRepository) {
        this.bookingRepository = bookingRepository;
    }

    @Transactional(readOnly = true)
    public ETicketDto getTicketByBookingId(Long bookingId, String requesterEmail, boolean isAdmin) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with id: " + bookingId));
        return buildTicket(booking, requesterEmail, isAdmin);
    }

    @Transactional(readOnly = true)
    public ETicketDto getTicketByPnr(String pnr, String requesterEmail, boolean isAdmin) {
        Booking booking = bookingRepository.findByPnrNumberIgnoreCase(pnr.trim())
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with PNR: " + pnr));
        return buildTicket(booking, requesterEmail, isAdmin);
    }

    private ETicketDto buildTicket(Booking booking, String requesterEmail, boolean isAdmin) {
        if (!isAdmin && !booking.getUser().getEmail().equalsIgnoreCase(requesterEmail)) {
            throw new AccessDeniedException("You are not authorized to view this e-ticket");
        }
        if (booking.getStatus() == BookingStatus.PENDING_PAYMENT) {
            throw new BadRequestException("E-ticket is generated after payment is completed");
        }
        return ETicketDto.fromBooking(booking);
    }
}
