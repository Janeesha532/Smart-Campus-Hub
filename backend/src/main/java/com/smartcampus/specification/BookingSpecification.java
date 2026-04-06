package com.smartcampus.specification;

import com.smartcampus.entity.Booking;
import com.smartcampus.entity.BookingStatus;
import org.springframework.data.jpa.domain.Specification;

import java.time.LocalDate;

/**
 * Specifications for dynamic Booking filtering.
 * Each method returns a Specification that can be combined with others.
 */
public class BookingSpecification {

    /**
     * Filters bookings by status.
     * Returns null if status is null or blank (no filtering applied).
     */
    public static Specification<Booking> hasStatus(String status) {
        return (root, query, criteriaBuilder) -> {
            if (status == null || status.isBlank()) {
                return null;
            }
            try {
                BookingStatus bookingStatus = BookingStatus.valueOf(status.toUpperCase());
                return criteriaBuilder.equal(root.get("status"), bookingStatus);
            } catch (IllegalArgumentException e) {
                return null;
            }
        };
    }

    /**
     * Filters bookings by resource ID.
     * Returns null if resourceId is null.
     */
    public static Specification<Booking> hasResourceId(Long resourceId) {
        return (root, query, criteriaBuilder) -> {
            if (resourceId == null) {
                return null;
            }
            return criteriaBuilder.equal(root.get("resource").get("id"), resourceId);
        };
    }

    /**
     * Filters bookings by user ID.
     * Returns null if userId is null.
     */
    public static Specification<Booking> hasUserId(Long userId) {
        return (root, query, criteriaBuilder) -> {
            if (userId == null) {
                return null;
            }
            return criteriaBuilder.equal(root.get("user").get("id"), userId);
        };
    }

    /**
     * Filters bookings on a specific date.
     * Returns null if date is null or blank.
     */
    public static Specification<Booking> onDate(String date) {
        return (root, query, criteriaBuilder) -> {
            if (date == null || date.isBlank()) {
                return null;
            }
            try {
                LocalDate localDate = LocalDate.parse(date);
                return criteriaBuilder.equal(root.get("date"), localDate);
            } catch (Exception e) {
                return null;
            }
        };
    }

    /**
     * Filters bookings between two dates (inclusive).
     * Returns null if both from and to are null/blank.
     */
    public static Specification<Booking> betweenDates(String from, String to) {
        return (root, query, criteriaBuilder) -> {
            if ((from == null || from.isBlank()) && (to == null || to.isBlank())) {
                return null;
            }

            LocalDate fromDate = null;
            LocalDate toDate = null;

            try {
                if (from != null && !from.isBlank()) {
                    fromDate = LocalDate.parse(from);
                }
                if (to != null && !to.isBlank()) {
                    toDate = LocalDate.parse(to);
                }
            } catch (Exception e) {
                return null;
            }

            if (fromDate != null && toDate != null) {
                return criteriaBuilder.between(root.get("date"), fromDate, toDate);
            } else if (fromDate != null) {
                return criteriaBuilder.greaterThanOrEqualTo(root.get("date"), fromDate);
            } else {
                return criteriaBuilder.lessThanOrEqualTo(root.get("date"), toDate);
            }
        };
    }
}
