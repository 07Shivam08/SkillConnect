package com.skillconnect.common.security;

import com.skillconnect.common.web.ApiError;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.security.web.access.AccessDeniedHandler;

import java.io.IOException;
import java.nio.charset.StandardCharsets;

/**
 * Makes Spring Security answer 401/403 with the same JSON shape as every other error,
 * instead of an empty body or an HTML page.
 */
public final class JsonSecurityHandlers {

    private JsonSecurityHandlers() {
    }

    public static AuthenticationEntryPoint unauthorized() {
        return (request, response, ex) ->
                write(request, response, HttpStatus.UNAUTHORIZED, "Please log in to continue");
    }

    public static AccessDeniedHandler forbidden() {
        return (request, response, ex) ->
                write(request, response, HttpStatus.FORBIDDEN, "You do not have permission to do this");
    }

    private static void write(HttpServletRequest request, HttpServletResponse response,
                              HttpStatus status, String message) throws IOException {
        ApiError error = ApiError.of(status, message, request.getRequestURI());
        response.setStatus(status.value());
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.setCharacterEncoding(StandardCharsets.UTF_8.name());
        response.getWriter().write(error.toJson());
    }
}
