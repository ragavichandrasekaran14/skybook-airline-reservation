package com.example.filght.service;

import com.example.filght.bean.User;
import com.example.filght.dao.UserRepository;
import com.example.filght.dto.AdminUserUpdateRequest;
import com.example.filght.dto.ChangePasswordRequest;
import com.example.filght.dto.UpdateProfileRequest;
import com.example.filght.dto.UserProfileDto;
import com.example.filght.exception.BadRequestException;
import com.example.filght.exception.ResourceNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public User getUserEntityByEmail(String email) {
        return userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    public UserProfileDto getProfile(String email) {
        return UserProfileDto.fromEntity(getUserEntityByEmail(email));
    }

    @Transactional
    public UserProfileDto updateProfile(String email, UpdateProfileRequest request) {
        User user = getUserEntityByEmail(email);
        user.setFullName(request.getFullName().trim());
        user.setPhone(request.getPhone() != null && !request.getPhone().isBlank() ? request.getPhone().trim() : null);
        user.setDateOfBirth(request.getDateOfBirth());
        user.setAddress(request.getAddress() != null && !request.getAddress().isBlank() ? request.getAddress().trim() : null);
        return UserProfileDto.fromEntity(userRepository.save(user));
    }

    @Transactional
    public void changePassword(String email, ChangePasswordRequest request) {
        User user = getUserEntityByEmail(email);
        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPassword())) {
            throw new BadRequestException("Current password is incorrect");
        }
        if (passwordEncoder.matches(request.getNewPassword(), user.getPassword())) {
            throw new BadRequestException("New password must be different from your current password");
        }
        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);
    }

    public List<UserProfileDto> getAllUsers() {
        return userRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(UserProfileDto::fromEntity)
                .toList();
    }

    @Transactional
    public UserProfileDto updateUserByAdmin(Long userId, AdminUserUpdateRequest request, String adminEmail) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));

        if (user.getEmail().equalsIgnoreCase(adminEmail) && Boolean.FALSE.equals(request.getActive())) {
            throw new BadRequestException("You cannot deactivate your own admin account");
        }
        if (request.getRole() != null) {
            user.setRole(request.getRole());
        }
        if (request.getActive() != null) {
            user.setActive(request.getActive());
        }
        return UserProfileDto.fromEntity(userRepository.save(user));
    }
}
