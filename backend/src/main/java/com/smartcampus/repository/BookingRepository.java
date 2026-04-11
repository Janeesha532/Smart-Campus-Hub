package com.smartcampus.repository;

import com.smartcampus.entity.Booking;
import com.smartcampus.entity.BookingStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.time.LocalTime;

/**
 * Repository for Booking entity.
 * Provides CRUD operations, conflict detection, and dynamic filtering capabilities.
 */
@Repository
public interface BookingRepository extends JpaRepository<Booking, Long>, JpaSpecificationExecutor<Booking> {

    /**
     * Checks if a booking conflict exists for the given resource and time slot.
     * 
     * Two bookings conflict if:
     * - They are on the same date
     * - They are for the same resource
     * - Their time ranges overlap (A.start < B.end AND A.end > B.start)
     * - Neither is CANCELLED or REJECTED (status is PENDING or APPROVED)
     * 
     * The overlap formula: startTime < endTime (other) AND endTime > startTime (other)
     * ensures that bookings that touch at the edges (e.g., one ends at 10:00, 
     * another starts at 10:00) are NOT considered conflicts.
     *
     * @param resourceId the resource being booked
     * @param date the date of the booking
     * @param startTime the start time of the proposed booking
     * @param endTime the end time of the proposed booking
     * @return true if a conflict exists, false otherwise
     */
    @Query("SELECT COUNT(b) > 0 FROM Booking b WHERE b.resource.id = :resourceId " +
           "AND b.date = :date AND b.status IN ('PENDING', 'APPROVED') " +
           "AND b.startTime < :endTime AND b.endTime > :startTime")
    boolean existsConflict(@Param("resourceId") Long resourceId,
                            @Param("date") LocalDate date,
                            @Param("startTime") LocalTime startTime,
                            @Param("endTime") LocalTime endTime);

    /**
     * Finds all bookings for a specific user.
     * Results are ordered by createdAt descending (newest first).
     */
    Page<Booking> findByUserIdOrderByCreatedAtDesc(Long userId, Pageable pageable);

    /**
     * Finds all bookings for a specific resource.
     * Results are ordered by createdAt descending.
     */
    Page<Booking> findByResourceIdOrderByCreatedAtDesc(Long resourceId, Pageable pageable);

    /**
     * Finds all bookings with a specific status.
     * Results are ordered by createdAt descending.
     */
    Page<Booking> findByStatusOrderByCreatedAtDesc(BookingStatus status, Pageable pageable);

    /**
     * Counts the number of bookings for a specific resource with ACTIVE status.
     * Used for resource deletion checks.
     */
    long countByResourceIdAndStatusIn(Long resourceId, BookingStatus[] statuses);

    /** Total bookings referencing this resource (any status). Used to decide hard vs soft delete. */
    @Query("SELECT COUNT(b) FROM Booking b WHERE b.resource.id = :resourceId")
    long countBookingsForResource(@Param("resourceId") Long resourceId);
}
