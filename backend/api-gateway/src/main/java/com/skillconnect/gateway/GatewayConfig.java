package com.skillconnect.gateway;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.cloud.gateway.route.RouteLocator;
import org.springframework.cloud.gateway.route.builder.RouteLocatorBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.reactive.CorsWebFilter;
import org.springframework.web.cors.reactive.UrlBasedCorsConfigurationSource;

import java.time.Duration;
import java.util.List;

@Configuration
public class GatewayConfig {

    /**
     * Routing table:
     * <pre>
     *   /api/auth/**, /api/users/**  ->  Auth Service        (8081)
     *   /api/courses/**              ->  Course Service      (8082)
     *   /api/enrollments/**          ->  Enrollment Service  (8083)
     * </pre>
     * Paths are forwarded unchanged; the Authorization header is passed through, and each
     * service validates the JWT itself.
     */
    @Bean
    public RouteLocator routes(RouteLocatorBuilder builder,
                               @Value("${app.services.auth-url}") String authUrl,
                               @Value("${app.services.course-url}") String courseUrl,
                               @Value("${app.services.enrollment-url}") String enrollmentUrl) {
        return builder.routes()
                .route("auth-service", r -> r.path("/api/auth/**", "/api/users/**").uri(authUrl))
                .route("course-service", r -> r.path("/api/courses/**").uri(courseUrl))
                .route("enrollment-service", r -> r.path("/api/enrollments/**").uri(enrollmentUrl))
                .build();
    }

    /**
     * Lets the React app call the API. app.cors.allowed-origins is a comma-separated list that may use
     * wildcards, e.g. "http://localhost:5173,https://skillconnect*.vercel.app" (covers Vercel preview URLs).
     */
    @Bean
    public CorsWebFilter corsWebFilter(@Value("${app.cors.allowed-origins}") List<String> allowedOrigins) {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOriginPatterns(allowedOrigins);
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(List.of("Authorization", "Content-Type"));
        config.setExposedHeaders(List.of("Location"));
        config.setMaxAge(Duration.ofHours(1));

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/api/**", config);
        return new CorsWebFilter(source);
    }
}
