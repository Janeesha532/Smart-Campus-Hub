package com.smartcampus.specification;

import com.smartcampus.entity.Resource;
import com.smartcampus.entity.ResourceStatus;
import com.smartcampus.entity.ResourceType;
import org.springframework.data.jpa.domain.Specification;

/**
 * Specifications for dynamic Resource filtering.
 * Each method returns a Specification that can be combined with others.
 */
public class ResourceSpecification {

    /**
     * Filters resources by exact type match.
     * Returns null if type is null or blank (no filtering applied).
     */
    public static Specification<Resource> hasType(String type) {
        return (root, query, criteriaBuilder) -> {
            if (type == null || type.isBlank()) {
                return null;
            }
            try {
                ResourceType resourceType = ResourceType.valueOf(type.toUpperCase());
                return criteriaBuilder.equal(root.get("type"), resourceType);
            } catch (IllegalArgumentException e) {
                return null;
            }
        };
    }

    /**
     * Filters resources by partial location match (case-insensitive).
     * Returns null if location is null or blank.
     */
    public static Specification<Resource> locationContains(String location) {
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
     * Filters resources with capacity greater than or equal to specified value.
     * Returns null if capacity is null.
     */
    public static Specification<Resource> capacityAtLeast(Integer capacity) {
        return (root, query, criteriaBuilder) -> {
            if (capacity == null) {
                return null;
            }
            return criteriaBuilder.greaterThanOrEqualTo(root.get("capacity"), capacity);
        };
    }

    /**
     * Filters resources by exact status match.
     * Returns null if status is null or blank.
     */
    public static Specification<Resource> hasStatus(String status) {
        return (root, query, criteriaBuilder) -> {
            if (status == null || status.isBlank()) {
                return null;
            }
            try {
                String normalized = status.toUpperCase();
                if ("OUT_OF_SERVICE".equals(normalized)) {
                    normalized = "UNAVAILABLE";
                }
                ResourceStatus resourceStatus = ResourceStatus.valueOf(normalized);
                return criteriaBuilder.equal(root.get("status"), resourceStatus);
            } catch (IllegalArgumentException e) {
                return null;
            }
        };
    }

    /**
     * Filters resources by partial name match (case-insensitive).
     * Returns null if name is null or blank.
     */
    public static Specification<Resource> nameContains(String name) {
        return (root, query, criteriaBuilder) -> {
            if (name == null || name.isBlank()) {
                return null;
            }
            return criteriaBuilder.like(
                    criteriaBuilder.lower(root.get("name")),
                    "%" + name.toLowerCase() + "%"
            );
        };
    }
}
