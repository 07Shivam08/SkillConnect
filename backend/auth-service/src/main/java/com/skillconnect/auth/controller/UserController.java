package com.skillconnect.auth.controller;

import com.skillconnect.auth.dto.UserResponse;
import com.skillconnect.auth.dto.UserStatsResponse;
import com.skillconnect.auth.service.AuthService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/** Admin-only user listing (secured in SecurityConfig). */
@RestController
@RequestMapping("/api/users")
public class UserController {

    private final AuthService authService;

    public UserController(AuthService authService) {
        this.authService = authService;
    }

    @GetMapping
    public List<UserResponse> getAll() {
        return authService.getAllUsers();
    }

    @GetMapping("/stats")
    public UserStatsResponse stats() {
        return authService.getStats();
    }

    @GetMapping("/{id}")
    public UserResponse getById(@PathVariable Long id) {
        return authService.getUser(id);
    }
}
