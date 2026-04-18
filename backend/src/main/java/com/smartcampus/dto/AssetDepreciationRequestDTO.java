package com.smartcampus.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

/**
 * DTO for creating or updating asset depreciation configuration.
 * Only accessible to admin users via the Asset Accounting module.
 * 
 * Validation rules:
 * - usefulLifeYears: > 0
 * - salvageValue: >= 0 and < purchaseCost (validated in service layer)
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AssetDepreciationRequestDTO {

    /**
     * Resource ID for which depreciation is being configured.
     * Must exist and not already have a depreciation configuration.
     */
    @NotNull(message = "Resource ID is required")
    private Long resourceId;

    /**
     * Expected useful life of the asset in years.
     * Common values: 3-10 years depending on asset type.
     */
    @NotNull(message = "Useful life years is required")
    @Min(value = 1, message = "Useful life years must be at least 1")
    private Integer usefulLifeYears;

    /**
     * Estimated salvage/scrap value at end of useful life.
     * Must be >= 0 and < purchaseCost.
     * Example: Asset costs $10,000, salvage value is $1,000.
     */
    @NotNull(message = "Salvage value is required")
    @Min(value = 0, message = "Salvage value must be 0 or greater")
    private BigDecimal salvageValue;

    /**
     * Depreciation calculation method.
     * Currently only supports: STRAIGHT_LINE
     * Extensible for future methods (Declining Balance, Units of Production, etc.)
     */
    @NotNull(message = "Depreciation method is required")
    private String depreciationMethod; // e.g., "STRAIGHT_LINE"
}
