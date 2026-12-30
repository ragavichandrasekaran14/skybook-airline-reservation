package com.example.filght.controller;

import com.example.filght.dto.AdminUserUpdateRequest;
import com.example.filght.dto.UserProfileDto;
import com.example.filght.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/users")
public class AdminUserController {

    private final UserService userService;

    public AdminUserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping
    public ResponseEntity<List<UserProfileDto>> getAllUsers() {
        return ResponseEntity.ok(userService.getAllUsers());
    }

    @PatchMapping("/{id}")
    public ResponseEntity<UserProfileDto> updateUser(
            @PathVariable Long id,
            @RequestBody AdminUserUpdateRequest request,
            Authentication authentication
    ) {
        return ResponseEntity.ok(userService.updateUserByAdmin(id, request, authentication.getName()));
    }
}
