package com.example.filght;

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
import java.util.Map;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class FlightManagementAndSearchIntegrationTest {

    @LocalServerPort
    private int port;

    @Autowired
    private ObjectMapper objectMapper;

    private final HttpClient http = HttpClient.newHttpClient();

    private String baseUrl(String path) {
        return "http://localhost:" + port + path;
    }

    @Test
    void adminCreateUpdateSearchSeatsAndDeleteFlightWork() throws Exception {
        // Login as seeded admin
        String loginBody = objectMapper.writeValueAsString(Map.of(
                "email", "admin@skybook.com",
                "password", "Admin@123"
        ));
        HttpResponse<String> loginRes = http.send(
                HttpRequest.newBuilder(URI.create(baseUrl("/api/auth/login")))
                        .header("Content-Type", "application/json")
                        .POST(HttpRequest.BodyPublishers.ofString(loginBody))
                        .build(),
                HttpResponse.BodyHandlers.ofString()
        );
        assertThat(loginRes.statusCode()).isEqualTo(200);
        String adminToken = objectMapper.readTree(loginRes.body()).get("token").asText();

        String flightNum = "TST-" + UUID.randomUUID().toString().substring(0, 5).toUpperCase();
        LocalDate depDate = LocalDate.now().plusDays(10);
        String flightPayload = objectMapper.writeValueAsString(Map.ofEntries(
                Map.entry("flightNumber", flightNum),
                Map.entry("airlineName", "SkyBook Test Air"),
                Map.entry("origin", "Pune"),
                Map.entry("originCode", "PNQ"),
                Map.entry("destination", "Goa"),
                Map.entry("destinationCode", "GOI"),
                Map.entry("departureTime", depDate.atTime(8, 30).toString()),
                Map.entry("arrivalTime", depDate.atTime(9, 45).toString()),
                Map.entry("basePrice", 3200.00),
                Map.entry("totalSeats", 18),
                Map.entry("aircraftType", "ATR 72"),
                Map.entry("stops", 0)
        ));

        HttpResponse<String> createRes = http.send(
                HttpRequest.newBuilder(URI.create(baseUrl("/api/admin/flights")))
                        .header("Authorization", "Bearer " + adminToken)
                        .header("Content-Type", "application/json")
                        .POST(HttpRequest.BodyPublishers.ofString(flightPayload))
                        .build(),
                HttpResponse.BodyHandlers.ofString()
        );
        assertThat(createRes.statusCode()).isEqualTo(201);
        JsonNode created = objectMapper.readTree(createRes.body());
        long flightId = created.get("id").asLong();
        assertThat(created.get("availableSeats").asInt()).isEqualTo(18);

        try {
            // Public search & filter
            String searchUrl = baseUrl("/api/flights?origin=PNQ&destination=GOI&date=" + depDate
                    + "&passengers=2&maxStops=0&departureSlot=MORNING&sortBy=price_asc");
            HttpResponse<String> searchRes = http.send(
                    HttpRequest.newBuilder(URI.create(searchUrl)).GET().build(),
                    HttpResponse.BodyHandlers.ofString()
            );
            assertThat(searchRes.statusCode()).isEqualTo(200);
            JsonNode results = objectMapper.readTree(searchRes.body());
            assertThat(results.size()).isEqualTo(1);
            assertThat(results.get(0).get("flightNumber").asText()).isEqualTo(flightNum);

            // Public seats check
            HttpResponse<String> seatsRes = http.send(
                    HttpRequest.newBuilder(URI.create(baseUrl("/api/flights/" + flightId + "/seats"))).GET().build(),
                    HttpResponse.BodyHandlers.ofString()
            );
            assertThat(seatsRes.statusCode()).isEqualTo(200);
            JsonNode seats = objectMapper.readTree(seatsRes.body());
            assertThat(seats.size()).isEqualTo(18);

            // Filters metadata
            HttpResponse<String> filterRes = http.send(
                    HttpRequest.newBuilder(URI.create(baseUrl("/api/flights/filters"))).GET().build(),
                    HttpResponse.BodyHandlers.ofString()
            );
            assertThat(filterRes.statusCode()).isEqualTo(200);
            assertThat(objectMapper.readTree(filterRes.body()).get("airlines").isArray()).isTrue();
        } finally {
            HttpResponse<String> deleteRes = http.send(
                    HttpRequest.newBuilder(URI.create(baseUrl("/api/admin/flights/" + flightId)))
                            .header("Authorization", "Bearer " + adminToken)
                            .DELETE()
                            .build(),
                    HttpResponse.BodyHandlers.ofString()
            );
            assertThat(deleteRes.statusCode()).isEqualTo(200);
        }
    }
}
