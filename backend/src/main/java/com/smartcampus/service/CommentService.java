package com.smartcampus.service;

import com.smartcampus.dto.CommentRequestDTO;
import com.smartcampus.dto.CommentResponseDTO;
import org.springframework.data.domain.Page;

/**
 * Service interface for managing ticket comments.
 * Enforces ownership rules for edit/delete operations.
 */
public interface CommentService {

    /**
     * Adds a comment to a ticket.
     * Only the ticket owner, assigned technician, or admin can comment.
     *
     * @param ticketId the ID of the ticket
     * @param dto the comment request data
     * @param userId the ID of the comment author
     * @return the created comment as DTO
     * @throws com.smartcampus.exception.TicketNotFoundException if ticket not found
     * @throws com.smartcampus.exception.ForbiddenException if user cannot comment on this ticket
     */
    CommentResponseDTO addComment(Long ticketId, CommentRequestDTO dto, Long userId);

    /**
     * Edits an existing comment.
     * Only the original author can edit their comment.
     * Sets edited flag to true.
     *
     * @param commentId the ID of the comment to edit
     * @param dto the updated comment content
     * @param userId the ID of the user attempting to edit
     * @return the updated comment as DTO
     * @throws com.smartcampus.exception.CommentNotFoundException if comment not found
     * @throws com.smartcampus.exception.ForbiddenException if user is not the author
     */
    CommentResponseDTO editComment(Long commentId, CommentRequestDTO dto, Long userId);

    /**
     * Deletes a comment.
     * Users can only delete their own comments.
     * Admins can delete any comment.
     *
     * @param commentId the ID of the comment to delete
     * @param userId the ID of the user requesting deletion
     * @param role the role of the user
     * @throws com.smartcampus.exception.CommentNotFoundException if comment not found
     * @throws com.smartcampus.exception.ForbiddenException if user cannot delete this comment
     */
    void deleteComment(Long commentId, Long userId, String role);

    /**
     * Retrieves paginated comments for a ticket.
     * Results are ordered by creation date (oldest first).
     *
     * @param ticketId the ID of the ticket
     * @param page the page number
     * @param size the page size
     * @return page of comment DTOs
     */
    Page<CommentResponseDTO> getCommentsByTicket(Long ticketId, int page, int size);
}
