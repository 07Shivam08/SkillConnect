package com.skillconnect.enrollment.client;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

/**
 * How the Enrollment Service talks to the Course Service.
 * An interface so tests can replace it with a mock.
 */
public interface CourseClient {

    /**
     * @return the course, or empty if the Course Service says it does not exist (404)
     * @throws com.skillconnect.common.exception.ServiceUnavailableException if the Course Service cannot be reached
     */
    Optional<CourseSummary> findById(Long courseId);

    /** Several courses in one call. Unknown ids are left out. */
    List<CourseSummary> findByIds(Collection<Long> courseIds);
}
