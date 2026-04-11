package com.smartcampus.service.impl;

import com.smartcampus.dto.AttachmentResponseDTO;
import com.smartcampus.dto.CommentResponseDTO;
import com.smartcampus.dto.TicketAssignDTO;
import com.smartcampus.dto.TicketRequestDTO;
import com.smartcampus.dto.TicketResponseDTO;
import com.smartcampus.dto.TicketStatusUpdateDTO;
import com.smartcampus.entity.Comment;
import com.smartcampus.entity.Resource;
import com.smartcampus.entity.Ticket;
import com.smartcampus.entity.TicketAttachment;
import com.smartcampus.entity.TicketCategory;
import com.smartcampus.entity.TicketPriority;
import com.smartcampus.entity.TicketStatus;
import com.smartcampus.entity.User;
import com.smartcampus.exception.ForbiddenException;
import com.smartcampus.exception.InvalidStatusTransitionException;
import com.smartcampus.exception.ResourceNotFoundException;
import com.smartcampus.exception.TicketNotFoundException;
import com.smartcampus.repository.CommentRepository;
import com.smartcampus.repository.ResourceRepository;
import com.smartcampus.repository.TicketAttachmentRepository;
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
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;

/**
 * Implementation of TicketService.
 * Handles ticket lifecycle with strict status transition validation and access control.
 */
@Service
@Transactional
public class TicketServiceImpl implements TicketService {

    private final TicketRepository ticketRepository;
    private final UserRepository userRepository;
    private final ResourceRepository resourceRepository;
    private final TicketAttachmentRepository attachmentRepository;
    private final CommentRepository commentRepository;
    private final NotificationService notificationService;

    // Valid status transitions based on role
    private static final Set<TicketStatus> ADMIN_TRANSITIONS = Set.of(
            TicketStatus.OPEN, TicketStatus.IN_PROGRESS, TicketStatus.RESOLVED,
            TicketStatus.CLOSED, TicketStatus.REJECTED);
    
    private static final Set<TicketStatus> TECHNICIAN_TRANSITIONS = Set.of(
            TicketStatus.IN_PROGRESS, TicketStatus.RESOLVED, TicketStatus.REJECTED);

    public TicketServiceImpl(TicketRepository ticketRepository,
                              UserRepository userRepository,
                              ResourceRepository resourceRepository,
                              TicketAttachmentRepository attachmentRepository,
                              CommentRepository commentRepository,
                              NotificationService notificationService) {
        this.ticketRepository = ticketRepository;
        this.userRepository = userRepository;
        this.resourceRepository = resourceRepository;
        this.attachmentRepository = attachmentRepository;
        this.commentRepository = commentRepository;
        this.notificationService = notificationService;
    }

    @Override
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
        notificationService.notifyOnTicketCreated(saved);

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
    public TicketResponseDTO updateTicketStatus(Long ticketId, TicketStatusUpdateDTO dto,
                                                 Long userId, String role) {
        Ticket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new TicketNotFoundException(ticketId));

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

        if (currentStatus == newStatus) {
            return mapToDTO(ticket);
        }

        ticket.setStatus(newStatus);
        Ticket updated = ticketRepository.save(ticket);

        String detail = null;
        if (newStatus == TicketStatus.REJECTED && dto.getReason() != null && !dto.getReason().isBlank()) {
            detail = "Reason: " + dto.getReason();
        } else if ((newStatus == TicketStatus.RESOLVED || newStatus == TicketStatus.CLOSED)
                && dto.getResolutionNotes() != null && !dto.getResolutionNotes().isBlank()) {
            detail = "Notes: " + dto.getResolutionNotes();
        }
        notificationService.notifyOnTicketStatusChanged(updated, detail);

        return mapToDTO(updated);
    }

    /**
     * Validates if a status transition is allowed based on current status and user role.
     * 
     * Valid transitions:
     * - OPEN → IN_PROGRESS (ADMIN or TECHNICIAN)
     * - OPEN → REJECTED (ADMIN only)
     * - IN_PROGRESS → RESOLVED (ADMIN or TECHNICIAN)
     * - IN_PROGRESS → REJECTED (ADMIN only)
     * - RESOLVED → CLOSED (ADMIN only)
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
                if (target == TicketStatus.RESOLVED) {
                    valid = isAdmin || isTechnician;
                } else if (target == TicketStatus.REJECTED) {
                    valid = isAdmin;
                }
                break;
            case RESOLVED:
                if (target == TicketStatus.CLOSED) {
                    valid = isAdmin;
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
    public TicketResponseDTO assignTechnician(Long ticketId, TicketAssignDTO dto, Long adminId) {
        Ticket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new TicketNotFoundException(ticketId));

        User technician = userRepository.findById(dto.getTechnicianId())
                .orElseThrow(() -> new ResourceNotFoundException("Technician not found with id: " + dto.getTechnicianId()));

        // TODO: Verify technician has TECHNICIAN role
        // This would require access to a UserRole/Role entity

        ticket.setAssignedTo(technician);
        
        // If ticket is OPEN, update to IN_PROGRESS
        if (ticket.getStatus() == TicketStatus.OPEN) {
            ticket.setStatus(TicketStatus.IN_PROGRESS);
        }

        Ticket updated = ticketRepository.save(ticket);
        notificationService.notifyOnTicketAssigned(updated, technician);

        return mapToDTO(updated);
    }

    @Override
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

        notificationService.notifyOnTicketDeleted(ticket, isAdmin);
        ticketRepository.delete(ticket);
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
}
