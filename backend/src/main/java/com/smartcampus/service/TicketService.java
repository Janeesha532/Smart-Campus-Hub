package com.smartcampus.service;

import com.smartcampus.dto.TicketAssignDTO;
import com.smartcampus.dto.TicketAuditLogDTO;
import com.smartcampus.dto.TicketRequestDTO;
import com.smartcampus.dto.TicketResponseDTO;
import com.smartcampus.dto.TicketStatusUpdateDTO;
import com.smartcampus.dto.TicketUpdateDTO;
import org.springframework.data.domain.Page;

/**
 * Service interface for managing ticket operations.
 * Provides CRUD operations, status workflow, and assignment capabilities.
 */
public interface TicketService {

    /**
     * Creates a new ticket with OPEN status.
     * Validates resource exists if provided.
     *
     * @param dto the ticket request data
     * @param userId the ID of the user creating the ticket
     * @return the created ticket as DTO
     * @throws com.smartcampus.exception.ResourceNotFoundException if resource not found
     */
    TicketResponseDTO createTicket(TicketRequestDTO dto, Long userId);

    /**
     * Retrieves a single ticket by ID with access control.
     * Users can only view their own tickets.
     * Admins and assigned technicians can view any ticket.
     *
     * @param ticketId the ID of the ticket
     * @param userId the ID of the requesting user
     * @param role the role of the requesting user
     * @return the ticket as DTO
     * @throws com.smartcampus.exception.TicketNotFoundException if ticket not found
     * @throws com.smartcampus.exception.ForbiddenException if user cannot access this ticket
     */
    TicketResponseDTO getTicketById(Long ticketId, Long userId, String role);

    /**
     * Retrieves paginated tickets reported by the current user.
     *
     * @param userId the ID of the user
     * @param page the page number (0-based)
     * @param size the page size
     * @return page of ticket DTOs
     */
    Page<TicketResponseDTO> getMyTickets(Long userId, int page, int size);

    /**
     * Retrieves all tickets with filtering (admin use only).
     *
     * @param status filter by status (nullable)
     * @param category filter by category (nullable)
     * @param priority filter by priority (nullable)
     * @param location filter by location (nullable)
     * @param userId filter by reporter ID (nullable)
     * @param page the page number
     * @param size the page size
     * @return page of ticket DTOs
     */
    Page<TicketResponseDTO> getAllTickets(String status, String category, String priority,
                                           String location, Long userId, int page, int size);

    /**
     * Retrieves paginated tickets assigned to a technician.
     *
     * @param technicianId the ID of the technician
     * @param page the page number
     * @param size the page size
     * @return page of ticket DTOs
     */
    Page<TicketResponseDTO> getAssignedTickets(Long technicianId, int page, int size);

    /**
     * Updates a ticket's status with strict transition validation.
     * Valid transitions:
     * - OPEN → IN_PROGRESS (ADMIN/TECHNICIAN)
     * - IN_PROGRESS → WAITING_FOR_END_USER_RESPONSE (ADMIN/TECHNICIAN, reply required)
     * - WAITING_FOR_END_USER_RESPONSE → IN_PROGRESS (ADMIN/TECHNICIAN)
     * - WAITING_FOR_END_USER_RESPONSE → RESOLVED (ADMIN/TECHNICIAN)
     * - IN_PROGRESS → RESOLVED (ADMIN/TECHNICIAN)
     * - RESOLVED → CLOSED (ADMIN/TECHNICIAN)
     * - Any → REJECTED (ADMIN only, reason required)
     *
     * @param ticketId the ID of the ticket
     * @param dto the status update data
     * @param userId the ID of the user updating status
     * @param role the role of the user
     * @return the updated ticket as DTO
     * @throws com.smartcampus.exception.TicketNotFoundException if ticket not found
     * @throws com.smartcampus.exception.InvalidStatusTransitionException if transition is illegal
     * @throws com.smartcampus.exception.ForbiddenException if user lacks permission
     */
    TicketResponseDTO updateTicketStatus(Long ticketId, TicketStatusUpdateDTO dto,
                                         Long userId, String role);

    /**
     * Assigns a technician to a ticket.
     * If ticket is OPEN, also updates status to IN_PROGRESS.
     *
     * @param ticketId the ID of the ticket
     * @param dto the assignment data with technician ID
     * @param adminId the ID of the admin performing the assignment
     * @return the updated ticket as DTO
     * @throws com.smartcampus.exception.TicketNotFoundException if ticket not found
     * @throws com.smartcampus.exception.ResourceNotFoundException if technician not found
     * @throws com.smartcampus.exception.ForbiddenException if technician doesn't have TECHNICIAN role
     */
    TicketResponseDTO assignTechnician(Long ticketId, TicketAssignDTO dto, Long adminId);

    /**
     * Deletes a ticket.
     * Users can only delete their own OPEN tickets.
     * Admins can delete any ticket.
     * All attachments are deleted from disk before removing the ticket.
     *
     * @param ticketId the ID of the ticket to delete
     * @param userId the ID of the user requesting deletion
     * @param role the role of the user
     * @throws com.smartcampus.exception.TicketNotFoundException if ticket not found
     * @throws com.smartcampus.exception.ForbiddenException if user cannot delete this ticket
     */
    void deleteTicket(Long ticketId, Long userId, String role);

    /**
     * Updates ticket details (title, description, category, priority, location, contact info).
     * Only the ticket reporter can update their own ticket details.
     * Admins can also update any ticket.
     * Changes are logged in the audit trail.
     *
     * @param ticketId the ID of the ticket to update
     * @param dto the updated ticket data
     * @param userId the ID of the user making the update
     * @param role the role of the user
     * @return the updated ticket as DTO
     * @throws com.smartcampus.exception.TicketNotFoundException if ticket not found
     * @throws com.smartcampus.exception.ForbiddenException if user cannot update this ticket
     * @throws com.smartcampus.exception.ResourceNotFoundException if resource not found
     */
    TicketResponseDTO updateTicketDetails(Long ticketId, TicketUpdateDTO dto, Long userId, String role);

    /**
     * Retrieves the audit log/change history for a ticket.
     * Shows all changes made to the ticket details.
     *
     * @param ticketId the ID of the ticket
     * @param page the page number (0-based)
     * @param size the page size
     * @return paginated audit log entries
     * @throws com.smartcampus.exception.TicketNotFoundException if ticket not found
     */
    Page<TicketAuditLogDTO> getTicketAuditLog(Long ticketId, int page, int size);
}
