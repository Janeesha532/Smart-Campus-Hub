package com.smartcampus.entity;

/**
 * Enum representing the type of notification in the system.
 */
public enum NotificationType {
    BOOKING_APPROVED,
    BOOKING_REJECTED,
    BOOKING_CANCELLED,
    /** User's booking request was received (pending approval). */
    BOOKING_SUBMITTED,
    /** Admins: a new booking needs review. */
    ADMIN_NEW_BOOKING,
    /** Admins: a user cancelled a pending/approved booking. */
    ADMIN_BOOKING_CANCELLED,
    /** User: admin sent a message about their booking. */
    BOOKING_ADMIN_REPLY,
    TICKET_STATUS_CHANGED,
    TICKET_ASSIGNED,
    /** Reporter: a technician was assigned to their ticket. */
    TICKET_ASSIGNMENT_UPDATE,
    NEW_COMMENT,
    /** Reporter: ticket was created successfully. */
    TICKET_SUBMITTED,
    /** Staff: new ticket reported. */
    ADMIN_NEW_TICKET,
    TICKET_DELETED,
    /** Users/technicians: resource catalogue changed. */
    RESOURCE_CATALOG_CHANGED,
    /** Self: profile updated. */
    PROFILE_UPDATED,
    /** User: role or account status changed by admin. */
    ACCOUNT_UPDATED,
    GENERAL
}
