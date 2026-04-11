package com.smartcampus.entity;

/**
 * Aligns with {@code database_setup.sql} ({@code ACTIVE}, {@code MAINTENANCE}, {@code UNAVAILABLE}).
 * Legacy API/clients may still send {@code OUT_OF_SERVICE}; map it to {@code UNAVAILABLE} in the service layer.
 */
public enum ResourceStatus {
    ACTIVE,
    MAINTENANCE,
    UNAVAILABLE
}
