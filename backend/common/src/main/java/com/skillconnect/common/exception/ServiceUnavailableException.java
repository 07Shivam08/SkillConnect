package com.skillconnect.common.exception;

/** Thrown when another microservice could not be reached (503). */
public class ServiceUnavailableException extends RuntimeException {

    public ServiceUnavailableException(String message) {
        super(message);
    }
}
