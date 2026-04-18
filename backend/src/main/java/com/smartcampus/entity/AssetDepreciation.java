package com.smartcampus.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * JPA Entity for Asset Depreciation tracking.
 * Separate from Resource to maintain clean separation of concerns.
 * 
 * Uses straight-line depreciation method:
 * AnnualDepreciation = (purchaseCost - salvageValue) / usefulLifeYears
 * CurrentValue = purchaseCost - (yearsUsed × annualDepreciation)
 */
@Entity
@Table(name = "asset_depreciation", uniqueConstraints = {
    @UniqueConstraint(columnNames = "resource_id", name = "uk_asset_depreciation_resource_id")
})
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AssetDepreciation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * Reference to the Resource being depreciated.
     * One resource can have at most one depreciation configuration.
     */
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "resource_id", nullable = false)
    private Resource resource;

    /**
     * Expected useful life of the asset in years.
     * Constraints: > 0
     */
    @Column(nullable = false)
    private Integer usefulLifeYears;

    /**
     * Estimated salvage value at end of useful life.
     * Constraints: >= 0 and < purchaseCost
     */
    @Column(precision = 10, scale = 2, nullable = false)
    private BigDecimal salvageValue;

    /**
     * Depreciation calculation method.
     * Currently supports STRAIGHT_LINE; extensible for future methods.
     */
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private DepreciationMethod depreciationMethod = DepreciationMethod.STRAIGHT_LINE;

    /**
     * Annual depreciation amount (calculated field).
     * = (purchaseCost - salvageValue) / usefulLifeYears
     * Stored for quick reference and reporting.
     */
    @Column(name = "annual_depreciation", precision = 10, scale = 2)
    private BigDecimal annualDepreciation;

    /**
     * Current book value of the asset (calculated field).
     * = purchaseCost - (yearsUsed × annualDepreciation)
     * Recalculated dynamically when accessed.
     * Stored for historical tracking and last known value.
     */
    @Column(name = "current_value", precision = 10, scale = 2)
    private BigDecimal currentValue;

    /**
     * Last date when depreciation was calculated.
     * Used to determine if recalculation is needed.
     */
    @Column(name = "last_calculated_date")
    private LocalDateTime lastCalculatedDate;

    /**
     * Maintenance status derived from depreciation percentage.
     * Stored for quick filtering and reporting.
     * - CRITICAL: >= 80% depreciated (value < 20% of cost)
     * - WARNING: 60-80% depreciated
     * - GOOD: < 60% depreciated
     */
    @Enumerated(EnumType.STRING)
    @Column(name = "maintenance_status")
    private MaintenanceStatus maintenanceStatus;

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
