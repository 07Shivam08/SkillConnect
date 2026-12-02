package com.skillconnect.common.security;

/**
 * The logged-in user, rebuilt from the JWT on every request.
 * Services read it with {@link SecurityUtils#currentUser()} instead of calling the Auth Service.
 */
public record AuthUser(Long id, String email, String fullName, String role) {

    public static final String ROLE_STUDENT = "STUDENT";
    public static final String ROLE_ADMIN = "ADMIN";

    public boolean isAdmin() {
        return ROLE_ADMIN.equals(role);
    }
}
