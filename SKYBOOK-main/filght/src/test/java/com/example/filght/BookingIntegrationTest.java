package com.example.filght;

import com.example.filght.dao.BookingRepository;
import com.example.filght.dao.FlightRepository;
import com.example.filght.dao.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class BookingIntegrationTest {

    @LocalServerPort
    private int port;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private FlightRepository flightRepository;

    @Autowired
    private UserRepository userRepository;

    private final HttpClient http = HttpClient.newHttpClient();

    private String baseUrl(String path) {
        return "http://localhost:" + port + path;
    }

    @Test
    void bookingGeneratesUniquePnrLocksSeatsAndPreventsDoubleBooking() throws Exception {
        // 1. Register test user
        String testEmail = "booker_" + UUID.randomUUID().toString().substring(0, 8) + "@skybook.com";
        HttpResponse<String> regRes = http.send(
                HttpRequest.newBuilder(URI.create(baseUrl("/api/auth/register")))
                        .header("Content-Type", "application/json")
                        .POST(HttpRequest.BodyPublishers.ofString(objectMapper.writeValueAsString(Map.of(
                                "fullName", "Meera Nair",
                                "email", testEmail,
                                "password", "Pass@1234",
                                "phone", "9876543211"
                        ))))
                        .build(),
                HttpResponse.BodyHandlers.ofString()
        );
        assertThat(regRes.statusCode()).isEqualTo(201);
        String userToken = objectMapper.readTree(regRes.body()).get("token").asText();

        // 2. Admin creates test flight
        HttpResponse<String> adminLoginRes = http.send(
                HttpRequest.newBuilder(URI.create(baseUrl("/api/auth/login")))
                        .header("Content-Type", "application/json")
                        .POST(HttpRequest.BodyPublishers.ofString(objectMapper.writeValueAsString(Map.of(
                                "email", "admin@skybook.com",
                                "password", "Admin@123"
                        ))))
                        .build(),
                HttpResponse.BodyHandlers.ofString()
        );
        String adminToken = objectMapper.readTree(adminLoginRes.body()).get("token").asText();

        String flightNum = "BK-" + UUID.randomUUID().toString().substring(0, 5).toUpperCase();
        LocalDate depDate = LocalDate.now().plusDays(12);
        HttpResponse<String> createFlightRes = http.send(
                HttpRequest.newBuilder(URI.create(baseUrl("/api/admin/flights")))
                        .header("Authorization", "Bearer " + adminToken)
                        .header("Content-Type", "application/json")
                        .POST(HttpRequest.BodyPublishers.ofString(objectMapper.writeValueAsString(Map.ofEntries(
                                Map.entry("flightNumber", flightNum),
                                Map.entry("airlineName", "SkyBook Air"),
                                Map.entry("origin", "Kochi"),
                                Map.entry("originCode", "COK"),
                                Map.entry("destination", "Mumbai"),
                                Map.entry("destinationCode", "BOM"),
                                Map.entry("departureTime", depDate.atTime(10, 0).toString()),
                                Map.entry("arrivalTime", depDate.atTime(12, 0).toString()),
                                Map.entry("basePrice", 4000.00),
                                Map.entry("totalSeats", 12),
                                Map.entry("stops", 0)
                        ))))
                        .build(),
                HttpResponse.BodyHandlers.ofString()
        );
        assertThat(createFlightRes.statusCode()).isEqualTo(201);
        long flightId = objectMapper.readTree(createFlightRes.body()).get("id").asLong();

        Long bookingId = null;
        try {
            // 3. Fetch seats
            HttpResponse<String> seatsRes = http.send(
                    HttpRequest.newBuilder(URI.create(baseUrl("/api/flights/" + flightId + "/seats"))).GET().build(),
                    HttpResponse.BodyHandlers.ofString()
            );
            JsonNode seats = objectMapper.readTree(seatsRes.body());
            long seat1Id = seats.get(seats.size() - 1).get("id").asLong();
            long seat2Id = seats.get(seats.size() - 2).get("id").asLong();

            // 4. Book 2 seats
            String bookingPayload = objectMapper.writeValueAsString(Map.of(
                    "flightId", flightId,
                    "cabinClass", "ECONOMY",
                    "contactEmail", testEmail,
                    "contactPhone", "9876543211",
                    "passengers", List.of(
                            Map.of("firstName", "Meera", "lastName", "Nair", "age", 28, "gender", "FEMALE", "seatId", seat1Id),
                            Map.of("firstName", "Rohan", "lastName", "Nair", "age", 30, "gender", "MALE", "seatId", seat2Id)
                    )
            ));
            HttpResponse<String> bookRes = http.send(
                    HttpRequest.newBuilder(URI.create(baseUrl("/api/bookings")))
                            .header("Authorization", "Bearer " + userToken)
                            .header("Content-Type", "application/json")
                            .POST(HttpRequest.BodyPublishers.ofString(bookingPayload))
                            .build(),
                    HttpResponse.BodyHandlers.ofString()
            );
            assertThat(bookRes.statusCode()).isEqualTo(201);
            JsonNode bookingJson = objectMapper.readTree(bookRes.body());
            bookingId = bookingJson.get("id").asLong();
            String pnr = bookingJson.get("pnrNumber").asText();
            assertThat(pnr).startsWith("SB");
            assertThat(bookingJson.get("passengerCount").asInt()).isEqualTo(2);
            assertThat(bookingJson.get("flight").get("availableSeats").asInt()).isEqualTo(10);

            // 5. Attempt duplicate booking on same seat -> 409 Conflict
            String dupPayload = objectMapper.writeValueAsString(Map.of(
                    "flightId", flightId,
                    "cabinClass", "ECONOMY",
                    "contactEmail", testEmail,
                    "contactPhone", "9876543211",
                    "passengers", List.of(
                            Map.of("firstName", "Other", "lastName", "User", "age", 25, "gender", "MALE", "seatId", seat1Id)
                    )
            ));
            HttpResponse<String> dupRes = http.send(
                    HttpRequest.newBuilder(URI.create(baseUrl("/api/bookings")))
                            .header("Authorization", "Bearer " + userToken)
                            .header("Content-Type", "application/json")
                            .POST(HttpRequest.BodyPublishers.ofString(dupPayload))
                            .build(),
                    HttpResponse.BodyHandlers.ofString()
            );
            assertThat(dupRes.statusCode()).isEqualTo(409);

            // 6. Lookup by PNR and My Bookings
            HttpResponse<String> pnrRes = http.send(
                    HttpRequest.newBuilder(URI.create(baseUrl("/api/bookings/pnr/" + pnr)))
                            .header("Authorization", "Bearer " + userToken)
                            .GET()
                            .build(),
                    HttpResponse.BodyHandlers.ofString()
            );
            assertThat(pnrRes.statusCode()).isEqualTo(200);
        } finally {
            if (bookingId != null) {
                bookingRepository.deleteById(bookingId);
            }
            flightRepository.deleteById(flightId);
            userRepository.findByEmailIgnoreCase(testEmail).ifPresent(userRepository::delete);
        }
    }
}
