package com.smartcampus.service.impl;

import com.smartcampus.dto.AttachmentResponseDTO;
import com.smartcampus.dto.CommentResponseDTO;
import com.smartcampus.dto.TicketAssignDTO;
import com.smartcampus.dto.TicketAuditLogDTO;
import com.smartcampus.dto.TicketRequestDTO;
import com.smartcampus.dto.TicketResponseDTO;
import com.smartcampus.dto.TicketStatusUpdateDTO;
import com.smartcampus.dto.TicketUpdateDTO;
import com.smartcampus.entity.Comment;
import com.smartcampus.entity.Resource;
import com.smartcampus.entity.Ticket;
import com.smartcampus.entity.TicketAttachment;
import com.smartcampus.entity.TicketAuditLog;
import com.smartcampus.entity.TicketCategory;
import com.smartcampus.entity.TicketPriority;
import com.smartcampus.entity.TicketStatus;
import com.smartcampus.entity.User;
import com.smartcampus.entity.UserRole;
import com.smartcampus.exception.BadRequestException;
import com.smartcampus.exception.ForbiddenException;
import com.smartcampus.exception.InvalidStatusTransitionException;
import com.smartcampus.exception.ResourceNotFoundException;
import com.smartcampus.exception.TicketNotFoundException;
import com.smartcampus.repository.CommentRepository;
import com.smartcampus.repository.ResourceRepository;
import com.smartcampus.repository.TicketAttachmentRepository;
import com.smartcampus.repository.TicketAuditLogRepository;
import com.smartcampus.repository.TicketRepository;
import com.smartcampus.repository.UserRepository;
import com.smartcampus.service.NotificationService;
import com.smartcampus.service.TicketService;
import com.smartcampus.specification.TicketSpecification;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

import java.util.List;
import java.util.Set;


/**
 * Implementation of TicketService.
 * Handles ticket lifecycle with strict status transition validation and access control.
 */
@Slf4j
@Service
public class TicketServiceImpl implements TicketService {

    private final TicketRepository ticketRepository;
    private final UserRepository userRepository;
    private final ResourceRepository resourceRepository;
    private final TicketAttachmentRepository attachmentRepository;
    private final CommentRepository commentRepository;
    private final TicketAuditLogRepository auditLogRepository;
    private final NotificationService notificationService;

    // Valid status transitions based on role
    private static final Set<TicketStatus> ADMIN_TRANSITIONS = Set.of(
            TicketStatus.OPEN, TicketStatus.IN_PROGRESS, TicketStatus.WAITING_FOR_END_USER_RESPONSE,
            TicketStatus.RESOLVED, TicketStatus.CLOSED, TicketStatus.REJECTED);
    
    private static final Set<TicketStatus> TECHNICIAN_TRANSITIONS = Set.of(
            TicketStatus.IN_PROGRESS, TicketStatus.WAITING_FOR_END_USER_RESPONSE, TicketStatus.RESOLVED, TicketStatus.REJECTED);

    public TicketServiceImpl(TicketRepository ticketRepository,
                              UserRepository userRepository,
                              ResourceRepository resourceRepository,
                              TicketAttachmentRepository attachmentRepository,
                              CommentRepository commentRepository,
                              TicketAuditLogRepository auditLogRepository,
                              NotificationService notificationService) {
        this.ticketRepository = ticketRepository;
        this.userRepository = userRepository;
        this.resourceRepository = resourceRepository;
        this.attachmentRepository = attachmentRepository;
        this.commentRepository = commentRepository;
        this.auditLogRepository = auditLogRepository;
        this.notificationService = notificationService;
    }

    @Override
    @Transactional
    public TicketResponseDTO createTicket(TicketRequestDTO dto, Long userId) {
        User reporter = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));

        Resource resource = null;
        if (dto.getResourceId() != null) {
            resource = resourceRepository.findById(dto.getResourceId())
                    .orElseThrow(() -> new ResourceNotFoundException("Resource not found with id: " + dto.getResourceId()));
        }

        Ticket ticket = Ticket.builder()
                .title(dto.getTitle())
                .category(TicketCategory.valueOf(dto.getCategory().toUpperCase()))
                .description(dto.getDescription())
                .priority(TicketPriority.valueOf(dto.getPriority().toUpperCase()))
                .status(TicketStatus.OPEN)
                .location(dto.getLocation())
                .resource(resource)
                .reportedBy(reporter)
                .preferredContactEmail(dto.getPreferredContactEmail())
                .preferredContactPhone(dto.getPreferredContactPhone())
                .build();

        Ticket saved = ticketRepository.save(ticket);
        // Notifications disabled temporarily - will be re-enabled with async fix
        // try {
        //     notificationService.notifyOnTicketCreated(saved);
        // } catch (Exception e) {
        //     log.warn("Failed to send ticket creation notification: {}", e.getMessage());
        // }

        return mapToDTO(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public TicketResponseDTO getTicketById(Long ticketId, Long userId, String role) {
        Ticket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new TicketNotFoundException(ticketId));

        // Admins and assigned technicians can view any ticket
        if ("ADMIN".equals(role) || "TECHNICIAN".equals(role)) {
            if ("TECHNICIAN".equals(role) && ticket.getAssignedTo() != null 
                    && !ticket.getAssignedTo().getId().equals(userId) 
                    && !ticket.getReportedBy().getId().equals(userId)) {
                // Technicians can only view tickets assigned to them or reported by them
                throw new ForbiddenException("You can only view tickets assigned to you or reported by you");
            }
            return mapToDTO(ticket);
        }

        // Regular users can only view their own tickets
        if (!ticket.getReportedBy().getId().equals(userId)) {
            throw new ForbiddenException("You can only view your own tickets");
        }

        return mapToDTO(ticket);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<TicketResponseDTO> getMyTickets(Long userId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<Ticket> tickets = ticketRepository.findByReportedByIdOrderByCreatedAtDesc(userId, pageable);
        return tickets.map(this::mapToDTO);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<TicketResponseDTO> getAllTickets(String status, String category, String priority,
                                                   String location, Long userId, int page, int size) {
        Specification<Ticket> spec = Specification.where(null);

        if (status != null && !status.isBlank()) {
            spec = spec.and(TicketSpecification.hasStatus(status));
        }
        if (category != null && !category.isBlank()) {
            spec = spec.and(TicketSpecification.hasCategory(category));
        }
        if (priority != null && !priority.isBlank()) {
            spec = spec.and(TicketSpecification.hasPriority(priority));
        }
        if (location != null && !location.isBlank()) {
            spec = spec.and(TicketSpecification.locationContains(location));
        }
        if (userId != null) {
            spec = spec.and(TicketSpecification.reportedBy(userId));
        }

        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        Page<Ticket> tickets = ticketRepository.findAll(spec, pageable);
        return tickets.map(this::mapToDTO);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<TicketResponseDTO> getAssignedTickets(Long technicianId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<Ticket> tickets = ticketRepository.findByAssignedToIdOrderByCreatedAtDesc(technicianId, pageable);
        return tickets.map(this::mapToDTO);
    }

    @Override
    @Transactional
    public TicketResponseDTO updateTicketStatus(Long ticketId, TicketStatusUpdateDTO dto,
                                                 Long userId, String role) {
        Ticket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new TicketNotFoundException(ticketId));

        if ("TECHNICIAN".equals(role)) {
            if (ticket.getAssignedTo() == null || !ticket.getAssignedTo().getId().equals(userId)) {
                throw new ForbiddenException("Technicians can only update status for tickets assigned to them");
            }
        }

        TicketStatus currentStatus = ticket.getStatus();
        TicketStatus newStatus;
        try {
            newStatus = TicketStatus.valueOf(dto.getStatus().toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new InvalidStatusTransitionException("Invalid status: " + dto.getStatus());
        }

        // Validate status transition based on role
        validateStatusTransition(currentStatus, newStatus, role);

        // Additional validations based on target status
        if (newStatus == TicketStatus.REJECTED) {
            if (dto.getReason() == null || dto.getReason().isBlank()) {
                throw new InvalidStatusTransitionException("Rejection reason is required when rejecting a ticket");
            }
            ticket.setRejectionReason(dto.getReason());
        }

        if ((newStatus == TicketStatus.RESOLVED || newStatus == TicketStatus.CLOSED) 
                && dto.getResolutionNotes() != null) {
            ticket.setResolutionNotes(dto.getResolutionNotes());
        }

        boolean hasAdminReply = dto.getAdminReply() != null && !dto.getAdminReply().isBlank();

        if (newStatus == TicketStatus.WAITING_FOR_END_USER_RESPONSE && !hasAdminReply) {
            throw new InvalidStatusTransitionException(
                    "Please include a message describing what information is needed from the user");
        }

        if (currentStatus != newStatus) {
            ticket.setStatus(newStatus);
        }

        Ticket updated = ticketRepository.save(ticket);

        // Allow admin/technician reply even if status remains unchanged.
        if (hasAdminReply) {
            Comment adminComment = new Comment();
            adminComment.setTicket(updated);
            User admin = userRepository.findById(userId)
                    .orElseThrow(() -> new ResourceNotFoundException("User not found"));
            adminComment.setAuthor(admin);
            adminComment.setContent("[Status Update to " + newStatus + "] " + dto.getAdminReply());
            commentRepository.save(adminComment);
        }

        String detail = null;
        if (newStatus == TicketStatus.REJECTED && dto.getReason() != null && !dto.getReason().isBlank()) {
            detail = "Reason: " + dto.getReason();
        } else if (newStatus == TicketStatus.WAITING_FOR_END_USER_RESPONSE) {
            String waitingPrompt = hasAdminReply
                    ? dto.getAdminReply().trim()
                    : "The technician needs additional information to continue this request.";
            detail = "Action required: Please provide more details. " + waitingPrompt;
        } else if ((newStatus == TicketStatus.RESOLVED || newStatus == TicketStatus.CLOSED)
                && dto.getResolutionNotes() != null && !dto.getResolutionNotes().isBlank()) {
            detail = "Notes: " + dto.getResolutionNotes();
        }
        final String detailNote = detail;

        // Extract values before calling notification to avoid lazy loading issues
        Long updatedTicketId = updated.getId();
        Long reporterId = updated.getReportedBy().getId();
        String ticketTitle = updated.getTitle();
        String statusName = updated.getStatus().name();

        runAfterCommit(() -> {
            try {
                notificationService.notifyTicketStatusChanged(updatedTicketId, reporterId, ticketTitle, statusName, detailNote);
            } catch (Exception e) {
                log.warn("Failed to send ticket status change notification: {}", e.getMessage());
            }
        });

        return mapToDTO(updated);
    }

    /**
     * Validates if a status transition is allowed based on current status and user role.
     * 
     * Valid transitions:
     * - OPEN → IN_PROGRESS (ADMIN or TECHNICIAN)
     * - OPEN → REJECTED (ADMIN only)
     * - IN_PROGRESS → WAITING_FOR_END_USER_RESPONSE (ADMIN or TECHNICIAN)
     * - IN_PROGRESS → RESOLVED (ADMIN or TECHNICIAN)
     * - IN_PROGRESS → REJECTED (ADMIN only)
     * - WAITING_FOR_END_USER_RESPONSE → IN_PROGRESS (ADMIN or TECHNICIAN)
     * - WAITING_FOR_END_USER_RESPONSE → RESOLVED (ADMIN or TECHNICIAN)
     * - RESOLVED → CLOSED (ADMIN or TECHNICIAN)
     * 
     * @throws InvalidStatusTransitionException if transition is not allowed
     * @throws ForbiddenException if role doesn't have permission for this transition
     */
    private void validateStatusTransition(TicketStatus current, TicketStatus target, String role) {
        // Same status is always allowed (no-op)
        if (current == target) {
            return;
        }

        boolean isAdmin = "ADMIN".equals(role);
        boolean isTechnician = "TECHNICIAN".equals(role);

        // Check role permissions
        if (!isAdmin && !isTechnician) {
            throw new ForbiddenException("Only admins and technicians can update ticket status");
        }

        // Define valid transitions
        boolean valid = false;

        switch (current) {
            case OPEN:
                if (target == TicketStatus.IN_PROGRESS) {
                    valid = isAdmin || isTechnician;
                } else if (target == TicketStatus.REJECTED) {
                    valid = isAdmin;
                }
                break;
            case IN_PROGRESS:
                if (target == TicketStatus.WAITING_FOR_END_USER_RESPONSE
                        || target == TicketStatus.RESOLVED) {
                    valid = isAdmin || isTechnician;
                } else if (target == TicketStatus.REJECTED) {
                    valid = isAdmin;
                }
                break;
            case WAITING_FOR_END_USER_RESPONSE:
                if (target == TicketStatus.IN_PROGRESS || target == TicketStatus.RESOLVED) {
                    valid = isAdmin || isTechnician;
                }
                break;
            case RESOLVED:
                if (target == TicketStatus.CLOSED) {
                    valid = isAdmin || isTechnician;
                }
                break;
            default:
                valid = false;
        }

        if (!valid) {
            throw new InvalidStatusTransitionException(current.name(), target.name());
        }
    }

    @Override
    @Transactional
    public TicketResponseDTO assignTechnician(Long ticketId, TicketAssignDTO dto, Long adminId) {
        Ticket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new TicketNotFoundException(ticketId));

        User technician = userRepository.findById(dto.getTechnicianId())
                .orElseThrow(() -> new ResourceNotFoundException("Technician not found with id: " + dto.getTechnicianId()));

        if (technician.getRole() != UserRole.TECHNICIAN) {
            throw new BadRequestException("Selected user is not a technician");
        }

        if (Boolean.FALSE.equals(technician.getEnabled())) {
            throw new BadRequestException("Selected technician account is disabled");
        }

        ticket.setAssignedTo(technician);
        
        // If ticket is OPEN, update to IN_PROGRESS
        if (ticket.getStatus() == TicketStatus.OPEN) {
            ticket.setStatus(TicketStatus.IN_PROGRESS);
        }

        Ticket updated = ticketRepository.save(ticket);
        runAfterCommit(() -> {
            try {
                notificationService.notifyOnTicketAssigned(updated, technician);
            } catch (Exception e) {
                log.warn("Failed to send ticket assignment notification: {}", e.getMessage());
            }
        });

        return mapToDTO(updated);
    }

    @Override
    @Transactional
    public void deleteTicket(Long ticketId, Long userId, String role) {
        Ticket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new TicketNotFoundException(ticketId));

        boolean isAdmin = "ADMIN".equals(role);

        // Users can only delete their own OPEN tickets
        if (!isAdmin) {
            if (!ticket.getReportedBy().getId().equals(userId)) {
                throw new ForbiddenException("You can only delete your own tickets");
            }
            if (ticket.getStatus() != TicketStatus.OPEN) {
                throw new ForbiddenException("You can only delete tickets that are still OPEN");
            }
        }

        // Delete all attachment files from disk before deleting ticket
        List<TicketAttachment> attachments = attachmentRepository.findByTicketId(ticketId);
        for (TicketAttachment attachment : attachments) {
            deleteAttachmentFile(attachment.getStoredFileName());
        }

        runAfterCommit(() -> {
            try {
                notificationService.notifyOnTicketDeleted(ticket, isAdmin);
            } catch (Exception e) {
                log.warn("Failed to send ticket deletion notification: {}", e.getMessage());
            }
        });
        ticketRepository.delete(ticket);
    }

    private void runAfterCommit(Runnable task) {
        if (!TransactionSynchronizationManager.isSynchronizationActive()) {
            task.run();
            return;
        }

        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override
            public void afterCommit() {
                task.run();
            }
        });
    }

    /**
     * Deletes an attachment file from the filesystem.
     * This is a placeholder - actual implementation would use FileStorageService.
     */
    private void deleteAttachmentFile(String storedFileName) {
        // TODO: Implement actual file deletion using FileStorageService
        // This should be called from AttachmentServiceImpl
    }

    /**
     * Maps a Ticket entity to its DTO representation.
     */
    private TicketResponseDTO mapToDTO(Ticket ticket) {
        List<AttachmentResponseDTO> attachmentDTOs = ticket.getAttachments().stream()
                .map(this::mapAttachmentToDTO)
                .toList();

        return TicketResponseDTO.builder()
                .id(ticket.getId())
                .title(ticket.getTitle())
                .category(ticket.getCategory().name())
                .description(ticket.getDescription())
                .priority(ticket.getPriority().name())
                .status(ticket.getStatus().name())
                .location(ticket.getLocation())
                .resourceId(ticket.getResource() != null ? ticket.getResource().getId() : null)
                .resourceName(ticket.getResource() != null ? ticket.getResource().getName() : null)
                .reportedById(ticket.getReportedBy().getId())
                .reportedByName(ticket.getReportedBy().getName())
                .assignedToId(ticket.getAssignedTo() != null ? ticket.getAssignedTo().getId() : null)
                .assignedToName(ticket.getAssignedTo() != null ? ticket.getAssignedTo().getName() : null)
                .preferredContactEmail(ticket.getPreferredContactEmail())
                .preferredContactPhone(ticket.getPreferredContactPhone())
                .rejectionReason(ticket.getRejectionReason())
                .resolutionNotes(ticket.getResolutionNotes())
                .attachments(attachmentDTOs)
                .createdAt(ticket.getCreatedAt())
                .updatedAt(ticket.getUpdatedAt())
                .build();
    }

    /**
     * Maps a TicketAttachment entity to its DTO.
     */
    private AttachmentResponseDTO mapAttachmentToDTO(TicketAttachment attachment) {
        return AttachmentResponseDTO.builder()
                .id(attachment.getId())
                .fileName(attachment.getFileName())
                .fileType(attachment.getFileType())
                .fileSize(attachment.getFileSize())
                .downloadUrl("/api/tickets/attachments/" + attachment.getStoredFileName())
                .uploadedByName(attachment.getUploadedBy() != null ? attachment.getUploadedBy().getName() : null)
                .uploadedAt(attachment.getUploadedAt())
                .build();
    }

    @Override
    @Transactional
    public TicketResponseDTO updateTicketDetails(Long ticketId, TicketUpdateDTO dto, Long userId, String role) {
        Ticket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new TicketNotFoundException(ticketId));

        // Access control: only ticket reporter or admin can update
        if (!("ADMIN".equals(role) || ticket.getReportedBy().getId().equals(userId))) {
            throw new ForbiddenException("You can only update your own tickets");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));

        Resource resource = null;
        if (dto.getResourceId() != null) {
            resource = resourceRepository.findById(dto.getResourceId())
                    .orElseThrow(() -> new ResourceNotFoundException("Resource not found with id: " + dto.getResourceId()));
        }

        // Record changes in audit log
        recordFieldChange(ticket, "title", ticket.getTitle(), dto.getTitle(), user);
        recordFieldChange(ticket, "description", ticket.getDescription(), dto.getDescription(), user);
        recordFieldChange(ticket, "category", ticket.getCategory().name(), dto.getCategory(), user);
        recordFieldChange(ticket, "priority", ticket.getPriority().name(), dto.getPriority(), user);
        recordFieldChange(ticket, "location", ticket.getLocation(), dto.getLocation(), user);
        recordFieldChange(ticket, "preferredContactEmail", ticket.getPreferredContactEmail(), dto.getPreferredContactEmail(), user);
        recordFieldChange(ticket, "preferredContactPhone", ticket.getPreferredContactPhone(), dto.getPreferredContactPhone(), user);
        
        if (dto.getResourceId() != null) {
            Long oldResourceId = ticket.getResource() != null ? ticket.getResource().getId() : null;
            recordFieldChange(ticket, "resource", oldResourceId != null ? oldResourceId.toString() : null, 
                    dto.getResourceId().toString(), user);
        }

        // Update ticket fields
        ticket.setTitle(dto.getTitle());
        ticket.setDescription(dto.getDescription());
        ticket.setCategory(TicketCategory.valueOf(dto.getCategory().toUpperCase()));
        ticket.setPriority(TicketPriority.valueOf(dto.getPriority().toUpperCase()));
        ticket.setLocation(dto.getLocation());
        ticket.setPreferredContactEmail(dto.getPreferredContactEmail());
        ticket.setPreferredContactPhone(dto.getPreferredContactPhone());
        ticket.setResource(resource);

        Ticket updated = ticketRepository.save(ticket);
        return mapToDTO(updated);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<TicketAuditLogDTO> getTicketAuditLog(Long ticketId, int page, int size) {
        // Verify ticket exists
        ticketRepository.findById(ticketId)
                .orElseThrow(() -> new TicketNotFoundException(ticketId));

        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "changedAt"));
        Page<TicketAuditLog> auditLogs = auditLogRepository.findByTicketIdOrderByChangedAtDesc(ticketId, pageable);

        return auditLogs.map(this::mapAuditLogToDTO);
    }

    /**
     * Records a field change in the audit log if the values differ.
     */
    private void recordFieldChange(Ticket ticket, String fieldName, String oldValue, String newValue, User changedBy) {
        // Only log if values actually changed
        if ((oldValue == null && newValue == null) || (oldValue != null && oldValue.equals(newValue))) {
            return;
        }

        String changeSummary = String.format("Changed %s from '%s' to '%s'", fieldName, oldValue != null ? oldValue : "empty", newValue != null ? newValue : "empty");

        TicketAuditLog auditLog = TicketAuditLog.builder()
                .ticket(ticket)
                .changedBy(changedBy)
                .fieldName(fieldName)
                .oldValue(oldValue)
                .newValue(newValue)
                .changeSummary(changeSummary)
                .build();

        auditLogRepository.save(auditLog);
    }

    /**
     * Maps a TicketAuditLog entity to its DTO representation.
     */
    private TicketAuditLogDTO mapAuditLogToDTO(TicketAuditLog auditLog) {
        return TicketAuditLogDTO.builder()
                .id(auditLog.getId())
                .ticketId(auditLog.getTicket().getId())
                .changedById(auditLog.getChangedBy().getId())
                .changedByName(auditLog.getChangedBy().getName())
                .changedAt(auditLog.getChangedAt())
                .fieldName(auditLog.getFieldName())
                .oldValue(auditLog.getOldValue())
                .newValue(auditLog.getNewValue())
                .changeSummary(auditLog.getChangeSummary())
                .build();
    }
}
