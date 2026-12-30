package com.example.filght.dao;

import com.example.filght.bean.Booking;
import com.example.filght.bean.BookingStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

public interface BookingRepository extends JpaRepository<Booking, Long> {
    Optional<Booking> findByPnrNumberIgnoreCase(String pnrNumber);
    boolean existsByPnrNumber(String pnrNumber);
    List<Booking> findByUserIdOrderByBookingDateDesc(Long userId);
    List<Booking> findAllByOrderByBookingDateDesc();
    long countByStatus(BookingStatus status);

    @Query("SELECT COALESCE(SUM(b.totalAmount), 0) FROM Booking b WHERE b.status = com.example.filght.bean.BookingStatus.CONFIRMED")
    BigDecimal sumConfirmedRevenue();
}
