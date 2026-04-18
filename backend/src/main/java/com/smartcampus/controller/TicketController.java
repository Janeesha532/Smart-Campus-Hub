package com.smartcampus.controller;

import com.smartcampus.dto.CommentRequestDTO;
import com.smartcampus.dto.CommentResponseDTO;
import com.smartcampus.dto.TicketAssignDTO;
import com.smartcampus.dto.TicketAuditLogDTO;
import com.smartcampus.dto.TicketRequestDTO;
import com.smartcampus.dto.TicketResponseDTO;
import com.smartcampus.dto.TicketStatusUpdateDTO;
import com.smartcampus.dto.TicketUpdateDTO;
import com.smartcampus.dto.AttachmentResponseDTO;
import com.smartcampus.service.AttachmentService;
import com.smartcampus.service.CommentService;
import com.smartcampus.service.TicketService;
import jakarta.validation.Valid;
import org.springframework.core.io.Resource;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

/**
 * REST Controller for managing ticket operations.
 * Provides endpoints for tickets, attachments, and comments.
 */
@RestController
@RequestMapping("/api")
public class TicketController {

    private final TicketService ticketService;
    private final AttachmentService attachmentService;
    private final CommentService commentService;

    public TicketController(TicketService ticketService,
                            AttachmentService attachmentService,
                            CommentService commentService) {
        this.ticketService = ticketService;
        this.attachmentService = attachmentService;
        this.commentService = commentService;
    }

    /**
     * Helper method to extract the authenticated user ID from SecurityContext.
     */
    private Long getCurrentUserId() {
        Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        if (principal instanceof com.smartcampus.security.CustomUserDetails) {
            return ((com.smartcampus.security.CustomUserDetails) principal).getId();
        }
        throw new IllegalStateException("Unable to extract user ID from security context");
    }

    /**
     * Helper method to extract the authenticated user's role.
     */
    private String getCurrentUserRole() {
        return SecurityContextHolder.getContext().getAuthentication().getAuthorities()
                .stream()
                .map(grantedAuthority -> grantedAuthority.getAuthority())
                .filter(auth -> auth.startsWith("ROLE_"))
                .findFirst()
                .map(auth -> auth.replace("ROLE_", ""))
                .orElse("USER");
    }

    // ==================== TICKET ENDPOINTS ====================

    /**
     * Creates a new ticket.
     */
    @PostMapping("/tickets")
    @PreAuthorize("hasRole('USER') or hasRole('ADMIN')")
    public ResponseEntity<TicketResponseDTO> createTicket(@Valid @RequestBody TicketRequestDTO dto) {
        Long userId = getCurrentUserId();
        TicketResponseDTO created = ticketService.createTicket(dto, userId);
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    /**
     * Retrieves paginated tickets for the current user.
     */
    @GetMapping("/tickets/my")
    @PreAuthorize("hasRole('USER') or hasRole('ADMIN')")
    public ResponseEntity<Page<TicketResponseDTO>> getMyTickets(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Long userId = getCurrentUserId();
        Page<TicketResponseDTO> tickets = ticketService.getMyTickets(userId, page, size);
        return ResponseEntity.ok(tickets);
    }

    /**
     * Retrieves tickets assigned to the current technician.
     */
    @GetMapping("/tickets/assigned")
    @PreAuthorize("hasRole('TECHNICIAN') or hasRole('ADMIN')")
    public ResponseEntity<Page<TicketResponseDTO>> getAssignedTickets(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Long userId = getCurrentUserId();
        Page<TicketResponseDTO> tickets = ticketService.getAssignedTickets(userId, page, size);
        return ResponseEntity.ok(tickets);
    }

    /**
     * Retrieves a single ticket by ID.
     */
    @GetMapping("/tickets/{id}")
    @PreAuthorize("hasRole('USER') or hasRole('TECHNICIAN') or hasRole('ADMIN')")
    public ResponseEntity<TicketResponseDTO> getTicketById(@PathVariable Long id) {
        Long userId = getCurrentUserId();
        String role = getCurrentUserRole();
        TicketResponseDTO ticket = ticketService.getTicketById(id, userId, role);
        return ResponseEntity.ok(ticket);
    }

    /**
     * Updates a ticket's status.
     */
    @PatchMapping("/tickets/{id}/status")
    @PreAuthorize("hasRole('TECHNICIAN') or hasRole('ADMIN')")
    public ResponseEntity<TicketResponseDTO> updateTicketStatus(
            @PathVariable Long id,
            @Valid @RequestBody TicketStatusUpdateDTO dto) {
        Long userId = getCurrentUserId();
        String role = getCurrentUserRole();
        TicketResponseDTO updated = ticketService.updateTicketStatus(id, dto, userId, role);
        return ResponseEntity.ok(updated);
    }

    /**
     * Assigns a technician to a ticket.
     */
    @PatchMapping("/tickets/{id}/assign")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<TicketResponseDTO> assignTechnician(
            @PathVariable Long id,
            @Valid @RequestBody TicketAssignDTO dto) {
        Long adminId = getCurrentUserId();
        TicketResponseDTO updated = ticketService.assignTechnician(id, dto, adminId);
        return ResponseEntity.ok(updated);
    }

    /**
     * Deletes a ticket.
     */
    @DeleteMapping("/tickets/{id}")
    @PreAuthorize("hasRole('USER') or hasRole('ADMIN')")
    public ResponseEntity<Void> deleteTicket(@PathVariable Long id) {
        Long userId = getCurrentUserId();
        String role = getCurrentUserRole();
        ticketService.deleteTicket(id, userId, role);
        return ResponseEntity.noContent().build();
    }

    /**
     * Updates ticket details (title, description, category, priority, location, contact info).
     * Only the ticket reporter or admin can update a ticket.
     */
    @PutMapping("/tickets/{id}")
    @PreAuthorize("hasRole('USER') or hasRole('ADMIN')")
    public ResponseEntity<TicketResponseDTO> updateTicketDetails(
            @PathVariable Long id,
            @Valid @RequestBody TicketUpdateDTO dto) {
        Long userId = getCurrentUserId();
        String role = getCurrentUserRole();
        TicketResponseDTO updated = ticketService.updateTicketDetails(id, dto, userId, role);
        return ResponseEntity.ok(updated);
    }

    /**
     * Retrieves the audit log/change history for a ticket.
     * Shows all changes made to the ticket details.
     */
    @GetMapping("/tickets/{id}/audit-log")
    @PreAuthorize("hasRole('USER') or hasRole('TECHNICIAN') or hasRole('ADMIN')")
    public ResponseEntity<Page<TicketAuditLogDTO>> getTicketAuditLog(
            @PathVariable Long id,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Page<TicketAuditLogDTO> auditLog = ticketService.getTicketAuditLog(id, page, size);
        return ResponseEntity.ok(auditLog);
    }

    // ==================== ATTACHMENT ENDPOINTS ====================

    /**
     * Uploads an attachment to a ticket.
     */
    @PostMapping(value = "/tickets/{id}/attachments", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('USER') or hasRole('ADMIN')")
    public ResponseEntity<AttachmentResponseDTO> uploadAttachment(
            @PathVariable Long id,
            @RequestParam("file") MultipartFile file) {
        Long userId = getCurrentUserId();
        AttachmentResponseDTO uploaded = attachmentService.uploadAttachment(id, file, userId);
        return new ResponseEntity<>(uploaded, HttpStatus.CREATED);
    }

    /**
     * Downloads an attachment by its stored filename.
     */
    @GetMapping("/tickets/attachments/{storedFileName}")
    @PreAuthorize("hasRole('USER') or hasRole('TECHNICIAN') or hasRole('ADMIN')")
    public ResponseEntity<Resource> downloadAttachment(@PathVariable String storedFileName) {
        Resource resource = attachmentService.downloadAttachment(storedFileName);
        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + storedFileName + "\"")
                .body(resource);
    }

    /**
     * Deletes an attachment.
     */
    @DeleteMapping("/tickets/attachments/{attachmentId}")
    @PreAuthorize("hasRole('USER') or hasRole('ADMIN')")
    public ResponseEntity<Void> deleteAttachment(@PathVariable Long attachmentId) {
        Long userId = getCurrentUserId();
        String role = getCurrentUserRole();
        attachmentService.deleteAttachment(attachmentId, userId, role);
        return ResponseEntity.noContent().build();
    }

    // ==================== COMMENT ENDPOINTS ====================

    /**
     * Adds a comment to a ticket.
     */
    @PostMapping("/tickets/{id}/comments")
    @PreAuthorize("hasRole('USER') or hasRole('TECHNICIAN') or hasRole('ADMIN')")
    public ResponseEntity<CommentResponseDTO> addComment(
            @PathVariable Long id,
            @Valid @RequestBody CommentRequestDTO dto) {
        Long userId = getCurrentUserId();
        CommentResponseDTO created = commentService.addComment(id, dto, userId);
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    /**
     * Retrieves paginated comments for a ticket.
     */
    @GetMapping("/tickets/{id}/comments")
    @PreAuthorize("hasRole('USER') or hasRole('TECHNICIAN') or hasRole('ADMIN')")
    public ResponseEntity<Page<CommentResponseDTO>> getCommentsByTicket(
            @PathVariable Long id,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Page<CommentResponseDTO> comments = commentService.getCommentsByTicket(id, page, size);
        return ResponseEntity.ok(comments);
    }

    /**
     * Edits a comment.
     */
    @PutMapping("/comments/{id}")
    @PreAuthorize("hasRole('USER') or hasRole('TECHNICIAN') or hasRole('ADMIN')")
    public ResponseEntity<CommentResponseDTO> editComment(
            @PathVariable Long id,
            @Valid @RequestBody CommentRequestDTO dto) {
        Long userId = getCurrentUserId();
        CommentResponseDTO updated = commentService.editComment(id, dto, userId);
        return ResponseEntity.ok(updated);
    }

    /**
     * Deletes a comment.
     */
    @DeleteMapping("/comments/{id}")
    @PreAuthorize("hasRole('USER') or hasRole('TECHNICIAN') or hasRole('ADMIN')")
    public ResponseEntity<Void> deleteComment(@PathVariable Long id) {
        Long userId = getCurrentUserId();
        String role = getCurrentUserRole();
        commentService.deleteComment(id, userId, role);
        return ResponseEntity.noContent().build();
    }

    // ==================== ADMIN ENDPOINTS ====================

    /**
     * Admin endpoint to view all tickets with filtering.
     */
    @GetMapping("/admin/tickets")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Page<TicketResponseDTO>> getAllTickets(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String priority,
            @RequestParam(required = false) String location,
            @RequestParam(required = false) Long userId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Page<TicketResponseDTO> tickets = ticketService.getAllTickets(
                status, category, priority, location, userId, page, size);
        return ResponseEntity.ok(tickets);
    }
}
