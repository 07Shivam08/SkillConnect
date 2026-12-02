package com.skillconnect.enrollment.controller;

import com.skillconnect.common.security.SecurityUtils;
import com.skillconnect.enrollment.dto.EnrollmentCheckResponse;
import com.skillconnect.enrollment.dto.EnrollmentRequest;
import com.skillconnect.enrollment.dto.EnrollmentResponse;
import com.skillconnect.enrollment.dto.EnrollmentStatsResponse;
import com.skillconnect.enrollment.service.EnrollmentService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/** Every endpoint needs a valid JWT; role rules live in SecurityConfig and EnrollmentService. */
@RestController
@RequestMapping("/api/enrollments")
public class EnrollmentController {

    private final EnrollmentService enrollmentService;

    public EnrollmentController(EnrollmentService enrollmentService) {
        this.enrollmentService = enrollmentService;
    }

    /** POST /api/enrollments  {"courseId": 3} - enroll the logged-in student. */
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public EnrollmentResponse enroll(@Valid @RequestBody EnrollmentRequest request) {
        return enrollmentService.enroll(SecurityUtils.currentUser(), request.courseId());
    }

    /** GET /api/enrollments/student/{studentId} - enrollments of one student. */
    @GetMapping("/student/{studentId}")
    public List<EnrollmentResponse> byStudent(@PathVariable Long studentId) {
        return enrollmentService.getByStudent(SecurityUtils.currentUser(), studentId);
    }

    /** GET /api/enrollments/my - shortcut for the logged-in student's own enrollments. */
    @GetMapping("/my")
    public List<EnrollmentResponse> mine() {
        var user = SecurityUtils.currentUser();
        return enrollmentService.getByStudent(user, user.id());
    }

    /** GET /api/enrollments/check?courseId=3[&studentId=7] - already enrolled? */
    @GetMapping("/check")
    public EnrollmentCheckResponse check(@RequestParam Long courseId, @RequestParam(required = false) Long studentId) {
        return enrollmentService.check(SecurityUtils.currentUser(), courseId, studentId);
    }

    /** PATCH /api/enrollments/{id}/cancel */
    @PatchMapping("/{id}/cancel")
    public EnrollmentResponse cancel(@PathVariable Long id) {
        return enrollmentService.cancel(SecurityUtils.currentUser(), id);
    }

    /** GET /api/enrollments - all enrollments (admin). */
    @GetMapping
    public List<EnrollmentResponse> all() {
        return enrollmentService.getAll();
    }

    /** GET /api/enrollments/stats - dashboard numbers (admin). */
    @GetMapping("/stats")
    public EnrollmentStatsResponse stats() {
        return enrollmentService.stats();
    }
}
