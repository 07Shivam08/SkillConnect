package com.skillconnect.enrollment;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/** Enrollment Service: who is enrolled in which course. Runs on port 8083. */
@SpringBootApplication(scanBasePackages = "com.skillconnect")
public class EnrollmentServiceApplication {

    public static void main(String[] args) {
        SpringApplication.run(EnrollmentServiceApplication.class, args);
    }
}
