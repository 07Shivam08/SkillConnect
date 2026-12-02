package com.skillconnect.enrollment.dto;

/** Numbers for the admin dashboard. */
public record EnrollmentStatsResponse(long totalEnrollments, long activeEnrollments, long cancelledEnrollments,
                                      long studentsEnrolled) {
}
