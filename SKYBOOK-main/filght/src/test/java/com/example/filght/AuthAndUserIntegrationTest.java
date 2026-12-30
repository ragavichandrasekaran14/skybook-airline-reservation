package com.example.filght;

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
import java.util.Map;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class AuthAndUserIntegrationTest {

    @LocalServerPort
    private int port;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    private final HttpClient http = HttpClient.newHttpClient();

    private String baseUrl(String path) {
        return "http://localhost:" + port + path;
    }

    @Test
    void healthRegisterLoginProfileAndAdminAuthorizationWork() throws Exception {
        // 1. Health check
        HttpResponse<String> healthRes = http.send(
                HttpRequest.newBuilder(URI.create(baseUrl("/api/health"))).GET().build(),
                HttpResponse.BodyHandlers.ofString()
        );
        assertThat(healthRes.statusCode()).isEqualTo(200);
        JsonNode healthJson = objectMapper.readTree(healthRes.body());
        assertThat(healthJson.get("database").asText()).isEqualTo("CONNECTED");

        // 2. Unauthenticated profile check -> 401
        HttpResponse<String> unauthRes = http.send(
                HttpRequest.newBuilder(URI.create(baseUrl("/api/users/me"))).GET().build(),
                HttpResponse.BodyHandlers.ofString()
        );
        assertThat(unauthRes.statusCode()).isEqualTo(401);

        // 3. Register new user
        String testEmail = "test_" + UUID.randomUUID().toString().substring(0, 8) + "@skybook.com";
        String registerBody = objectMapper.writeValueAsString(Map.of(
                "fullName", "Aarav Sharma",
                "email", testEmail,
                "password", "Pass@1234",
                "phone", "9876543210"
        ));
        HttpResponse<String> regRes = http.send(
                HttpRequest.newBuilder(URI.create(baseUrl("/api/auth/register")))
                        .header("Content-Type", "application/json")
                        .POST(HttpRequest.BodyPublishers.ofString(registerBody))
                        .build(),
                HttpResponse.BodyHandlers.ofString()
        );
        assertThat(regRes.statusCode()).isEqualTo(201);
        JsonNode regJson = objectMapper.readTree(regRes.body());
        String userToken = regJson.get("token").asText();
        assertThat(userToken).isNotBlank();
        assertThat(regJson.get("user").get("email").asText()).isEqualTo(testEmail);

        try {
            // 4. Login with registered credentials
            String loginBody = objectMapper.writeValueAsString(Map.of(
                    "email", testEmail,
                    "password", "Pass@1234"
            ));
            HttpResponse<String> loginRes = http.send(
                    HttpRequest.newBuilder(URI.create(baseUrl("/api/auth/login")))
                            .header("Content-Type", "application/json")
                            .POST(HttpRequest.BodyPublishers.ofString(loginBody))
                            .build(),
                    HttpResponse.BodyHandlers.ofString()
            );
            assertThat(loginRes.statusCode()).isEqualTo(200);

            // 5. Get & update user profile
            HttpResponse<String> meRes = http.send(
                    HttpRequest.newBuilder(URI.create(baseUrl("/api/users/me")))
                            .header("Authorization", "Bearer " + userToken)
                            .GET()
                            .build(),
                    HttpResponse.BodyHandlers.ofString()
            );
            assertThat(meRes.statusCode()).isEqualTo(200);
            assertThat(objectMapper.readTree(meRes.body()).get("fullName").asText()).isEqualTo("Aarav Sharma");

            String updateBody = objectMapper.writeValueAsString(Map.of(
                    "fullName", "Aarav K. Sharma",
                    "phone", "9876500000",
                    "address", "Bengaluru, India"
            ));
            HttpResponse<String> updateRes = http.send(
                    HttpRequest.newBuilder(URI.create(baseUrl("/api/users/me")))
                            .header("Authorization", "Bearer " + userToken)
                            .header("Content-Type", "application/json")
                            .PUT(HttpRequest.BodyPublishers.ofString(updateBody))
                            .build(),
                    HttpResponse.BodyHandlers.ofString()
            );
            assertThat(updateRes.statusCode()).isEqualTo(200);
            assertThat(objectMapper.readTree(updateRes.body()).get("fullName").asText()).isEqualTo("Aarav K. Sharma");

            // 6. Regular user blocked from admin API -> 403
            HttpResponse<String> forbiddenRes = http.send(
                    HttpRequest.newBuilder(URI.create(baseUrl("/api/admin/users")))
                            .header("Authorization", "Bearer " + userToken)
                            .GET()
                            .build(),
                    HttpResponse.BodyHandlers.ofString()
            );
            assertThat(forbiddenRes.statusCode()).isEqualTo(403);

            // 7. Admin login & access admin API -> 200
            String adminLoginBody = objectMapper.writeValueAsString(Map.of(
                    "email", "admin@skybook.com",
                    "password", "Admin@123"
            ));
            HttpResponse<String> adminLoginRes = http.send(
                    HttpRequest.newBuilder(URI.create(baseUrl("/api/auth/login")))
                            .header("Content-Type", "application/json")
                            .POST(HttpRequest.BodyPublishers.ofString(adminLoginBody))
                            .build(),
                    HttpResponse.BodyHandlers.ofString()
            );
            assertThat(adminLoginRes.statusCode()).isEqualTo(200);
            String adminToken = objectMapper.readTree(adminLoginRes.body()).get("token").asText();

            HttpResponse<String> adminUsersRes = http.send(
                    HttpRequest.newBuilder(URI.create(baseUrl("/api/admin/users")))
                            .header("Authorization", "Bearer " + adminToken)
                            .GET()
                            .build(),
                    HttpResponse.BodyHandlers.ofString()
            );
            assertThat(adminUsersRes.statusCode()).isEqualTo(200);
            assertThat(objectMapper.readTree(adminUsersRes.body()).isArray()).isTrue();
        } finally {
            userRepository.findByEmailIgnoreCase(testEmail).ifPresent(userRepository::delete);
        }
    }
}
