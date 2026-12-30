package com.example.filght.dao;

import com.example.filght.bean.Seat;
import com.example.filght.bean.SeatClass;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface SeatRepository extends JpaRepository<Seat, Long> {
    List<Seat> findByFlightIdOrderByIdAsc(Long flightId);
    List<Seat> findByFlightIdAndSeatClassOrderByIdAsc(Long flightId, SeatClass seatClass);
    long countByFlightIdAndBookedFalse(Long flightId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT s FROM Seat s WHERE s.flight.id = :flightId AND s.id IN :seatIds")
    List<Seat> findAllByFlightIdAndIdInForUpdate(@Param("flightId") Long flightId, @Param("seatIds") List<Long> seatIds);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT s FROM Seat s WHERE s.flight.id = :flightId AND s.booked = false ORDER BY s.id ASC")
    List<Seat> findAvailableByFlightIdForUpdate(@Param("flightId") Long flightId);
}
