package com.skillconnect.enrollment.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

/**
 * Body for POST /api/enrollments. The student is taken from the JWT, never from the body,
 * so nobody can enroll someone else.
 */
public record EnrollmentRequest(
        @NotNull(message = "Course id is required")
        @Positive(message = "Course id must be a positive number")
        Long courseId) {
}
