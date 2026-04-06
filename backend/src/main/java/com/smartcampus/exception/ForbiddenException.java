package com.smartcampus.exception;

/**
 * Exception thrown when a user attempts an action they are not authorized to perform.
 * Used for access control violations (e.g., user trying to modify another user's booking).
 */
public class ForbiddenException extends RuntimeException {

    public ForbiddenException(String message) {
        super(message);
    }
}
