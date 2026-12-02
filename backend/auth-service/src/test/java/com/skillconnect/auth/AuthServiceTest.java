package com.skillconnect.auth;

import com.skillconnect.auth.dto.AuthResponse;
import com.skillconnect.auth.dto.LoginRequest;
import com.skillconnect.auth.dto.RegisterRequest;
import com.skillconnect.auth.entity.Role;
import com.skillconnect.auth.entity.User;
import com.skillconnect.auth.repository.UserRepository;
import com.skillconnect.auth.service.AuthService;
import com.skillconnect.common.exception.ConflictException;
import com.skillconnect.common.exception.UnauthorizedException;
import com.skillconnect.common.security.JwtProperties;
import com.skillconnect.common.security.JwtService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/** Unit tests for AuthService with a mocked repository (JUnit 5 + Mockito). */
@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    private static final String SECRET = "rfH1PuMOgsKkqF+9UcFiJeIaugIImckAnPz6Y4zfJJMVy+LSsEucbmCTCDg7zO6V";

    @Mock
    private UserRepository userRepository;

    private final PasswordEncoder passwordEncoder = new BCryptPasswordEncoder();
    private JwtService jwtService;
    private AuthService authService;

    @BeforeEach
    void setUp() {
        jwtService = new JwtService(new JwtProperties(SECRET, 60));
        authService = new AuthService(userRepository, passwordEncoder, jwtService);
    }

    @Test
    void registerRejectsDuplicateEmail() {
        when(userRepository.existsByEmailIgnoreCase("taken@example.com")).thenReturn(true);

        assertThatThrownBy(() -> authService.register(
                new RegisterRequest("Someone", "Taken@Example.com", "Secret123")))
                .isInstanceOf(ConflictException.class);
        verify(userRepository, never()).save(any());
    }

    @Test
    void loginWithCorrectPasswordReturnsValidToken() {
        User stored = new User("Asha", "asha@example.com", passwordEncoder.encode("Secret123"), Role.STUDENT);
        ReflectionTestUtils.setField(stored, "id", 7L);
        when(userRepository.findByEmailIgnoreCase("asha@example.com")).thenReturn(Optional.of(stored));

        AuthResponse response = authService.login(new LoginRequest("asha@example.com", "Secret123"));

        assertThat(response.token()).isNotBlank();
        assertThat(jwtService.parse(response.token())).hasValueSatisfying(user -> {
            assertThat(user.id()).isEqualTo(7L);
            assertThat(user.role()).isEqualTo("STUDENT");
        });
    }

    @Test
    void loginWithWrongPasswordFails() {
        User stored = new User("Asha", "asha@example.com", passwordEncoder.encode("Secret123"), Role.STUDENT);
        when(userRepository.findByEmailIgnoreCase("asha@example.com")).thenReturn(Optional.of(stored));

        assertThatThrownBy(() -> authService.login(new LoginRequest("asha@example.com", "nope")))
                .isInstanceOf(UnauthorizedException.class)
                .hasMessage("Invalid email or password");
    }

    @Test
    void tamperedTokenIsRejected() {
        User stored = new User("Asha", "asha@example.com", passwordEncoder.encode("Secret123"), Role.STUDENT);
        when(userRepository.findByEmailIgnoreCase("asha@example.com")).thenReturn(Optional.of(stored));
        String token = authService.login(new LoginRequest("asha@example.com", "Secret123")).token();

        assertThat(jwtService.parse(token + "x")).isEmpty();
    }
}
