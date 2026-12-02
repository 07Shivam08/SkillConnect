package com.skillconnect.auth.dto;

import com.skillconnect.auth.entity.User;

import java.time.LocalDateTime;

/** Public view of a user (no password). */
public record UserResponse(Long id, String fullName, String email, String role, LocalDateTime createdAt) {

    public static UserResponse from(User user) {
        return new UserResponse(user.getId(), user.getFullName(), user.getEmail(),
                user.getRole().name(), user.getCreatedAt());
    }
}
