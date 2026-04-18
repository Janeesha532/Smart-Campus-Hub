package com.smartcampus.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

/**
 * JPA Entity representing a campus resource (lecture hall, lab, meeting room, or equipment).
 * Tracks availability windows, capacity, operational status, and depreciation information.
 */
@Entity
@Table(name = "resources")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Resource {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ResourceType type;

    @Column
    private Integer capacity;

    @Column(nullable = false)
    private String location;

    @Column(name = "availability_start", nullable = false)
    private LocalTime availabilityStart;

    @Column(name = "availability_end", nullable = false)
    private LocalTime availabilityEnd;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private ResourceStatus status = ResourceStatus.ACTIVE;

    // Financial fields (minimal - actual depreciation handled by AssetDepreciation entity)
    @Column(precision = 10, scale = 2)
    private BigDecimal purchaseCost;

    @Column
    private LocalDate purchaseDate;

    // Room-specific fields (for LECTURE_HALL, LAB, MEETING_ROOM)
    @Column(length = 100)
    private String building;

    @Column
    private Integer floor;

    @Column(length = 20)
    private String roomNumber;

    @Column
    private Boolean hasProjector;

    @Column
    private Boolean hasAC;

    // Equipment-specific fields (for EQUIPMENT)
    @Column
    private Integer quantity;

    @Column(length = 100)
    private String storageLocation;

    @Column(length = 50)
    private String brand;

    @Column(length = 50)
    private String model;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    /**
     * Automatically sets creation and update timestamps before persisting.
     */
    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }

    /**
     * Updates the timestamp before each update operation.
     */
    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }
}
