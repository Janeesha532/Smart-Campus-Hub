package com.smartcampus.exception;

/**
 * Exception thrown when a booking status transition is invalid.
 * For example, trying to approve an already approved or cancelled booking.
 */
public class InvalidStatusException extends RuntimeException {

    public InvalidStatusException(String message) {
        super(message);
    }

    public InvalidStatusException(String currentStatus, String requestedAction) {
        super("Cannot " + requestedAction + " a booking with status " + currentStatus);
    }
}
