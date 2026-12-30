package com.example.filght.controller;

import com.example.filght.dto.CancellationDto;
import com.example.filght.dto.CancellationRequest;
import com.example.filght.service.CancellationService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/cancellations")
public class CancellationController {

    private final CancellationService cancellationService;

    public CancellationController(CancellationService cancellationService) {
        this.cancellationService = cancellationService;
    }

    @PostMapping
    public ResponseEntity<CancellationDto> cancelBooking(
            Authentication authentication,
            @Valid @RequestBody CancellationRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(cancellationService.cancelBooking(authentication.getName(), isAdmin(authentication), request));
    }

    @GetMapping("/booking/{bookingId}")
    public ResponseEntity<CancellationDto> getByBookingId(
            @PathVariable Long bookingId,
            Authentication authentication
    ) {
        return ResponseEntity.ok(cancellationService.getCancellationByBookingId(bookingId, authentication.getName(), isAdmin(authentication)));
    }

    private boolean isAdmin(Authentication authentication) {
        return authentication.getAuthorities().stream()
                .anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()));
    }
}
