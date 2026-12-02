package com.skillconnect.common.security;

import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * JWT settings shared by every service (app.jwt.*).
 * All services must use the same secret so a token issued by the Auth Service is accepted everywhere.
 *
 * @param secret            Base64-encoded HMAC key (at least 256 bits)
 * @param expirationMinutes how long an issued token stays valid
 */
@ConfigurationProperties(prefix = "app.jwt")
public record JwtProperties(String secret, long expirationMinutes) {

    public JwtProperties {
        if (secret == null || secret.isBlank()) {
            throw new IllegalStateException("app.jwt.secret must be configured");
        }
        if (expirationMinutes <= 0) {
            expirationMinutes = 120;
        }
    }
}
