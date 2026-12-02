package com.skillconnect.course;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/** Course Service: owns the course catalogue. Runs on port 8082. */
@SpringBootApplication(scanBasePackages = "com.skillconnect")
public class CourseServiceApplication {

    public static void main(String[] args) {
        SpringApplication.run(CourseServiceApplication.class, args);
    }
}
