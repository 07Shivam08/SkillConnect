package com.skillconnect.auth;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.security.autoconfigure.UserDetailsServiceAutoConfiguration;

/** Auth Service: registers users, logs them in and issues JWTs. Runs on port 8081. */
// Logins use JWT, so Spring's default in-memory user (and its generated password) is switched off.
@SpringBootApplication(scanBasePackages = "com.skillconnect", exclude = UserDetailsServiceAutoConfiguration.class)
public class AuthServiceApplication {

    public static void main(String[] args) {
        SpringApplication.run(AuthServiceApplication.class, args);
    }
}
