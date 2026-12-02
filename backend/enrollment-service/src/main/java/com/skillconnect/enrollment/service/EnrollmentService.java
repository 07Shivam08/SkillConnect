package com.skillconnect.enrollment.service;

import com.skillconnect.common.exception.BadRequestException;
import com.skillconnect.common.exception.ConflictException;
import com.skillconnect.common.exception.ForbiddenException;
import com.skillconnect.common.exception.ResourceNotFoundException;
import com.skillconnect.common.exception.ServiceUnavailableException;
import com.skillconnect.common.security.AuthUser;
import com.skillconnect.enrollment.client.CourseClient;
import com.skillconnect.enrollment.client.CourseSummary;
import com.skillconnect.enrollment.dto.EnrollmentCheckResponse;
import com.skillconnect.enrollment.dto.EnrollmentResponse;
import com.skillconnect.enrollment.dto.EnrollmentStatsResponse;
import com.skillconnect.enrollment.entity.Enrollment;
import com.skillconnect.enrollment.entity.EnrollmentStatus;
import com.skillconnect.enrollment.repository.EnrollmentRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class EnrollmentService {

    private static final Logger log = LoggerFactory.getLogger(EnrollmentService.class);

    private final EnrollmentRepository enrollmentRepository;
    private final CourseClient courseClient;

    public EnrollmentService(EnrollmentRepository enrollmentRepository, CourseClient courseClient) {
        this.enrollmentRepository = enrollmentRepository;
        this.courseClient = courseClient;
    }

    /**
     * Enrolls the logged-in student. Steps:
     * 1. ask the Course Service whether the course exists (404 if not),
     * 2. refuse if already enrolled (409),
     * 3. re-activate a previously cancelled enrollment, or create a new one.
     */
    @Transactional
    public EnrollmentResponse enroll(AuthUser student, Long courseId) {
        if (student.isAdmin()) {
            throw new ForbiddenException("Admins manage courses; only students can enroll");
        }
        CourseSummary course = courseClient.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course " + courseId + " does not exist"));

        Enrollment enrollment = enrollmentRepository.findByStudentIdAndCourseId(student.id(), courseId)
                .map(existing -> {
                    if (existing.isActive()) {
                        throw new ConflictException("You are already enrolled in this course");
                    }
                    existing.activate(student.fullName(), student.email(), course.title());
                    return existing;
                })
                .orElseGet(() -> new Enrollment(student.id(), student.fullName(), student.email(),
                        courseId, course.title()));

        Enrollment saved = enrollmentRepository.save(enrollment);
        log.info("Student {} enrolled in course {}", student.id(), courseId);
        return EnrollmentResponse.from(saved, course);
    }

    /** A student's enrollments. Students may only see their own; admins may see anyone's. */
    @Transactional(readOnly = true)
    public List<EnrollmentResponse> getByStudent(AuthUser caller, Long studentId) {
        requireSelfOrAdmin(caller, studentId);
        return withCourseDetails(enrollmentRepository.findByStudentIdOrderByEnrollmentDateDesc(studentId));
    }

    @Transactional(readOnly = true)
    public List<EnrollmentResponse> getAll() {
        return withCourseDetails(enrollmentRepository.findAllByOrderByEnrollmentDateDesc());
    }

    /** Is the student (default: the caller) actively enrolled in the course? */
    @Transactional(readOnly = true)
    public EnrollmentCheckResponse check(AuthUser caller, Long courseId, Long studentId) {
        Long target = studentId != null ? studentId : caller.id();
        requireSelfOrAdmin(caller, target);
        return enrollmentRepository.findByStudentIdAndCourseId(target, courseId)
                .map(e -> new EnrollmentCheckResponse(target, courseId, e.isActive(), e.getId(), e.getStatus().name()))
                .orElse(new EnrollmentCheckResponse(target, courseId, false, null, null));
    }

    /** Cancel an enrollment. Allowed for the student who owns it, or an admin. */
    @Transactional
    public EnrollmentResponse cancel(AuthUser caller, Long enrollmentId) {
        Enrollment enrollment = enrollmentRepository.findById(enrollmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Enrollment " + enrollmentId + " not found"));
        requireSelfOrAdmin(caller, enrollment.getStudentId());
        if (!enrollment.isActive()) {
            throw new BadRequestException("This enrollment is already cancelled");
        }
        enrollment.cancel();
        return EnrollmentResponse.from(enrollmentRepository.save(enrollment), null);
    }

    @Transactional(readOnly = true)
    public EnrollmentStatsResponse stats() {
        long active = enrollmentRepository.countByStatus(EnrollmentStatus.ENROLLED);
        long cancelled = enrollmentRepository.countByStatus(EnrollmentStatus.CANCELLED);
        long students = enrollmentRepository.countDistinctStudentsByStatus(EnrollmentStatus.ENROLLED);
        return new EnrollmentStatsResponse(active + cancelled, active, cancelled, students);
    }

    /**
     * Adds live course details with ONE batch call to the Course Service.
     * If that service is down the list is still returned, just without the extra details.
     */
    private List<EnrollmentResponse> withCourseDetails(List<Enrollment> enrollments) {
        Map<Long, CourseSummary> courses = Map.of();
        if (!enrollments.isEmpty()) {
            try {
                courses = courseClient.findByIds(enrollments.stream().map(Enrollment::getCourseId)
                                .distinct().toList())
                        .stream()
                        .filter(Objects::nonNull)
                        .collect(Collectors.toMap(CourseSummary::id, Function.identity(), (a, b) -> a));
            } catch (ServiceUnavailableException e) {
                log.warn("Returning enrollments without course details: {}", e.getMessage());
            }
        }
        Map<Long, CourseSummary> lookup = courses;
        return enrollments.stream().map(e -> EnrollmentResponse.from(e, lookup.get(e.getCourseId()))).toList();
    }

    private static void requireSelfOrAdmin(AuthUser caller, Long studentId) {
        if (!caller.isAdmin() && !caller.id().equals(studentId)) {
            throw new ForbiddenException("You can only access your own enrollments");
        }
    }
}
