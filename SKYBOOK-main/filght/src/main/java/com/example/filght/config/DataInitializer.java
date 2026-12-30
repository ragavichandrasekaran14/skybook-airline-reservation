package com.example.filght.config;

import com.example.filght.bean.FlightStatus;
import com.example.filght.bean.Role;
import com.example.filght.bean.User;
import com.example.filght.dao.FlightRepository;
import com.example.filght.dao.UserRepository;
import com.example.filght.dto.FlightRequest;
import com.example.filght.service.FlightService;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Component
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final FlightRepository flightRepository;
    private final FlightService flightService;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(
            UserRepository userRepository,
            FlightRepository flightRepository,
            FlightService flightService,
            PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.flightRepository = flightRepository;
        this.flightService = flightService;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        if (!userRepository.existsByEmailIgnoreCase("admin@skybook.com")) {
            User admin = new User();
            admin.setFullName("SkyBook Administrator");
            admin.setEmail("admin@skybook.com");
            admin.setPassword(passwordEncoder.encode("Admin@123"));
            admin.setPhone("+1-800-759-2665");
            admin.setRole(Role.ADMIN);
            admin.setActive(true);
            userRepository.save(admin);
        }

        if (flightRepository.count() == 0) {
            LocalDate baseDate = LocalDate.now().plusDays(1);
            seedFlight("SB-101", "SkyBook Airlines", "New Delhi", "DEL", "Mumbai", "BOM",
                    baseDate.atTime(7, 30), baseDate.atTime(9, 45),
                    new BigDecimal("4950.00"), 48, "Airbus A320neo", 0);
            seedFlight("SB-204", "SkyBook Airlines", "New Delhi", "DEL", "Mumbai", "BOM",
                    baseDate.atTime(15, 15), baseDate.atTime(17, 35),
                    new BigDecimal("5400.00"), 48, "Boeing 737 MAX", 0);
            seedFlight("AI-402", "Air India", "New Delhi", "DEL", "Bengaluru", "BLR",
                    baseDate.atTime(9, 0), baseDate.atTime(11, 50),
                    new BigDecimal("6200.00"), 54, "Airbus A321neo", 0);
            seedFlight("6E-518", "IndiGo", "Mumbai", "BOM", "Bengaluru", "BLR",
                    baseDate.plusDays(1).atTime(13, 20), baseDate.plusDays(1).atTime(15, 5),
                    new BigDecimal("4250.00"), 48, "Airbus A320", 0);
            seedFlight("UK-812", "Vistara", "Bengaluru", "BLR", "Hyderabad", "HYD",
                    baseDate.plusDays(1).atTime(18, 40), baseDate.plusDays(1).atTime(20, 0),
                    new BigDecimal("3650.00"), 42, "Airbus A320neo", 0);
            seedFlight("SB-901", "SkyBook International", "New Delhi", "DEL", "Dubai", "DXB",
                    baseDate.plusDays(2).atTime(21, 30), baseDate.plusDays(3).atTime(1, 15),
                    new BigDecimal("18500.00"), 60, "Boeing 787 Dreamliner", 0);
            seedFlight("EK-511", "Emirates", "Mumbai", "BOM", "Dubai", "DXB",
                    baseDate.plusDays(2).atTime(10, 45), baseDate.plusDays(2).atTime(14, 15),
                    new BigDecimal("21200.00"), 60, "Boeing 777-300ER", 0);
            seedFlight("SB-330", "SkyBook Airlines", "Chennai", "MAA", "New Delhi", "DEL",
                    baseDate.plusDays(2).atTime(6, 15), baseDate.plusDays(2).atTime(10, 10),
                    new BigDecimal("5800.00"), 48, "Airbus A320neo", 1);
        }
    }

    private void seedFlight(
            String number, String airline,
            String origin, String originCode,
            String destination, String destinationCode,
            LocalDateTime departure, LocalDateTime arrival,
            BigDecimal basePrice, int totalSeats, String aircraft, int stops
    ) {
        FlightRequest req = new FlightRequest();
        req.setFlightNumber(number);
        req.setAirlineName(airline);
        req.setOrigin(origin);
        req.setOriginCode(originCode);
        req.setDestination(destination);
        req.setDestinationCode(destinationCode);
        req.setDepartureTime(departure);
        req.setArrivalTime(arrival);
        req.setBasePrice(basePrice);
        req.setTotalSeats(totalSeats);
        req.setAircraftType(aircraft);
        req.setStops(stops);
        req.setStatus(FlightStatus.SCHEDULED);
        flightService.createFlight(req);
    }
}
