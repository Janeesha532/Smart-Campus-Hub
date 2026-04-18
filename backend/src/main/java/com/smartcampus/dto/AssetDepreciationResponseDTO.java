package com.smartcampus.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * DTO for returning asset depreciation details in API responses.
 * Contains all calculated and stored depreciation information.
 * 
 * Calculations:
 * - annualDepreciation = (purchaseCost - salvageValue) / usefulLifeYears
 * - yearsUsed = days since purchaseDate / 365.25
 * - currentValue = purchaseCost - (yearsUsed × annualDepreciation)
 * - depreciationPercentage = (purchaseCost - currentValue) / purchaseCost × 100
 * - maintenanceStatus = determined by depreciationPercentage
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AssetDepreciationResponseDTO {

    // Identifiers
    private Long id;
    private Long resourceId;
    private String resourceName;
    private String resourceType;

    // Input/Configuration Fields
    private BigDecimal purchaseCost;
    private LocalDate purchaseDate;
    private Integer usefulLifeYears;
    private BigDecimal salvageValue;
    private String depreciationMethod;

    // Calculated Fields (recalculated when accessed)
    private BigDecimal annualDepreciation;
    private Double yearsUsed; // Can be fractional
    private BigDecimal currentValue;
    private Double depreciationPercentage; // 0-100
    
    // Status Fields
    private String maintenanceStatus; // GOOD, WARNING, CRITICAL
    private String maintenanceStatusDescription; // Human-readable description
    private String maintenanceStatusColor; // Hex color for UI: #15803d, #d97706, #dc2626

    // Audit Fields
    private LocalDateTime lastCalculatedDate;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    /**
     * Indicates if this asset requires immediate attention.
     * True if maintenanceStatus is CRITICAL (>= 80% depreciated).
     */
    private Boolean requiresMaintenance;

    /**
     * Remaining useful life in years based on current depreciation rate.
     * Calculated as: (currentValue - salvageValue) / annualDepreciation
     */
    private Double remainingYears;
}
