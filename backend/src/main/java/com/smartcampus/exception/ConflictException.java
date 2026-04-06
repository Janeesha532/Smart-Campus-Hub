package com.smartcampus.exception;

/**
 * Exception thrown when a business rule conflict occurs.
 * Used when an operation cannot be completed due to conflicting state.
 */
public class ConflictException extends RuntimeException {

    public ConflictException(String message) {
        super(message);
    }
}
