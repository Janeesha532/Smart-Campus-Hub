package com.smartcampus.exception;

/**
 * Exception thrown when an invalid ticket status transition is attempted.
 */
public class InvalidStatusTransitionException extends RuntimeException {

    public InvalidStatusTransitionException(String message) {
        super(message);
    }

    public InvalidStatusTransitionException(String currentStatus, String targetStatus) {
        super("Cannot transition ticket from " + currentStatus + " to " + targetStatus);
    }
}
