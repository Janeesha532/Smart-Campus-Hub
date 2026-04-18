package com.smartcampus.entity;

/**
 * Enum representing the status of a maintenance ticket.
 */
public enum TicketStatus {
    OPEN,
    IN_PROGRESS,
    WAITING_FOR_END_USER_RESPONSE,
    RESOLVED,
    CLOSED,
    REJECTED
}
