package com.smartcampus.controller;

import com.smartcampus.dto.AssetDepreciationRequestDTO;
import com.smartcampus.dto.AssetDepreciationResponseDTO;
import com.smartcampus.entity.MaintenanceStatus;
import com.smartcampus.service.AssetDepreciationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

/**
 * REST Controller for Asset Accounting administration.
 * 
 * All endpoints are admin-only via @PreAuthorize("hasRole('ADMIN')").
 * Provides full CRUD and reporting operations for asset depreciation.
 * 
 * Base path: /admin/assets
 */
@RestController
@RequestMapping("/admin/assets")
@RequiredArgsConstructor
@Slf4j
public class AssetAccountingController {

    private final AssetDepreciationService depreciationService;

    /**
     * Create depreciation configuration for a resource.
     * 
     * POST /admin/assets/{resourceId}/depreciation
     * 
     * Request body:
     * {
     *   "resourceId": 1,
     *   "usefulLifeYears": 5,
     *   "salvageValue": 500.00,
     *   "depreciationMethod": "STRAIGHT_LINE"
     * }
     * 
     * @param resourceId Resource ID
     * @param dto Depreciation configuration
     * @return 201 Created with depreciation details
     */
    @PostMapping("/{resourceId}/depreciation")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<AssetDepreciationResponseDTO> createDepreciation(
            @PathVariable Long resourceId,
            @Valid @RequestBody AssetDepreciationRequestDTO dto) {
        log.info("Admin creating depreciation for resource {}", resourceId);
        dto.setResourceId(resourceId); // Ensure consistency
        AssetDepreciationResponseDTO response = depreciationService.createDepreciation(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    /**
     * Get depreciation details for a resource.
     * 
     * GET /admin/assets/{resourceId}/depreciation
     * 
     * Response:
     * {
     *   "id": 1,
     *   "resourceId": 1,
     *   "resourceName": "Laptop",
     *   "purchaseCost": 2500.00,
     *   "currentValue": 1620.00,
     *   "depreciationPercentage": 35.2,
     *   "maintenanceStatus": "GOOD",
     *   "annualDepreciation": 440.00,
     *   "yearsUsed": 2.0,
     *   "remainingYears": 1.5
     * }
     * 
     * @param resourceId Resource ID
     * @return 200 OK with depreciation details
     */
    @GetMapping("/{resourceId}/depreciation")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<AssetDepreciationResponseDTO> getDepreciation(
            @PathVariable Long resourceId) {
        log.info("Admin fetching depreciation for resource {}", resourceId);
        AssetDepreciationResponseDTO response = depreciationService.getDepreciation(resourceId);
        return ResponseEntity.ok(response);
    }

    /**
     * Update depreciation configuration for a resource.
     * 
     * PUT /admin/assets/{resourceId}/depreciation
     * 
     * Request body: Same as create, with updated values
     * 
     * @param resourceId Resource ID
     * @param dto Updated depreciation configuration
     * @return 200 OK with updated depreciation details
     */
    @PutMapping("/{resourceId}/depreciation")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<AssetDepreciationResponseDTO> updateDepreciation(
            @PathVariable Long resourceId,
            @Valid @RequestBody AssetDepreciationRequestDTO dto) {
        log.info("Admin updating depreciation for resource {}", resourceId);
        dto.setResourceId(resourceId);
        AssetDepreciationResponseDTO response = depreciationService.updateDepreciation(resourceId, dto);
        return ResponseEntity.ok(response);
    }

    /**
     * Delete depreciation configuration for a resource.
     * Also reverts resource status from MAINTENANCE to ACTIVE (if applicable).
     * 
     * DELETE /admin/assets/{resourceId}/depreciation
     * 
     * @param resourceId Resource ID
     * @return 204 No Content
     */
    @DeleteMapping("/{resourceId}/depreciation")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteDepreciation(
            @PathVariable Long resourceId) {
        log.info("Admin deleting depreciation for resource {}", resourceId);
        depreciationService.deleteDepreciation(resourceId);
        return ResponseEntity.noContent().build();
    }

    /**
     * Get high depreciation assets (WARNING or CRITICAL status).
     * 
     * GET /admin/assets/high-depreciation?page=0&size=10
     * 
     * Sorted by current value ascending (lowest value first = most critical).
     * Useful for identifying assets needing urgent attention.
     * 
     * @param page Page number (0-indexed)
     * @param size Page size
     * @return 200 OK with paginated results
     */
    @GetMapping("/high-depreciation")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Page<AssetDepreciationResponseDTO>> getHighDepreciationAssets(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        log.info("Admin fetching high depreciation assets: page={}, size={}", page, size);
        Page<AssetDepreciationResponseDTO> response = depreciationService.getHighDepreciationAssets(page, size);
        return ResponseEntity.ok(response);
    }

    /**
     * Get critical depreciation assets (>= 80% depreciated).
     * These assets require immediate replacement or major maintenance.
     * 
     * GET /admin/assets/critical?page=0&size=10
     * 
     * @param page Page number (0-indexed)
     * @param size Page size
     * @return 200 OK with paginated results
     */
    @GetMapping("/critical")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Page<AssetDepreciationResponseDTO>> getCriticalAssets(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        log.info("Admin fetching critical assets: page={}, size={}", page, size);
        Page<AssetDepreciationResponseDTO> response = depreciationService.getCriticalAssets(page, size);
        return ResponseEntity.ok(response);
    }

    /**
     * Get assets by maintenance status.
     * 
     * GET /admin/assets/by-status?status=WARNING&page=0&size=10
     * 
     * @param status Maintenance status (GOOD, WARNING, CRITICAL)
     * @param page Page number (0-indexed)
     * @param size Page size
     * @return 200 OK with paginated results
     */
    @GetMapping("/by-status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Page<AssetDepreciationResponseDTO>> getAssetsByStatus(
            @RequestParam MaintenanceStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        log.info("Admin fetching assets by status: status={}, page={}, size={}", status, page, size);
        Page<AssetDepreciationResponseDTO> response = depreciationService.getAssetsByStatus(status, page, size);
        return ResponseEntity.ok(response);
    }

    /**
     * Recalculate depreciation for a specific asset.
     * Useful for refreshing values on-demand when dates/rates change.
     * 
     * POST /admin/assets/{resourceId}/recalculate
     * 
     * @param resourceId Resource ID
     * @return 200 OK with updated depreciation details
     */
    @PostMapping("/{resourceId}/recalculate")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<AssetDepreciationResponseDTO> recalculateDepreciation(
            @PathVariable Long resourceId) {
        log.info("Admin recalculating depreciation for resource {}", resourceId);
        AssetDepreciationResponseDTO response = depreciationService.recalculateDepreciation(resourceId);
        return ResponseEntity.ok(response);
    }

    /**
     * Recalculate all asset depreciations.
     * This is a batch operation that should be run periodically (e.g., daily or monthly).
     * 
     * POST /admin/assets/recalculate-all
     * 
     * Response body:
     * {
     *   "message": "Recalculated 42 assets",
     *   "count": 42,
     *   "timestamp": "2026-04-18T10:30:00"
     * }
     * 
     * @return 200 OK with batch operation result
     */
    @PostMapping("/recalculate-all")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> recalculateAllDepreciations() {
        log.info("Admin recalculating all depreciation assets");
        int count = depreciationService.recalculateAllDepreciations();
        return ResponseEntity.ok(java.util.Map.of(
                "message", "Recalculated " + count + " assets",
                "count", count,
                "timestamp", java.time.LocalDateTime.now()
        ));
    }
}
