package com.smartcampus.specification;

import com.smartcampus.entity.Ticket;
import com.smartcampus.entity.TicketCategory;
import com.smartcampus.entity.TicketPriority;
import com.smartcampus.entity.TicketStatus;
import org.springframework.data.jpa.domain.Specification;

import java.time.LocalDateTime;

/**
 * Specifications for dynamic Ticket filtering.
 * Each method returns a Specification that can be combined with others.
 */
public class TicketSpecification {

    /**
     * Filters tickets by status.
     * Returns null if status is null or blank (no filtering applied).
     */
    public static Specification<Ticket> hasStatus(String status) {
        return (root, query, criteriaBuilder) -> {
            if (status == null || status.isBlank()) {
                return null;
            }
            try {
                TicketStatus ticketStatus = TicketStatus.valueOf(status.toUpperCase());
                return criteriaBuilder.equal(root.get("status"), ticketStatus);
            } catch (IllegalArgumentException e) {
                return null;
            }
        };
    }

    /**
     * Filters tickets by category.
     * Returns null if category is null or blank.
     */
    public static Specification<Ticket> hasCategory(String category) {
        return (root, query, criteriaBuilder) -> {
            if (category == null || category.isBlank()) {
                return null;
            }
            try {
                TicketCategory ticketCategory = TicketCategory.valueOf(category.toUpperCase());
                return criteriaBuilder.equal(root.get("category"), ticketCategory);
            } catch (IllegalArgumentException e) {
                return null;
            }
        };
    }

    /**
     * Filters tickets by priority.
     * Returns null if priority is null or blank.
     */
    public static Specification<Ticket> hasPriority(String priority) {
        return (root, query, criteriaBuilder) -> {
            if (priority == null || priority.isBlank()) {
                return null;
            }
            try {
                TicketPriority ticketPriority = TicketPriority.valueOf(priority.toUpperCase());
                return criteriaBuilder.equal(root.get("priority"), ticketPriority);
            } catch (IllegalArgumentException e) {
                return null;
            }
        };
    }

    /**
     * Filters tickets reported by a specific user.
     * Returns null if userId is null.
     */
    public static Specification<Ticket> reportedBy(Long userId) {
        return (root, query, criteriaBuilder) -> {
            if (userId == null) {
                return null;
            }
            return criteriaBuilder.equal(root.get("reportedBy").get("id"), userId);
        };
    }

    /**
     * Filters tickets assigned to a specific user.
     * Returns null if userId is null.
     */
    public static Specification<Ticket> assignedTo(Long userId) {
        return (root, query, criteriaBuilder) -> {
            if (userId == null) {
                return null;
            }
            return criteriaBuilder.equal(root.get("assignedTo").get("id"), userId);
        };
    }

    /**
     * Filters tickets by location (case-insensitive partial match).
     * Returns null if location is null or blank.
     */
    public static Specification<Ticket> locationContains(String location) {
        return (root, query, criteriaBuilder) -> {
            if (location == null || location.isBlank()) {
                return null;
            }
            return criteriaBuilder.like(
                criteriaBuilder.lower(root.get("location")),
                "%" + location.toLowerCase() + "%"
            );
        };
    }

    /**
     * Filters tickets created after a specific date.
     * Returns null if date is null.
     */
    public static Specification<Ticket> createdAfter(LocalDateTime date) {
        return (root, query, criteriaBuilder) -> {
            if (date == null) {
                return null;
            }
            return criteriaBuilder.greaterThanOrEqualTo(root.get("createdAt"), date);
        };
    }

    /**
     * Filters tickets created before a specific date.
     * Returns null if date is null.
     */
    public static Specification<Ticket> createdBefore(LocalDateTime date) {
        return (root, query, criteriaBuilder) -> {
            if (date == null) {
                return null;
            }
            return criteriaBuilder.lessThanOrEqualTo(root.get("createdAt"), date);
        };
    }
}
