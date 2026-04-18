package com.smartcampus.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

/**
 * DTO for returning resource data in API responses.
 * Formats LocalTime as HH:mm strings for client consumption.
 * 
 * Financial fields (purchaseCost, purchaseDate) are reference only.
 * For detailed depreciation information, use AssetDepreciationResponseDTO from Asset Accounting module.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ResourceResponseDTO {

    private Long id;
    private String name;
    private String type;
    private Integer capacity;
    private String location;
    private String availabilityStart;
    private String availabilityEnd;
    private String status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    // Room-specific fields
    private String building;
    private Integer floor;
    private String roomNumber;
    private Boolean hasProjector;
    private Boolean hasAC;

    // Equipment-specific fields
    private Integer quantity;
    private String storageLocation;
    private String brand;
    private String model;

    // Financial fields (reference only - see Asset Accounting module for depreciation details)
    private BigDecimal purchaseCost;
    private LocalDate purchaseDate;

    // Deprecation fields (managed by AssetDepreciation entity - included for API completeness)
    private Integer usefulLifeYears;
    private BigDecimal salvageValue;
    private String depreciationMethod;
    private BigDecimal currentValue;
    private Double depreciationPercentage;
    private String maintenanceStatus;

    private static final DateTimeFormatter TIME_FORMATTER = DateTimeFormatter.ofPattern("HH:mm");

    /**
     * Converts a LocalTime to HH:mm string format.
     * Returns null if the input is null.
     */
    public static String formatTime(java.time.LocalTime time) {
        return time != null ? time.format(TIME_FORMATTER) : null;
    }
}
