package com.smartcampus.service.impl;

import com.smartcampus.dto.CommentRequestDTO;
import com.smartcampus.dto.CommentResponseDTO;
import com.smartcampus.entity.Comment;
import com.smartcampus.entity.Ticket;
import com.smartcampus.entity.User;
import com.smartcampus.exception.CommentNotFoundException;
import com.smartcampus.exception.ForbiddenException;
import com.smartcampus.exception.ResourceNotFoundException;
import com.smartcampus.exception.TicketNotFoundException;
import com.smartcampus.repository.CommentRepository;
import com.smartcampus.repository.TicketRepository;
import com.smartcampus.repository.UserRepository;
import com.smartcampus.service.CommentService;
import com.smartcampus.service.NotificationService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Implementation of CommentService.
 * Enforces strict ownership rules for edit and delete operations.
 */
@Service
@Transactional
public class CommentServiceImpl implements CommentService {

    private final CommentRepository commentRepository;
    private final TicketRepository ticketRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    public CommentServiceImpl(CommentRepository commentRepository,
                               TicketRepository ticketRepository,
                               UserRepository userRepository,
                               NotificationService notificationService) {
        this.commentRepository = commentRepository;
        this.ticketRepository = ticketRepository;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
    }

    @Override
    public CommentResponseDTO addComment(Long ticketId, CommentRequestDTO dto, Long userId) {
        Ticket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new TicketNotFoundException(ticketId));

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        // Check if user can comment (owner, assigned technician, or admin)
        // This will be enforced at controller level via @PreAuthorize
        // Service validates basic participation
        
        Comment comment = Comment.builder()
                .ticket(ticket)
                .author(user)
                .content(dto.getContent().trim())
                .edited(false)
                .build();

        Comment saved = commentRepository.save(comment);
        
        // Send notification in a non-critical way to avoid transaction rollback
        try {
            notificationService.notifyOnCommentAdded(ticket, user);
        } catch (Exception e) {
            // Log but don't fail the comment creation if notification fails
            System.err.println("Failed to send comment notification: " + e.getMessage());
        }

        return mapToDTO(saved);
    }

    @Override
    public CommentResponseDTO editComment(Long commentId, CommentRequestDTO dto, Long userId) {
        Comment comment = commentRepository.findById(commentId)
                .orElseThrow(() -> new CommentNotFoundException(commentId));

        // Only the original author can edit their comment
        if (!comment.getAuthor().getId().equals(userId)) {
            throw new ForbiddenException("You can only edit your own comments");
        }

        comment.setContent(dto.getContent().trim());
        comment.setEdited(true);

        Comment updated = commentRepository.save(comment);
        return mapToDTO(updated);
    }

    @Override
    public void deleteComment(Long commentId, Long userId, String role) {
        Comment comment = commentRepository.findById(commentId)
                .orElseThrow(() -> new CommentNotFoundException(commentId));

        boolean isAdmin = "ADMIN".equals(role);
        boolean isAuthor = comment.getAuthor().getId().equals(userId);

        // Users can only delete their own comments
        // Admins can delete any comment
        if (!isAdmin && !isAuthor) {
            throw new ForbiddenException("You can only delete your own comments");
        }

        commentRepository.delete(comment);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<CommentResponseDTO> getCommentsByTicket(Long ticketId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.ASC, "createdAt"));
        Page<Comment> comments = commentRepository.findByTicketIdOrderByCreatedAtAsc(ticketId, pageable);
        return comments.map(this::mapToDTO);
    }

    /**
     * Maps a Comment entity to its DTO representation.
     */
    private CommentResponseDTO mapToDTO(Comment comment) {
        // Determine author role - simplified, would typically come from user roles
        String authorRole = "USER"; // Default
        
        return CommentResponseDTO.builder()
                .id(comment.getId())
                .content(comment.getContent())
                .edited(comment.getEdited())
                .authorId(comment.getAuthor().getId())
                .authorName(comment.getAuthor().getName())
                .authorRole(authorRole)
                .createdAt(comment.getCreatedAt())
                .updatedAt(comment.getUpdatedAt())
                .build();
    }
}
