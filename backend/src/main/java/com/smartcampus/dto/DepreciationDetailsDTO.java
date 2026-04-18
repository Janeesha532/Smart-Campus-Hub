package com.smartcampus.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

/**
 * DTO for returning detailed depreciation information for a resource.
 * Includes current value, depreciation schedule, and maintenance indicators.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DepreciationDetailsDTO {

    private Long resourceId;
    private String resourceName;
    private BigDecimal purchaseCost;
    private LocalDate purchaseDate;
    private Integer usefulLifeYears;
    private BigDecimal salvageValue;
    private String depreciationMethod;
    private BigDecimal currentValue;
    private BigDecimal annualDepreciation;
    private Integer yearsUsed;
    private Double depreciationPercentage; // (purchaseCost - currentValue) / purchaseCost * 100
    private String maintenanceStatus; // "GOOD", "WARNING", "CRITICAL"
    private Boolean requiresMaintenance; // true if currentValue < 20% of purchaseCost

    /**
     * Calculates depreciation percentage (0-100).
     * @return depreciation percentage as double
     */
    public Double getDepreciationPercentage() {
        if (purchaseCost == null || purchaseCost.compareTo(BigDecimal.ZERO) <= 0) {
            return 0.0;
        }
        if (currentValue == null) {
            return 100.0;
        }
        return (purchaseCost.subtract(currentValue)
                .divide(purchaseCost, 4, java.math.RoundingMode.HALF_UP)
                .multiply(BigDecimal.valueOf(100))
                .doubleValue());
    }

    /**
     * Determines maintenance status based on current value percentage.
     * @return "GOOD", "WARNING", or "CRITICAL"
     */
    public String getMaintenanceStatus() {
        Double depPercentage = getDepreciationPercentage();
        if (depPercentage >= 80) {
            return "CRITICAL"; // Current value < 20% of cost
        } else if (depPercentage >= 60) {
            return "WARNING"; // Current value < 40% of cost
        }
        return "GOOD";
    }

    /**
     * Determines if resource requires maintenance (currentValue < 20% of cost).
     * @return true if maintenance is required
     */
    public Boolean getRequiresMaintenance() {
        Double depPercentage = getDepreciationPercentage();
        return depPercentage >= 80;
    }
}
