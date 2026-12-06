package com.skillconnect.enrollment;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.security.autoconfigure.UserDetailsServiceAutoConfiguration;

/** Enrollment Service: who is enrolled in which course. Runs on port 8083. */
// Logins use JWT, so Spring's default in-memory user (and its generated password) is switched off.
@SpringBootApplication(scanBasePackages = "com.skillconnect", exclude = UserDetailsServiceAutoConfiguration.class)
public class EnrollmentServiceApplication {

    public static void main(String[] args) {
        SpringApplication.run(EnrollmentServiceApplication.class, args);
    }
}
