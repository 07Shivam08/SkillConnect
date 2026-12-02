package com.skillconnect.common.exception;

/** Thrown when the caller is not logged in or the credentials are wrong (401). */
public class UnauthorizedException extends RuntimeException {

    public UnauthorizedException(String message) {
        super(message);
    }
}
