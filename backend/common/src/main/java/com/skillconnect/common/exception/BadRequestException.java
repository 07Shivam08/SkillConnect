package com.skillconnect.common.exception;

/** Thrown when the request is not valid for business reasons (400). */
public class BadRequestException extends RuntimeException {

    public BadRequestException(String message) {
        super(message);
    }
}
