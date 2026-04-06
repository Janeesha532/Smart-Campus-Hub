package com.smartcampus.repository;

import com.smartcampus.entity.Comment;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

/**
 * Repository for Comment entity.
 */
@Repository
public interface CommentRepository extends JpaRepository<Comment, Long> {

    /**
     * Finds paginated comments for a specific ticket.
     * Results are ordered by createdAt ascending (oldest first).
     */
    Page<Comment> findByTicketIdOrderByCreatedAtAsc(Long ticketId, Pageable pageable);

    /**
     * Finds a comment by ID and author ID.
     * Used for edit/delete permission checks.
     */
    Optional<Comment> findByIdAndAuthorId(Long id, Long authorId);
}
