package com.smartcampus.service.impl;

import com.smartcampus.dto.NotificationCreateDTO;
import com.smartcampus.dto.NotificationResponseDTO;
import com.smartcampus.entity.Notification;
import com.smartcampus.entity.NotificationType;
import com.smartcampus.entity.User;
import com.smartcampus.exception.ForbiddenException;
import com.smartcampus.exception.NotificationNotFoundException;
import com.smartcampus.exception.UserNotFoundException;
import com.smartcampus.repository.NotificationRepository;
import com.smartcampus.repository.UserRepository;
import com.smartcampus.service.NotificationService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

/**
 * Implementation of NotificationService.
 */
@Service
@Transactional
@Slf4j
public class NotificationServiceImpl implements NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    public NotificationServiceImpl(NotificationRepository notificationRepository,
                                    UserRepository userRepository) {
        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
    }

    @Override
    public void createNotification(NotificationCreateDTO dto) {
        try {
            Optional<User> recipientOpt = userRepository.findById(dto.getRecipientId());
            if (recipientOpt.isEmpty()) {
                log.warn("Cannot create notification - recipient not found: {}", dto.getRecipientId());
                return;
            }

            User recipient = recipientOpt.get();

            Notification notification = Notification.builder()
                    .recipient(recipient)
                    .type(dto.getType())
                    .title(dto.getTitle())
                    .message(dto.getMessage())
                    .referenceId(dto.getReferenceId())
                    .referenceType(dto.getReferenceType())
                    .read(false)
                    .build();

            notificationRepository.save(notification);
        } catch (Exception e) {
            // Log but don't throw - notifications are non-critical
            log.error("Failed to create notification: {}", e.getMessage());
        }
    }

    @Override
    public void notifyBookingApproved(Long bookingId, Long userId, String resourceName, String date) {
        NotificationCreateDTO dto = NotificationCreateDTO.builder()
                .recipientId(userId)
                .type(NotificationType.BOOKING_APPROVED)
                .title("Booking Approved")
                .message("Your booking for " + resourceName + " on " + date + " has been approved.")
                .referenceId(bookingId)
                .referenceType("BOOKING")
                .build();
        createNotification(dto);
    }

    @Override
    public void notifyBookingRejected(Long bookingId, Long userId, String resourceName, String date, String reason) {
        NotificationCreateDTO dto = NotificationCreateDTO.builder()
                .recipientId(userId)
                .type(NotificationType.BOOKING_REJECTED)
                .title("Booking Rejected")
                .message("Your booking for " + resourceName + " on " + date + " was rejected. Reason: " + reason)
                .referenceId(bookingId)
                .referenceType("BOOKING")
                .build();
        createNotification(dto);
    }

    @Override
    public void notifyBookingCancelled(Long bookingId, Long userId, String resourceName) {
        NotificationCreateDTO dto = NotificationCreateDTO.builder()
                .recipientId(userId)
                .type(NotificationType.BOOKING_CANCELLED)
                .title("Booking Cancelled")
                .message("Your booking for " + resourceName + " has been cancelled.")
                .referenceId(bookingId)
                .referenceType("BOOKING")
                .build();
        createNotification(dto);
    }

    @Override
    public void notifyTicketStatusChanged(Long ticketId, Long userId, String ticketTitle, String newStatus) {
        NotificationCreateDTO dto = NotificationCreateDTO.builder()
                .recipientId(userId)
                .type(NotificationType.TICKET_STATUS_CHANGED)
                .title("Ticket Status Updated")
                .message("Your ticket '" + ticketTitle + "' status changed to " + newStatus + ".")
                .referenceId(ticketId)
                .referenceType("TICKET")
                .build();
        createNotification(dto);
    }

    @Override
    public void notifyTicketAssigned(Long ticketId, Long technicianId, String ticketTitle) {
        NotificationCreateDTO dto = NotificationCreateDTO.builder()
                .recipientId(technicianId)
                .type(NotificationType.TICKET_ASSIGNED)
                .title("New Ticket Assigned")
                .message("You have been assigned to ticket: '" + ticketTitle + "'.")
                .referenceId(ticketId)
                .referenceType("TICKET")
                .build();
        createNotification(dto);
    }

    @Override
    public void notifyNewComment(Long ticketId, Long ticketOwnerId, String commenterName, String ticketTitle) {
        NotificationCreateDTO dto = NotificationCreateDTO.builder()
                .recipientId(ticketOwnerId)
                .type(NotificationType.NEW_COMMENT)
                .title("New Comment on Your Ticket")
                .message(commenterName + " commented on your ticket '" + ticketTitle + "'.")
                .referenceId(ticketId)
                .referenceType("TICKET")
                .build();
        createNotification(dto);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<NotificationResponseDTO> getNotifications(Long userId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        Page<Notification> notifications = notificationRepository.findByRecipientIdOrderByCreatedAtDesc(userId, pageable);
        return notifications.map(this::mapToDTO);
    }

    @Override
    @Transactional(readOnly = true)
    public long getUnreadCount(Long userId) {
        return notificationRepository.countByRecipientIdAndReadFalse(userId);
    }

    @Override
    public NotificationResponseDTO markAsRead(Long notificationId, Long userId) {
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new NotificationNotFoundException(notificationId));

        // Verify ownership
        if (!notification.getRecipient().getId().equals(userId)) {
            throw new ForbiddenException("You can only mark your own notifications as read");
        }

        notification.setRead(true);
        Notification updated = notificationRepository.save(notification);
        return mapToDTO(updated);
    }

    @Override
    public void markAllAsRead(Long userId) {
        notificationRepository.markAllAsRead(userId);
    }

    @Override
    public void deleteNotification(Long notificationId, Long userId) {
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new NotificationNotFoundException(notificationId));

        // Verify ownership
        if (!notification.getRecipient().getId().equals(userId)) {
            throw new ForbiddenException("You can only delete your own notifications");
        }

        notificationRepository.delete(notification);
    }

    /**
     * Maps a Notification entity to its DTO representation.
     */
    private NotificationResponseDTO mapToDTO(Notification notification) {
        return NotificationResponseDTO.builder()
                .id(notification.getId())
                .type(notification.getType().name())
                .title(notification.getTitle())
                .message(notification.getMessage())
                .referenceId(notification.getReferenceId())
                .referenceType(notification.getReferenceType())
                .read(notification.getRead())
                .createdAt(notification.getCreatedAt())
                .build();
    }
}
