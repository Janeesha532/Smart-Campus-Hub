package com.smartcampus.entity;

/**
 * Enumeration of supported depreciation calculation methods.
 * Currently supports STRAIGHT_LINE method only.
 * Can be extended with DECLINING_BALANCE, UNITS_OF_PRODUCTION, etc. in the future.
 */
public enum DepreciationMethod {
    /**
     * Straight-line depreciation: equal annual depreciation over useful life.
     * Formula: Annual Depreciation = (Cost - Salvage Value) / Useful Life Years
     */
    STRAIGHT_LINE
}
