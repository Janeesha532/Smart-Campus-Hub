package com.smartcampus.repository;

import com.smartcampus.entity.TicketAuditLog;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * Repository for TicketAuditLog entity.
 * Provides database access for audit trail records.
 */
@Repository
public interface TicketAuditLogRepository extends JpaRepository<TicketAuditLog, Long> {

    /**
     * Find all audit logs for a specific ticket, ordered by change date (newest first).
     */
    List<TicketAuditLog> findByTicketIdOrderByChangedAtDesc(Long ticketId);

    /**
     * Find paginated audit logs for a specific ticket.
     */
    Page<TicketAuditLog> findByTicketIdOrderByChangedAtDesc(Long ticketId, Pageable pageable);
}
