package com.smartcampus.repository;

import com.smartcampus.entity.AssetDepreciation;
import com.smartcampus.entity.MaintenanceStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

/**
 * Repository for AssetDepreciation entity.
 * Provides database access for depreciation records.
 * 
 * One-to-one relationship with Resource.
 */
@Repository
public interface AssetDepreciationRepository extends JpaRepository<AssetDepreciation, Long> {

    /**
     * Find depreciation record by resource ID.
     * Since relationship is 1:1, this returns at most one record.
     */
    Optional<AssetDepreciation> findByResourceId(Long resourceId);

    /**
     * Find all assets with a specific maintenance status.
     * Used for filtering and reporting.
     */
    Page<AssetDepreciation> findByMaintenanceStatus(MaintenanceStatus status, Pageable pageable);

    /**
     * Find all assets needing attention (WARNING or CRITICAL status).
     * JPQL query for custom filtering.
     */
    @Query("""
        SELECT ad FROM AssetDepreciation ad 
        WHERE ad.maintenanceStatus IN ('WARNING', 'CRITICAL')
        ORDER BY ad.maintenanceStatus DESC, ad.currentValue ASC
        """)
    Page<AssetDepreciation> findAssetsNeedingAttention(Pageable pageable);

    /**
     * Check if resource already has depreciation configuration.
     */
    boolean existsByResourceId(Long resourceId);

    /**
     * Find all critical assets (requiring immediate replacement).
     * These are typically marked in resource status as MAINTENANCE_REQUIRED.
     */
    @Query("""
        SELECT ad FROM AssetDepreciation ad 
        WHERE ad.maintenanceStatus = 'CRITICAL'
        ORDER BY ad.currentValue ASC
        """)
    Page<AssetDepreciation> findCriticalAssets(Pageable pageable);

    /**
     * Find assets by depreciation percentage range (for custom analysis).
     */
    @Query("""
        SELECT ad FROM AssetDepreciation ad 
        WHERE (ad.currentValue / ad.resource.purchaseCost) * 100 <= :maxDepreciationPercent
        ORDER BY ad.currentValue ASC
        """)
    Page<AssetDepreciation> findByDepreciationPercentageRange(
            @Param("maxDepreciationPercent") double maxDepreciationPercent,
            Pageable pageable);
}
