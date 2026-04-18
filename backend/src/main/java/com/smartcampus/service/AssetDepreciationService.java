package com.smartcampus.service;

import com.smartcampus.dto.AssetDepreciationRequestDTO;
import com.smartcampus.dto.AssetDepreciationResponseDTO;
import com.smartcampus.entity.MaintenanceStatus;
import org.springframework.data.domain.Page;

/**
 * Service interface for Asset Depreciation management.
 * Handles depreciation calculations, configuration, and reporting.
 * 
 * Straight-line depreciation formula:
 * annualDepreciation = (purchaseCost - salvageValue) / usefulLifeYears
 * currentValue = purchaseCost - (yearsUsed × annualDepreciation)
 */
public interface AssetDepreciationService {

    /**
     * Create a new depreciation configuration for a resource.
     * 
     * @param dto Configuration with resourceId, usefulLifeYears, salvageValue
     * @return Depreciation details with initial calculations
     * @throws ResourceNotFoundException if resource not found
     * @throws ConflictException if resource already has depreciation configuration
     * @throws BadRequestException if validation fails
     */
    AssetDepreciationResponseDTO createDepreciation(AssetDepreciationRequestDTO dto);

    /**
     * Retrieve depreciation configuration and current calculated values for a resource.
     * Recalculates currentValue based on purchase date.
     * 
     * @param resourceId Resource ID
     * @return Depreciation details with latest calculations
     * @throws ResourceNotFoundException if resource not found
     * @throws ResourceNotFoundException if depreciation not configured for this resource
     */
    AssetDepreciationResponseDTO getDepreciation(Long resourceId);

    /**
     * Update depreciation configuration for a resource.
     * Recalculates all derived values.
     * 
     * @param resourceId Resource ID
     * @param dto Updated configuration
     * @return Updated depreciation details
     * @throws ResourceNotFoundException if resource or depreciation not found
     * @throws BadRequestException if validation fails
     */
    AssetDepreciationResponseDTO updateDepreciation(Long resourceId, AssetDepreciationRequestDTO dto);

    /**
     * Delete depreciation configuration for a resource.
     * Also updates resource status back to ACTIVE (removes MAINTENANCE_REQUIRED flag).
     * 
     * @param resourceId Resource ID
     * @throws ResourceNotFoundException if resource or depreciation not found
     */
    void deleteDepreciation(Long resourceId);

    /**
     * Get paginated list of assets with high depreciation (WARNING or CRITICAL).
     * Useful for admin dashboard and reports.
     * 
     * @param page Page number (0-indexed)
     * @param size Page size
     * @return Page of high-depreciation assets
     */
    Page<AssetDepreciationResponseDTO> getHighDepreciationAssets(int page, int size);

    /**
     * Get paginated list of assets with critical depreciation (>= 80%).
     * These assets require immediate replacement or major maintenance.
     * 
     * @param page Page number (0-indexed)
     * @param size Page size
     * @return Page of critical assets
     */
    Page<AssetDepreciationResponseDTO> getCriticalAssets(int page, int size);

    /**
     * Get assets by maintenance status.
     * Filter assets by GOOD, WARNING, or CRITICAL status.
     * 
     * @param status Maintenance status to filter by
     * @param page Page number (0-indexed)
     * @param size Page size
     * @return Page of assets with specified status
     */
    Page<AssetDepreciationResponseDTO> getAssetsByStatus(MaintenanceStatus status, int page, int size);

    /**
     * Recalculate depreciation for a specific asset.
     * Useful for refreshing values on-demand.
     * 
     * @param resourceId Resource ID
     * @return Updated depreciation details
     * @throws ResourceNotFoundException if resource or depreciation not found
     */
    AssetDepreciationResponseDTO recalculateDepreciation(Long resourceId);

    /**
     * Recalculate all asset depreciations.
     * Can be run as a batch job (e.g., nightly).
     * 
     * @return Number of assets updated
     */
    int recalculateAllDepreciations();
}
