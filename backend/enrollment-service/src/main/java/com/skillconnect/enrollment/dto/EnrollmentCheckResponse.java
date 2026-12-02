package com.skillconnect.enrollment.dto;

/** Answer to "is this student already enrolled in this course?". */
public record EnrollmentCheckResponse(Long studentId, Long courseId, boolean enrolled, Long enrollmentId, String status) {
}
