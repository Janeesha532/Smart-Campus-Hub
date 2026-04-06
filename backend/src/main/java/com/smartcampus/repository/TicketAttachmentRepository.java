package com.smartcampus.repository;

import com.smartcampus.entity.TicketAttachment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * Repository for TicketAttachment entity.
 */
@Repository
public interface TicketAttachmentRepository extends JpaRepository<TicketAttachment, Long> {

    /**
     * Finds all attachments for a specific ticket.
     */
    List<TicketAttachment> findByTicketId(Long ticketId);

    /**
     * Finds an attachment by its stored filename (UUID-based name).
     */
    Optional<TicketAttachment> findByStoredFileName(String storedFileName);

    /**
     * Counts attachments for a specific ticket.
     */
    long countByTicketId(Long ticketId);
}
