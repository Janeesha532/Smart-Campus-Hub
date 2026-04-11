package com.smartcampus.service;

import com.smartcampus.dto.NotificationCreateDTO;
import com.smartcampus.dto.NotificationResponseDTO;
import com.smartcampus.entity.Booking;
import com.smartcampus.entity.Resource;
import com.smartcampus.entity.Ticket;
import com.smartcampus.entity.User;
import org.springframework.data.domain.Page;

import java.util.List;

/**
 * Service interface for managing notifications.
 */
public interface NotificationService {

    /**
     * Creates a notification from a DTO.
     */
    void createNotification(NotificationCreateDTO dto);

    /** User submitted a booking; also notifies admins for review. */
    void notifyOnBookingCreated(Booking booking);

    /** User cancelled their own booking; notifies admins. */
    void notifyOnBookingCancelledByUser(Booking booking);

    /** New support ticket; notifies reporter and staff (admins + technicians). */
    void notifyOnTicketCreated(Ticket ticket);

    /**
     * Ticket status changed; notifies reporter with optional extra detail (e.g. rejection reason).
     */
    void notifyOnTicketStatusChanged(Ticket ticket, String detailNote);

    /** Technician assigned; notifies technician and reporter. */
    void notifyOnTicketAssigned(Ticket ticket, User technician);

    /** After ticket removal; notifies reporter and assignee when present. */
    void notifyOnTicketDeleted(Ticket ticket, boolean deletedByAdmin);

    /** Resource catalogue changed (admin); notifies enabled users and technicians. */
    void notifyOnResourceCatalogChanged(String actionSummary, Resource resource);

    void notifyOnProfileUpdated(User user);

    void notifyOnUserRoleChanged(User user);

    void notifyOnUserEnabledChanged(User user);

    /** Target user was soft-deleted (disabled) by an admin. */
    void notifyOnUserSoftDeleted(User targetUser);

    /** New comment on a ticket; notifies reporter and assignee when not the author. */
    void notifyOnCommentAdded(Ticket ticket, User author);

    /**
     * Sends a booking approved notification.
     */
    void notifyBookingApproved(Long bookingId, Long userId, String resourceName, String date);

    /**
     * Sends a booking rejected notification.
     */
    void notifyBookingRejected(Long bookingId, Long userId, String resourceName, String date, String reason);

    /**
     * Sends a booking cancelled notification.
     */
    void notifyBookingCancelled(Long bookingId, Long userId, String resourceName);

    /** User: admin posted a message about their booking. */
    void notifyBookingAdminReply(Long bookingId, Long userId, String resourceName, String date, String message);

    /**
     * Sends a ticket status changed notification.
     */
    default void notifyTicketStatusChanged(Long ticketId, Long userId, String ticketTitle, String newStatus) {
        notifyTicketStatusChanged(ticketId, userId, ticketTitle, newStatus, null);
    }

    void notifyTicketStatusChanged(Long ticketId, Long userId, String ticketTitle, String newStatus, String detailNote);

    /**
     * Sends a ticket assigned notification to a technician.
     */
    void notifyTicketAssigned(Long ticketId, Long technicianId, String ticketTitle);

    /**
     * Sends a new comment notification to the ticket owner.
     */
    void notifyNewComment(Long ticketId, Long ticketOwnerId, String commenterName, String ticketTitle);

    /**
     * Gets paginated notifications for a user.
     */
    Page<NotificationResponseDTO> getNotifications(Long userId, int page, int size);

    /**
     * Gets the count of unread notifications for a user.
     */
    long getUnreadCount(Long userId);

    /**
     * Marks a notification as read.
     */
    NotificationResponseDTO markAsRead(Long notificationId, Long userId);

    /**
     * Marks all notifications as read for a user.
     */
    void markAllAsRead(Long userId);

    /**
     * Deletes a notification.
     */
    void deleteNotification(Long notificationId, Long userId);
}
