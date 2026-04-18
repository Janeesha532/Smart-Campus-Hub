package com.smartcampus.service.impl;

import com.smartcampus.dto.NotificationCreateDTO;
import com.smartcampus.dto.NotificationResponseDTO;
import com.smartcampus.entity.Booking;
import com.smartcampus.entity.Notification;
import com.smartcampus.entity.NotificationType;
import com.smartcampus.entity.Resource;
import com.smartcampus.entity.Ticket;
import com.smartcampus.entity.User;
import com.smartcampus.entity.UserRole;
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
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.time.format.DateTimeFormatter;
import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;

/**
 * Implementation of NotificationService.
 */
@Service
@Transactional
@Slf4j
public class NotificationServiceImpl implements NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;
    private static final DateTimeFormatter BOOKING_DATE = DateTimeFormatter.ofPattern("yyyy-MM-dd");

    public NotificationServiceImpl(NotificationRepository notificationRepository,
                                    UserRepository userRepository) {
        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
    }

    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW)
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
            log.error("Failed to create notification for user {}: {}", dto.getRecipientId(), e.getMessage(), e);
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
    public void notifyBookingAdminReply(Long bookingId, Long userId, String resourceName, String date, String message) {
        String preview = message.length() > 200 ? message.substring(0, 197) + "…" : message;
        NotificationCreateDTO dto = NotificationCreateDTO.builder()
                .recipientId(userId)
                .type(NotificationType.BOOKING_ADMIN_REPLY)
                .title("Message about your booking")
                .message("Admin note for " + resourceName + " on " + date + ": " + preview)
                .referenceId(bookingId)
                .referenceType("BOOKING")
                .build();
        createNotification(dto);
    }

    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void notifyTicketStatusChanged(Long ticketId, Long userId, String ticketTitle, String newStatus, String detailNote) {
        String prettyStatus = newStatus == null
                ? "updated"
                : newStatus.replace('_', ' ').toLowerCase();
        String message = "Your ticket '" + ticketTitle + "' status changed to " + prettyStatus + ".";
        if (detailNote != null && !detailNote.isBlank()) {
            message += " " + detailNote;
        }
        NotificationCreateDTO dto = NotificationCreateDTO.builder()
                .recipientId(userId)
                .type(NotificationType.TICKET_STATUS_CHANGED)
                .title("Ticket Status Updated")
                .message(message)
                .referenceId(ticketId)
                .referenceType("TICKET")
                .build();
        createNotification(dto);
    }

    @Override
    public void notifyOnBookingCreated(Booking booking) {
        String dateStr = booking.getDate().format(BOOKING_DATE);
        String resName = booking.getResource().getName();
        Long bid = booking.getId();

        createNotification(NotificationCreateDTO.builder()
                .recipientId(booking.getUser().getId())
                .type(NotificationType.BOOKING_SUBMITTED)
                .title("Booking request submitted")
                .message("Your booking for " + resName + " on " + dateStr + " is pending approval.")
                .referenceId(bid)
                .referenceType("BOOKING")
                .build());

        String adminMsg = booking.getUser().getName() + " requested " + resName + " on " + dateStr + ".";
        for (User admin : userRepository.findByRole(UserRole.ADMIN)) {
            if (Boolean.TRUE.equals(admin.getEnabled())) {
                createNotification(NotificationCreateDTO.builder()
                        .recipientId(admin.getId())
                        .type(NotificationType.ADMIN_NEW_BOOKING)
                        .title("New booking to review")
                        .message(adminMsg)
                        .referenceId(bid)
                        .referenceType("BOOKING")
                        .build());
            }
        }
    }

    @Override
    public void notifyOnBookingCancelledByUser(Booking booking) {
        String dateStr = booking.getDate().format(BOOKING_DATE);
        String resName = booking.getResource().getName();
        Long bid = booking.getId();
        String msg = booking.getUser().getName() + " cancelled a booking for " + resName + " on " + dateStr + ".";
        for (User admin : userRepository.findByRole(UserRole.ADMIN)) {
            if (Boolean.TRUE.equals(admin.getEnabled())) {
                createNotification(NotificationCreateDTO.builder()
                        .recipientId(admin.getId())
                        .type(NotificationType.ADMIN_BOOKING_CANCELLED)
                        .title("Booking cancelled by user")
                        .message(msg)
                        .referenceId(bid)
                        .referenceType("BOOKING")
                        .build());
            }
        }
    }

    @Override
    @Async
    public void notifyOnTicketCreated(Ticket ticket) {
        Long tid = ticket.getId();
        String title = ticket.getTitle();

        createNotification(NotificationCreateDTO.builder()
                .recipientId(ticket.getReportedBy().getId())
                .type(NotificationType.TICKET_SUBMITTED)
                .title("Ticket submitted")
                .message("Your ticket \"" + title + "\" was received and is open.")
                .referenceId(tid)
                .referenceType("TICKET")
                .build());

        String staffMsg = ticket.getReportedBy().getName() + " reported: \"" + title + "\" (" + ticket.getCategory().name() + ").";
        for (User admin : userRepository.findByRole(UserRole.ADMIN)) {
            if (Boolean.TRUE.equals(admin.getEnabled())
                    && !admin.getId().equals(ticket.getReportedBy().getId())) {
                createNotification(NotificationCreateDTO.builder()
                        .recipientId(admin.getId())
                        .type(NotificationType.ADMIN_NEW_TICKET)
                        .title("New support ticket")
                        .message(staffMsg)
                        .referenceId(tid)
                        .referenceType("TICKET")
                        .build());
            }
        }
        for (User tech : userRepository.findByRole(UserRole.TECHNICIAN)) {
            if (Boolean.TRUE.equals(tech.getEnabled())
                    && !tech.getId().equals(ticket.getReportedBy().getId())) {
                createNotification(NotificationCreateDTO.builder()
                        .recipientId(tech.getId())
                        .type(NotificationType.ADMIN_NEW_TICKET)
                        .title("New support ticket")
                        .message(staffMsg)
                        .referenceId(tid)
                        .referenceType("TICKET")
                        .build());
            }
        }
    }

    @Override
    public void notifyOnTicketStatusChanged(Ticket ticket, String detailNote) {
        notifyTicketStatusChanged(
                ticket.getId(),
                ticket.getReportedBy().getId(),
                ticket.getTitle(),
                ticket.getStatus().name(),
                detailNote);
    }

    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void notifyOnTicketAssigned(Ticket ticket, User technician) {
        notifyTicketAssigned(ticket.getId(), technician.getId(), ticket.getTitle());

        Long reporterId = ticket.getReportedBy().getId();
        if (!reporterId.equals(technician.getId())) {
            createNotification(NotificationCreateDTO.builder()
                    .recipientId(reporterId)
                    .type(NotificationType.TICKET_ASSIGNMENT_UPDATE)
                    .title("Technician assigned")
                    .message(technician.getName() + " is now assigned to your ticket \"" + ticket.getTitle() + "\".")
                    .referenceId(ticket.getId())
                    .referenceType("TICKET")
                    .build());
        }
    }

    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void notifyOnTicketDeleted(Ticket ticket, boolean deletedByAdmin) {
        Long tid = ticket.getId();
        String title = ticket.getTitle();
        String suffix = deletedByAdmin ? " by an administrator." : ".";
        String msg = "Your ticket \"" + title + "\" was deleted" + suffix;

        createNotification(NotificationCreateDTO.builder()
                .recipientId(ticket.getReportedBy().getId())
                .type(NotificationType.TICKET_DELETED)
                .title("Ticket deleted")
                .message(msg)
                .referenceId(tid)
                .referenceType("TICKET")
                .build());

        if (ticket.getAssignedTo() != null
                && !ticket.getAssignedTo().getId().equals(ticket.getReportedBy().getId())) {
            createNotification(NotificationCreateDTO.builder()
                    .recipientId(ticket.getAssignedTo().getId())
                    .type(NotificationType.TICKET_DELETED)
                    .title("Ticket deleted")
                    .message("Ticket \"" + title + "\" was deleted" + suffix)
                    .referenceId(tid)
                    .referenceType("TICKET")
                    .build());
        }
    }

    @Override
    public void notifyOnResourceCatalogChanged(String actionSummary, Resource resource) {
        try {
            // Fire and forget - don't wait for completion
            new Thread(() -> {
                try {
                    String msg = actionSummary + ": " + resource.getName() + " (" + resource.getType().name() + ").";
                    Long rid = resource.getId();
                    
                    for (UserRole role : List.of(UserRole.USER, UserRole.TECHNICIAN)) {
                        try {
                            for (User u : userRepository.findByRole(role)) {
                                if (Boolean.TRUE.equals(u.getEnabled())) {
                                    try {
                                        createNotification(NotificationCreateDTO.builder()
                                                .recipientId(u.getId())
                                                .type(NotificationType.RESOURCE_CATALOG_CHANGED)
                                                .title("Resources updated")
                                                .message(msg)
                                                .referenceId(rid)
                                                .referenceType("RESOURCE")
                                                .build());
                                    } catch (Exception e) {
                                        log.debug("Failed to notify user {}: {}", u.getId(), e.getMessage());
                                    }
                                }
                            }
                        } catch (Exception e) {
                            log.debug("Failed to fetch users for role {}: {}", role, e.getMessage());
                        }
                    }
                } catch (Exception e) {
                    log.debug("Error in notification thread: {}", e.getMessage());
                }
            }).start();
        } catch (Exception e) {
            log.debug("Error starting notification thread: {}", e.getMessage());
        }
    }

    @Override
    public void notifyOnProfileUpdated(User user) {
        createNotification(NotificationCreateDTO.builder()
                .recipientId(user.getId())
                .type(NotificationType.PROFILE_UPDATED)
                .title("Profile updated")
                .message("Your display name is now saved as \"" + user.getName() + "\".")
                .referenceId(user.getId())
                .referenceType("PROFILE")
                .build());
    }

    @Override
    public void notifyOnUserRoleChanged(User user) {
        createNotification(NotificationCreateDTO.builder()
                .recipientId(user.getId())
                .type(NotificationType.ACCOUNT_UPDATED)
                .title("Account role changed")
                .message("Your role is now " + user.getRole().name() + ".")
                .referenceId(user.getId())
                .referenceType("PROFILE")
                .build());
    }

    @Override
    public void notifyOnUserEnabledChanged(User user) {
        String state = Boolean.TRUE.equals(user.getEnabled()) ? "enabled" : "disabled";
        createNotification(NotificationCreateDTO.builder()
                .recipientId(user.getId())
                .type(NotificationType.ACCOUNT_UPDATED)
                .title("Account " + state)
                .message("Your account has been " + state + " by an administrator.")
                .referenceId(user.getId())
                .referenceType("PROFILE")
                .build());
    }

    @Override
    public void notifyOnUserSoftDeleted(User targetUser) {
        createNotification(NotificationCreateDTO.builder()
                .recipientId(targetUser.getId())
                .type(NotificationType.ACCOUNT_UPDATED)
                .title("Account deactivated")
                .message("Your account has been deactivated by an administrator.")
                .referenceId(targetUser.getId())
                .referenceType("PROFILE")
                .build());
    }

    @Override
    @Transactional
    public void notifyOnCommentAdded(Ticket ticket, User author) {
        Long tid = ticket.getId();
        String ttitle = ticket.getTitle();
        String authorName = author.getName();
        Long reporterId = ticket.getReportedBy().getId();
        Set<Long> notified = new HashSet<>();

        if (!author.getId().equals(reporterId)) {
            notifyNewComment(tid, reporterId, authorName, ttitle);
            notified.add(reporterId);
        }
        if (ticket.getAssignedTo() != null
                && !ticket.getAssignedTo().getId().equals(author.getId())
                && notified.add(ticket.getAssignedTo().getId())) {
            notifyNewComment(tid, ticket.getAssignedTo().getId(), authorName, ttitle);
        }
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
    @Transactional
    public void notifyNewComment(Long ticketId, Long ticketOwnerId, String commenterName, String ticketTitle) {
        NotificationCreateDTO dto = NotificationCreateDTO.builder()
                .recipientId(ticketOwnerId)
                .type(NotificationType.NEW_COMMENT)
                .title("New comment on ticket")
                .message(commenterName + " commented on ticket \"" + ticketTitle + "\".")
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
