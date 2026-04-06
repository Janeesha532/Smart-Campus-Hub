package com.smartcampus.service;

import com.smartcampus.dto.NotificationCreateDTO;
import com.smartcampus.dto.NotificationResponseDTO;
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

    /**
     * Sends a ticket status changed notification.
     */
    void notifyTicketStatusChanged(Long ticketId, Long userId, String ticketTitle, String newStatus);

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
