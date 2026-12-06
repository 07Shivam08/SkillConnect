package com.skillconnect.course;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.security.autoconfigure.UserDetailsServiceAutoConfiguration;

/** Course Service: owns the course catalogue. Runs on port 8082. */
// Logins use JWT, so Spring's default in-memory user (and its generated password) is switched off.
@SpringBootApplication(scanBasePackages = "com.skillconnect", exclude = UserDetailsServiceAutoConfiguration.class)
public class CourseServiceApplication {

    public static void main(String[] args) {
        SpringApplication.run(CourseServiceApplication.class, args);
    }
}
