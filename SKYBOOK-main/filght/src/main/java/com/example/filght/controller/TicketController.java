package com.example.filght.controller;

import com.example.filght.dto.ETicketDto;
import com.example.filght.service.TicketService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/tickets")
public class TicketController {

    private final TicketService ticketService;

    public TicketController(TicketService ticketService) {
        this.ticketService = ticketService;
    }

    @GetMapping("/booking/{bookingId}")
    public ResponseEntity<ETicketDto> getTicketByBookingId(
            @PathVariable Long bookingId,
            Authentication authentication
    ) {
        return ResponseEntity.ok(ticketService.getTicketByBookingId(bookingId, authentication.getName(), isAdmin(authentication)));
    }

    @GetMapping("/pnr/{pnr}")
    public ResponseEntity<ETicketDto> getTicketByPnr(
            @PathVariable String pnr,
            Authentication authentication
    ) {
        return ResponseEntity.ok(ticketService.getTicketByPnr(pnr, authentication.getName(), isAdmin(authentication)));
    }

    private boolean isAdmin(Authentication authentication) {
        return authentication.getAuthorities().stream()
                .anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()));
    }
}
