package com.smartcampus.exception;

/**
 * Exception thrown when a requested booking is not found in the database.
 */
public class BookingNotFoundException extends RuntimeException {

    public BookingNotFoundException(String message) {
        super(message);
    }

    public BookingNotFoundException(Long bookingId) {
        super("Booking with id " + bookingId + " not found");
    }
}
