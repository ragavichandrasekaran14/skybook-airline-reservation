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
class PaymentAndTicketIntegrationTest {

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
    void paymentConfirmsBookingAndGeneratesETicketAndDashboardStats() throws Exception {
        String testEmail = "payer_" + UUID.randomUUID().toString().substring(0, 8) + "@skybook.com";
        HttpResponse<String> regRes = http.send(
                HttpRequest.newBuilder(URI.create(baseUrl("/api/auth/register")))
                        .header("Content-Type", "application/json")
                        .POST(HttpRequest.BodyPublishers.ofString(objectMapper.writeValueAsString(Map.of(
                                "fullName", "Vikram Rao",
                                "email", testEmail,
                                "password", "Pass@1234",
                                "phone", "9876543212"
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

        String flightNum = "PM-" + UUID.randomUUID().toString().substring(0, 5).toUpperCase();
        LocalDate depDate = LocalDate.now().plusDays(14);
        HttpResponse<String> createFlightRes = http.send(
                HttpRequest.newBuilder(URI.create(baseUrl("/api/admin/flights")))
                        .header("Authorization", "Bearer " + adminToken)
                        .header("Content-Type", "application/json")
                        .POST(HttpRequest.BodyPublishers.ofString(objectMapper.writeValueAsString(Map.ofEntries(
                                Map.entry("flightNumber", flightNum),
                                Map.entry("airlineName", "SkyBook Air"),
                                Map.entry("origin", "Delhi"),
                                Map.entry("originCode", "DEL"),
                                Map.entry("destination", "Jaipur"),
                                Map.entry("destinationCode", "JAI"),
                                Map.entry("departureTime", depDate.atTime(14, 0).toString()),
                                Map.entry("arrivalTime", depDate.atTime(15, 10).toString()),
                                Map.entry("basePrice", 3500.00),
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
            long seatId = objectMapper.readTree(seatsRes.body()).get(10).get("id").asLong();

            HttpResponse<String> bookRes = http.send(
                    HttpRequest.newBuilder(URI.create(baseUrl("/api/bookings")))
                            .header("Authorization", "Bearer " + userToken)
                            .header("Content-Type", "application/json")
                            .POST(HttpRequest.BodyPublishers.ofString(objectMapper.writeValueAsString(Map.of(
                                    "flightId", flightId,
                                    "cabinClass", "ECONOMY",
                                    "contactEmail", testEmail,
                                    "contactPhone", "9876543212",
                                    "passengers", List.of(Map.of(
                                            "firstName", "Vikram", "lastName", "Rao",
                                            "age", 32, "gender", "MALE", "seatId", seatId
                                    ))
                            ))))
                            .build(),
                    HttpResponse.BodyHandlers.ofString()
            );
            assertThat(bookRes.statusCode()).isEqualTo(201);
            JsonNode bookingJson = objectMapper.readTree(bookRes.body());
            bookingId = bookingJson.get("id").asLong();
            String pnr = bookingJson.get("pnrNumber").asText();

            // Pay via UPI
            HttpResponse<String> payRes = http.send(
                    HttpRequest.newBuilder(URI.create(baseUrl("/api/payments")))
                            .header("Authorization", "Bearer " + userToken)
                            .header("Content-Type", "application/json")
                            .POST(HttpRequest.BodyPublishers.ofString(objectMapper.writeValueAsString(Map.of(
                                    "bookingId", bookingId,
                                    "paymentMethod", "UPI",
                                    "upiId", "vikram@upi"
                            ))))
                            .build(),
                    HttpResponse.BodyHandlers.ofString()
            );
            assertThat(payRes.statusCode()).isEqualTo(201);
            JsonNode paymentJson = objectMapper.readTree(payRes.body());
            assertThat(paymentJson.get("status").asText()).isEqualTo("SUCCESS");
            assertThat(paymentJson.get("transactionId").asText()).startsWith("TXN-");

            // Fetch E-Ticket
            HttpResponse<String> ticketRes = http.send(
                    HttpRequest.newBuilder(URI.create(baseUrl("/api/tickets/pnr/" + pnr)))
                            .header("Authorization", "Bearer " + userToken)
                            .GET()
                            .build(),
                    HttpResponse.BodyHandlers.ofString()
            );
            assertThat(ticketRes.statusCode()).isEqualTo(200);
            JsonNode ticketJson = objectMapper.readTree(ticketRes.body());
            assertThat(ticketJson.get("ticketNumber").asText()).isEqualTo("ETKT-" + pnr);
            assertThat(ticketJson.get("bookingStatus").asText()).isEqualTo("CONFIRMED");

            // Admin dashboard stats
            HttpResponse<String> dashRes = http.send(
                    HttpRequest.newBuilder(URI.create(baseUrl("/api/admin/dashboard")))
                            .header("Authorization", "Bearer " + adminToken)
                            .GET()
                            .build(),
                    HttpResponse.BodyHandlers.ofString()
            );
            assertThat(dashRes.statusCode()).isEqualTo(200);
            assertThat(objectMapper.readTree(dashRes.body()).get("confirmedBookings").asLong()).isGreaterThanOrEqualTo(1L);
        } finally {
            if (bookingId != null) {
                bookingRepository.deleteById(bookingId);
            }
            flightRepository.deleteById(flightId);
            userRepository.findByEmailIgnoreCase(testEmail).ifPresent(userRepository::delete);
        }
    }
}
