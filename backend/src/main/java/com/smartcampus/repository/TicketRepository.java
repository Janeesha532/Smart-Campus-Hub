package com.smartcampus.repository;

import com.smartcampus.entity.Ticket;
import com.smartcampus.entity.TicketStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

/**
 * Repository for Ticket entity.
 * Provides CRUD operations, custom queries, and dynamic filtering capabilities.
 */
@Repository
public interface TicketRepository extends JpaRepository<Ticket, Long>, JpaSpecificationExecutor<Ticket> {

    /**
     * Finds all tickets reported by a specific user.
     * Results are ordered by createdAt descending (newest first).
     */
    Page<Ticket> findByReportedByIdOrderByCreatedAtDesc(Long userId, Pageable pageable);

    /**
     * Finds all tickets assigned to a specific technician.
     * Results are ordered by createdAt descending.
     */
    Page<Ticket> findByAssignedToIdOrderByCreatedAtDesc(Long userId, Pageable pageable);

    /**
     * Counts tickets by status.
     */
    long countByStatus(TicketStatus status);

    /**
     * Counts tickets referencing a specific resource.
     * Used for resource deletion checks.
     */
    @Query("SELECT COUNT(t) FROM Ticket t WHERE t.resource.id = :resourceId")
    long countByResourceId(@Param("resourceId") Long resourceId);
}
