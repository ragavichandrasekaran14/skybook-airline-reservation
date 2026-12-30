package com.example.filght.controller;

import com.example.filght.bean.SeatClass;
import com.example.filght.dto.FlightDto;
import com.example.filght.dto.SeatDto;
import com.example.filght.service.FlightService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/flights")
public class FlightController {

    private final FlightService flightService;

    public FlightController(FlightService flightService) {
        this.flightService = flightService;
    }

    @GetMapping
    public ResponseEntity<List<FlightDto>> searchFlights(
            @RequestParam(required = false) String origin,
            @RequestParam(required = false) String destination,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam(required = false) Integer passengers,
            @RequestParam(required = false) SeatClass cabinClass,
            @RequestParam(required = false) String airline,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false) Integer maxStops,
            @RequestParam(required = false) String departureSlot,
            @RequestParam(required = false) String sortBy
    ) {
        return ResponseEntity.ok(flightService.searchFlights(
                origin, destination, date, passengers, cabinClass,
                airline, minPrice, maxPrice, maxStops, departureSlot, sortBy
        ));
    }

    @GetMapping("/filters")
    public ResponseEntity<Map<String, Object>> getFilterMetadata() {
        return ResponseEntity.ok(flightService.getFilterMetadata());
    }

    @GetMapping("/{id}")
    public ResponseEntity<FlightDto> getFlightById(@PathVariable Long id) {
        return ResponseEntity.ok(flightService.getFlightById(id));
    }

    @GetMapping("/{id}/seats")
    public ResponseEntity<List<SeatDto>> getFlightSeats(
            @PathVariable Long id,
            @RequestParam(required = false) SeatClass seatClass
    ) {
        return ResponseEntity.ok(flightService.getSeatsForFlight(id, seatClass));
    }
}
