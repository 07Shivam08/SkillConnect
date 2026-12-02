package com.skillconnect.common.exception;

/** Thrown when the requested item does not exist (404). */
public class ResourceNotFoundException extends RuntimeException {

    public ResourceNotFoundException(String message) {
        super(message);
    }
}
