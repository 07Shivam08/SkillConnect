package com.skillconnect.common.web;

import com.fasterxml.jackson.annotation.JsonInclude;
import org.springframework.http.HttpStatus;

import java.time.Instant;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * The single error format returned by every SkillConnect API.
 *
 * <pre>
 * { "timestamp": "...", "status": 400, "error": "Bad Request",
 *   "message": "Validation failed", "path": "/api/courses",
 *   "fieldErrors": { "title": "Title is required" } }
 * </pre>
 */
@JsonInclude(JsonInclude.Include.NON_NULL)
public record ApiError(
        Instant timestamp,
        int status,
        String error,
        String message,
        String path,
        Map<String, String> fieldErrors) {

    public static ApiError of(HttpStatus status, String message, String path) {
        return new ApiError(Instant.now(), status.value(), status.getReasonPhrase(), message, path, null);
    }

    public static ApiError withFields(HttpStatus status, String message, String path, Map<String, String> fieldErrors) {
        return new ApiError(Instant.now(), status.value(), status.getReasonPhrase(), message, path, fieldErrors);
    }

    /** Hand-written JSON for places that run before Spring MVC (security filters). */
    public String toJson() {
        StringBuilder json = new StringBuilder()
                .append("{\"timestamp\":\"").append(timestamp).append('"')
                .append(",\"status\":").append(status)
                .append(",\"error\":\"").append(escape(error)).append('"')
                .append(",\"message\":\"").append(escape(message)).append('"')
                .append(",\"path\":\"").append(escape(path)).append('"');
        if (fieldErrors != null) {
            json.append(",\"fieldErrors\":{")
                    .append(fieldErrors.entrySet().stream()
                            .map(e -> "\"" + escape(e.getKey()) + "\":\"" + escape(e.getValue()) + "\"")
                            .collect(Collectors.joining(",")))
                    .append('}');
        }
        return json.append('}').toString();
    }

    private static String escape(String value) {
        if (value == null) {
            return "";
        }
        return value.replace("\\", "\\\\").replace("\"", "\\\"").replace("\n", "\\n").replace("\r", "");
    }
}
