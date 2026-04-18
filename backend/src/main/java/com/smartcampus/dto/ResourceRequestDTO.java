package com.smartcampus.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * DTO for creating or updating a resource.
 * Validates all input fields according to business rules.
 * 
 * Financial fields (purchaseCost, purchaseDate) are minimal and only for reference.
 * Actual depreciation calculations are handled by the AssetDepreciation module.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ResourceRequestDTO {

    @NotBlank(message = "Name is required")
    @Size(max = 100, message = "Name must not exceed 100 characters")
    private String name;

    @NotNull(message = "Type is required")
    private String type;

    @Min(value = 1, message = "Capacity must be at least 1")
    private Integer capacity;

    @NotBlank(message = "Location is required")
    private String location;

    // Only required for room types, not for equipment
    @Pattern(regexp = "^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$", message = "Time must be in HH:mm format")
    private String availabilityStart;

    // Only required for room types, not for equipment
    @Pattern(regexp = "^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$", message = "Time must be in HH:mm format")
    private String availabilityEnd;

    @NotNull(message = "Status is required")
    @Pattern(regexp = "^(ACTIVE|MAINTENANCE|UNAVAILABLE|OUT_OF_SERVICE)$",
            message = "Status must be ACTIVE, MAINTENANCE, UNAVAILABLE, or OUT_OF_SERVICE (legacy)")
    private String status;

    // Room-specific fields
    @Size(max = 100, message = "Building must not exceed 100 characters")
    private String building;

    @Min(value = 0, message = "Floor must be 0 or greater")
    private Integer floor;

    @Size(max = 20, message = "Room number must not exceed 20 characters")
    private String roomNumber;

    private Boolean hasProjector;

    private Boolean hasAC;

    // Equipment-specific fields
    @Min(value = 1, message = "Quantity must be at least 1")
    private Integer quantity;

    @Size(max = 100, message = "Storage location must not exceed 100 characters")
    private String storageLocation;

    @Size(max = 50, message = "Brand must not exceed 50 characters")
    private String brand;

    @Size(max = 50, message = "Model must not exceed 50 characters")
    private String model;

    // Financial fields (reference only - actual depreciation managed separately)
    @Min(value = 0, message = "Purchase cost must be 0 or greater")
    private BigDecimal purchaseCost;

    private LocalDate purchaseDate;

    // Deprecation fields (for reference/tracking, actual depreciation managed by AssetDepreciation module)
    private Integer usefulLifeYears;

    private BigDecimal salvageValue;

    private String depreciationMethod;
}
