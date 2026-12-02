package com.skillconnect.enrollment.config;

import com.skillconnect.enrollment.client.CourseClient;
import com.skillconnect.enrollment.client.RestCourseClient;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.web.client.RestClient;

import java.time.Duration;

/** Builds the RestClient that points at the Course Service (app.course-service.url). */
@Configuration
public class CourseClientConfig {

    @Bean
    public CourseClient courseClient(RestClient.Builder builder,
                                     @Value("${app.course-service.url}") String courseServiceUrl,
                                     @Value("${app.course-service.timeout-seconds:5}") long timeoutSeconds) {
        var requestFactory = new SimpleClientHttpRequestFactory();
        requestFactory.setConnectTimeout(Duration.ofSeconds(timeoutSeconds));
        requestFactory.setReadTimeout(Duration.ofSeconds(timeoutSeconds));

        RestClient restClient = builder
                .baseUrl(courseServiceUrl)
                .requestFactory(requestFactory)
                .build();
        return new RestCourseClient(restClient);
    }
}
