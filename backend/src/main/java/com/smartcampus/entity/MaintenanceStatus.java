package com.smartcampus.entity;

/**
 * Enum representing the maintenance/condition status of an asset based on depreciation.
 * 
 * Status determination is based on depreciation percentage:
 * - GOOD: < 60% depreciated (currentValue >= 40% of purchaseCost)
 * - WARNING: 60-80% depreciated (currentValue >= 20% but < 40% of purchaseCost)
 * - CRITICAL: >= 80% depreciated (currentValue < 20% of purchaseCost)
 */
public enum MaintenanceStatus {
    /**
     * Asset is in good condition and operational.
     * Depreciation < 60%
     */
    GOOD("Asset is in good condition", "#15803d"),

    /**
     * Asset needs attention soon; schedule maintenance.
     * Depreciation 60-80%
     */
    WARNING("Asset requires scheduled maintenance", "#d97706"),

    /**
     * Asset requires immediate attention; should be replaced soon.
     * Depreciation >= 80%
     * This status blocks booking if integrated with booking system.
     */
    CRITICAL("Asset requires immediate replacement or major maintenance", "#dc2626");

    private final String description;
    private final String colorCode; // For UI display

    MaintenanceStatus(String description, String colorCode) {
        this.description = description;
        this.colorCode = colorCode;
    }

    public String getDescription() {
        return description;
    }

    public String getColorCode() {
        return colorCode;
    }
}
