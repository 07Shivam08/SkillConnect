package com.skillconnect.enrollment.client;

import com.skillconnect.common.exception.ServiceUnavailableException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpStatus;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

/** {@link CourseClient} that calls the Course Service's REST API with Spring's RestClient. */
public class RestCourseClient implements CourseClient {

    private static final Logger log = LoggerFactory.getLogger(RestCourseClient.class);
    private static final String UNAVAILABLE = "The Course Service is not available right now. Please try again shortly.";

    private final RestClient restClient;

    public RestCourseClient(RestClient restClient) {
        this.restClient = restClient;
    }

    @Override
    public Optional<CourseSummary> findById(Long courseId) {
        try {
            return Optional.ofNullable(restClient.get()
                    .uri("/api/courses/{id}", courseId)
                    .retrieve()
                    .body(CourseSummary.class));
        } catch (HttpClientErrorException e) {
            if (e.getStatusCode() == HttpStatus.NOT_FOUND) {
                return Optional.empty();
            }
            log.warn("Course Service rejected lookup of course {}: {}", courseId, e.getStatusCode());
            throw new ServiceUnavailableException(UNAVAILABLE);
        } catch (RestClientException e) {
            log.warn("Course Service call failed for course {}: {}", courseId, e.getMessage());
            throw new ServiceUnavailableException(UNAVAILABLE);
        }
    }

    @Override
    public List<CourseSummary> findByIds(Collection<Long> courseIds) {
        if (courseIds.isEmpty()) {
            return List.of();
        }
        String ids = courseIds.stream().map(String::valueOf).collect(Collectors.joining(","));
        try {
            List<CourseSummary> courses = restClient.get()
                    .uri(uri -> uri.path("/api/courses/batch").queryParam("ids", ids).build())
                    .retrieve()
                    .body(new ParameterizedTypeReference<List<CourseSummary>>() {
                    });
            return courses == null ? List.of() : courses;
        } catch (RestClientException e) {
            log.warn("Course Service batch lookup failed: {}", e.getMessage());
            throw new ServiceUnavailableException(UNAVAILABLE);
        }
    }
}
