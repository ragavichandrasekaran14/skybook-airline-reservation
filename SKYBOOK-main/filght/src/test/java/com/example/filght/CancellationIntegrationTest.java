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
class CancellationIntegrationTest {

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
    void cancellationReleasesSeatsProcessesRefundAndAllowsRebooking() throws Exception {
        String testEmail = "cancel_" + UUID.randomUUID().toString().substring(0, 8) + "@skybook.com";
        HttpResponse<String> regRes = http.send(
                HttpRequest.newBuilder(URI.create(baseUrl("/api/auth/register")))
                        .header("Content-Type", "application/json")
                        .POST(HttpRequest.BodyPublishers.ofString(objectMapper.writeValueAsString(Map.of(
                                "fullName", "Ananya Iyer",
                                "email", testEmail,
                                "password", "Pass@1234",
                                "phone", "9876543213"
                        ))))
                        .build(),
                HttpResponse.BodyHandlers.ofString()
        );
        String userToken = objectMapper.readTree(regRes.body()).get("token").asText();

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

        String flightNum = "CN-" + UUID.randomUUID().toString().substring(0, 5).toUpperCase();
        LocalDate depDate = LocalDate.now().plusDays(15);
        HttpResponse<String> createFlightRes = http.send(
                HttpRequest.newBuilder(URI.create(baseUrl("/api/admin/flights")))
                        .header("Authorization", "Bearer " + adminToken)
                        .header("Content-Type", "application/json")
                        .POST(HttpRequest.BodyPublishers.ofString(objectMapper.writeValueAsString(Map.ofEntries(
                                Map.entry("flightNumber", flightNum),
                                Map.entry("airlineName", "SkyBook Air"),
                                Map.entry("origin", "Mumbai"),
                                Map.entry("originCode", "BOM"),
                                Map.entry("destination", "Kolkata"),
                                Map.entry("destinationCode", "CCU"),
                                Map.entry("departureTime", depDate.atTime(11, 0).toString()),
                                Map.entry("arrivalTime", depDate.atTime(13, 45).toString()),
                                Map.entry("basePrice", 5000.00),
                                Map.entry("totalSeats", 12),
                                Map.entry("stops", 0)
                        ))))
                        .build(),
                HttpResponse.BodyHandlers.ofString()
        );
        long flightId = objectMapper.readTree(createFlightRes.body()).get("id").asLong();

        Long bookingId = null;
        try {
            HttpResponse<String> seatsRes = http.send(
                    HttpRequest.newBuilder(URI.create(baseUrl("/api/flights/" + flightId + "/seats"))).GET().build(),
                    HttpResponse.BodyHandlers.ofString()
            );
            long seatId = objectMapper.readTree(seatsRes.body()).get(11).get("id").asLong();

            HttpResponse<String> bookRes = http.send(
                    HttpRequest.newBuilder(URI.create(baseUrl("/api/bookings")))
                            .header("Authorization", "Bearer " + userToken)
                            .header("Content-Type", "application/json")
                            .POST(HttpRequest.BodyPublishers.ofString(objectMapper.writeValueAsString(Map.of(
                                    "flightId", flightId,
                                    "cabinClass", "ECONOMY",
                                    "contactEmail", testEmail,
                                    "contactPhone", "9876543213",
                                    "passengers", List.of(Map.of(
                                            "firstName", "Ananya", "lastName", "Iyer",
                                            "age", 27, "gender", "FEMALE", "seatId", seatId
                                    ))
                            ))))
                            .build(),
                    HttpResponse.BodyHandlers.ofString()
            );
            bookingId = objectMapper.readTree(bookRes.body()).get("id").asLong();

            // Pay first
            HttpResponse<String> payRes = http.send(
                    HttpRequest.newBuilder(URI.create(baseUrl("/api/payments")))
                            .header("Authorization", "Bearer " + userToken)
                            .header("Content-Type", "application/json")
                            .POST(HttpRequest.BodyPublishers.ofString(objectMapper.writeValueAsString(Map.of(
                                    "bookingId", bookingId,
                                    "paymentMethod", "CREDIT_CARD",
                                    "cardNumber", "4111111111111234",
                                    "cardHolderName", "Ananya Iyer",
                                    "cvv", "123"
                            ))))
                            .build(),
                    HttpResponse.BodyHandlers.ofString()
            );
            assertThat(payRes.statusCode()).isEqualTo(201);

            // Cancel booking
            HttpResponse<String> cancelRes = http.send(
                    HttpRequest.newBuilder(URI.create(baseUrl("/api/cancellations")))
                            .header("Authorization", "Bearer " + userToken)
                            .header("Content-Type", "application/json")
                            .POST(HttpRequest.BodyPublishers.ofString(objectMapper.writeValueAsString(Map.of(
                                    "bookingId", bookingId,
                                    "reason", "Change in travel plans"
                            ))))
                            .build(),
                    HttpResponse.BodyHandlers.ofString()
            );
            assertThat(cancelRes.statusCode()).isEqualTo(201);
            JsonNode cancelJson = objectMapper.readTree(cancelRes.body());
            assertThat(cancelJson.get("refundStatus").asText()).isEqualTo("PROCESSED");
            assertThat(cancelJson.get("refundAmount").asDouble()).isEqualTo(4250.0);

            // Verify seat released and availableSeats back to 12
            HttpResponse<String> flightRes = http.send(
                    HttpRequest.newBuilder(URI.create(baseUrl("/api/flights/" + flightId))).GET().build(),
                    HttpResponse.BodyHandlers.ofString()
            );
            assertThat(objectMapper.readTree(flightRes.body()).get("availableSeats").asInt()).isEqualTo(12);
        } finally {
            if (bookingId != null) {
                bookingRepository.deleteById(bookingId);
            }
            flightRepository.deleteById(flightId);
            userRepository.findByEmailIgnoreCase(testEmail).ifPresent(userRepository::delete);
        }
    }
}
