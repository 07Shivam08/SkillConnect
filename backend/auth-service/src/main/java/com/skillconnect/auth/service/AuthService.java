package com.skillconnect.auth.service;

import com.skillconnect.auth.dto.AuthResponse;
import com.skillconnect.auth.dto.LoginRequest;
import com.skillconnect.auth.dto.RegisterRequest;
import com.skillconnect.auth.dto.UserResponse;
import com.skillconnect.auth.dto.UserStatsResponse;
import com.skillconnect.auth.entity.Role;
import com.skillconnect.auth.entity.User;
import com.skillconnect.auth.repository.UserRepository;
import com.skillconnect.common.exception.ConflictException;
import com.skillconnect.common.exception.ResourceNotFoundException;
import com.skillconnect.common.exception.UnauthorizedException;
import com.skillconnect.common.security.AuthUser;
import com.skillconnect.common.security.JwtService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtService jwtService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    /** Public sign-up always creates a STUDENT. Admins are created by the seeder / database script. */
    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String email = normalize(request.email());
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new ConflictException("An account with this email already exists");
        }
        User user = new User(request.fullName().trim(), email,
                passwordEncoder.encode(request.password()), Role.STUDENT);
        return issueToken(userRepository.save(user));
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmailIgnoreCase(normalize(request.email()))
                .filter(u -> passwordEncoder.matches(request.password(), u.getPassword()))
                // Same message for "no such user" and "wrong password" so emails cannot be guessed.
                .orElseThrow(() -> new UnauthorizedException("Invalid email or password"));
        return issueToken(user);
    }

    @Transactional(readOnly = true)
    public UserResponse getUser(Long id) {
        return userRepository.findById(id)
                .map(UserResponse::from)
                .orElseThrow(() -> new ResourceNotFoundException("User " + id + " not found"));
    }

    @Transactional(readOnly = true)
    public List<UserResponse> getAllUsers() {
        return userRepository.findAllByOrderByCreatedAtDesc().stream().map(UserResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public UserStatsResponse getStats() {
        long students = userRepository.countByRole(Role.STUDENT);
        long admins = userRepository.countByRole(Role.ADMIN);
        return new UserStatsResponse(students + admins, students, admins);
    }

    private AuthResponse issueToken(User user) {
        AuthUser authUser = new AuthUser(user.getId(), user.getEmail(), user.getFullName(), user.getRole().name());
        return AuthResponse.bearer(jwtService.generateToken(authUser), jwtService.getExpirationSeconds(),
                UserResponse.from(user));
    }

    private static String normalize(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }
}
