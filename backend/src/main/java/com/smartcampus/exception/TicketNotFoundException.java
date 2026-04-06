package com.smartcampus.exception;

/**
 * Exception thrown when a ticket cannot be found.
 */
public class TicketNotFoundException extends RuntimeException {

    public TicketNotFoundException(String message) {
        super(message);
    }

    public TicketNotFoundException(Long id) {
        super("Ticket not found with id: " + id);
    }
}
