package com.skillconnect.enrollment.dto;

import com.skillconnect.enrollment.client.CourseSummary;
import com.skillconnect.enrollment.entity.Enrollment;

import java.time.LocalDateTime;

/**
 * An enrollment plus the live course details from the Course Service.
 * {@code course} is null when the course has since been deleted (or the Course Service is down);
 * {@code courseTitle} is always available.
 */
public record EnrollmentResponse(
        Long id,
        Long studentId,
        String studentName,
        String studentEmail,
        Long courseId,
        String courseTitle,
        LocalDateTime enrollmentDate,
        String status,
        CourseSummary course) {

    public static EnrollmentResponse from(Enrollment e, CourseSummary course) {
        return new EnrollmentResponse(e.getId(), e.getStudentId(), e.getStudentName(), e.getStudentEmail(),
                e.getCourseId(), e.getCourseTitle(), e.getEnrollmentDate(), e.getStatus().name(), course);
    }
}
