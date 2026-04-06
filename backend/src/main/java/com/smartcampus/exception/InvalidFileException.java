package com.smartcampus.exception;

/**
 * Exception thrown when an invalid file is uploaded.
 * Used for invalid file types or size violations.
 */
public class InvalidFileException extends RuntimeException {

    public InvalidFileException(String message) {
        super(message);
    }
}
