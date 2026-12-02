package com.skillconnect.auth.controller;

import com.skillconnect.auth.dto.AuthResponse;
import com.skillconnect.auth.dto.LoginRequest;
import com.skillconnect.auth.dto.RegisterRequest;
import com.skillconnect.auth.dto.UserResponse;
import com.skillconnect.auth.service.AuthService;
import com.skillconnect.common.security.SecurityUtils;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    /** POST /api/auth/register - create a STUDENT account and log in straight away. */
    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public AuthResponse register(@Valid @RequestBody RegisterRequest request) {
        return authService.register(request);
    }

    /** POST /api/auth/login - returns a JWT for valid credentials, 401 otherwise. */
    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest request) {
        return authService.login(request);
    }

    /** GET /api/auth/me - the profile of whoever owns the token. */
    @GetMapping("/me")
    public UserResponse me() {
        return authService.getUser(SecurityUtils.currentUser().id());
    }
}
