package com.example.filght.service;

import com.example.filght.bean.BookingStatus;
import com.example.filght.bean.FlightStatus;
import com.example.filght.dao.BookingRepository;
import com.example.filght.dao.FlightRepository;
import com.example.filght.dao.UserRepository;
import com.example.filght.dto.AdminDashboardDto;
import com.example.filght.dto.BookingDto;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AdminDashboardService {

    private final UserRepository userRepository;
    private final FlightRepository flightRepository;
    private final BookingRepository bookingRepository;

    public AdminDashboardService(
            UserRepository userRepository,
            FlightRepository flightRepository,
            BookingRepository bookingRepository
    ) {
        this.userRepository = userRepository;
        this.flightRepository = flightRepository;
        this.bookingRepository = bookingRepository;
    }

    @Transactional(readOnly = true)
    public AdminDashboardDto getDashboardStats() {
        AdminDashboardDto dto = new AdminDashboardDto();
        dto.setTotalUsers(userRepository.count());
        dto.setTotalFlights(flightRepository.count());
        dto.setScheduledFlights(flightRepository.countByStatus(FlightStatus.SCHEDULED));
        dto.setTotalBookings(bookingRepository.count());
        dto.setConfirmedBookings(bookingRepository.countByStatus(BookingStatus.CONFIRMED));
        dto.setPendingBookings(bookingRepository.countByStatus(BookingStatus.PENDING_PAYMENT));
        dto.setCancelledBookings(bookingRepository.countByStatus(BookingStatus.CANCELLED));
        dto.setTotalRevenue(bookingRepository.sumConfirmedRevenue());

        List<BookingDto> recent = bookingRepository.findAllByOrderByBookingDateDesc()
                .stream()
                .limit(8)
                .map(BookingDto::fromEntity)
                .toList();
        dto.setRecentBookings(recent);
        return dto;
    }
}
