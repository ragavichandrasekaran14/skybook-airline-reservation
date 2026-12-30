package com.example.filght.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import javax.sql.DataSource;
import java.sql.Connection;
import java.time.LocalDateTime;
import java.util.Map;

@RestController
@RequestMapping("/api/health")
public class HealthController {

    private final DataSource dataSource;

    public HealthController(DataSource dataSource) {
        this.dataSource = dataSource;
    }

    @GetMapping
    public ResponseEntity<Map<String, Object>> health() {
        boolean dbUp = false;
        try (Connection connection = dataSource.getConnection()) {
            dbUp = connection.isValid(2);
        } catch (Exception ignored) {
            dbUp = false;
        }
        return ResponseEntity.ok(Map.of(
                "service", "SKYBOOK Backend",
                "status", dbUp ? "UP" : "DEGRADED",
                "database", dbUp ? "CONNECTED" : "DISCONNECTED",
                "timestamp", LocalDateTime.now().toString()
        ));
    }
}
