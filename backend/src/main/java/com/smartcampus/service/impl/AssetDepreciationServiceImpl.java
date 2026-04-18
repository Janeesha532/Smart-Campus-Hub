package com.smartcampus.service.impl;

import com.smartcampus.dto.AssetDepreciationRequestDTO;
import com.smartcampus.dto.AssetDepreciationResponseDTO;
import com.smartcampus.entity.AssetDepreciation;
import com.smartcampus.entity.DepreciationMethod;
import com.smartcampus.entity.MaintenanceStatus;
import com.smartcampus.entity.Resource;
import com.smartcampus.entity.ResourceStatus;
import com.smartcampus.exception.BadRequestException;
import com.smartcampus.exception.ConflictException;
import com.smartcampus.exception.ResourceNotFoundException;
import com.smartcampus.repository.AssetDepreciationRepository;
import com.smartcampus.repository.ResourceRepository;
import com.smartcampus.service.AssetDepreciationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;

/**
 * Implementation of AssetDepreciationService.
 * Handles all depreciation calculations using straight-line method.
 * 
 * Depreciation Calculation (Straight-Line):
 * annualDepreciation = (purchaseCost - salvageValue) / usefulLifeYears
 * currentValue = purchaseCost - (yearsUsed × annualDepreciation)
 * 
 * Maintenance Status (based on depreciation %):
 * GOOD: < 60% (value >= 40% of cost)
 * WARNING: 60-80% (value 20-40% of cost)
 * CRITICAL: >= 80% (value < 20% of cost)
 */
@Service
@Transactional
@RequiredArgsConstructor
@Slf4j
public class AssetDepreciationServiceImpl implements AssetDepreciationService {

    private final AssetDepreciationRepository depreciationRepository;
    private final ResourceRepository resourceRepository;

    private static final BigDecimal MAINTENANCE_THRESHOLD = new BigDecimal("0.20"); // 20% of cost
    private static final int SCALE = 2;
    private static final BigDecimal DAYS_PER_YEAR = new BigDecimal("365.25");

    /**
     * Create a new depreciation configuration for a resource.
     * Validates input, calculates initial depreciation, updates resource status if needed.
     */
    @Override
    public AssetDepreciationResponseDTO createDepreciation(AssetDepreciationRequestDTO dto) {
        // Validate resource exists and has required financial fields
        Resource resource = resourceRepository.findById(dto.getResourceId())
                .orElseThrow(() -> new ResourceNotFoundException(dto.getResourceId()));

        if (resource.getPurchaseCost() == null || resource.getPurchaseDate() == null) {
            throw new BadRequestException("Resource must have purchaseCost and purchaseDate before configuring depreciation");
        }

        // Check if depreciation already exists
        if (depreciationRepository.existsByResourceId(dto.getResourceId())) {
            throw new ConflictException("Depreciation configuration already exists for this resource");
        }

        // Validate depreciation fields
        validateDepreciationFields(dto, resource.getPurchaseCost());

        // Create and calculate depreciation
        AssetDepreciation depreciation = AssetDepreciation.builder()
                .resource(resource)
                .usefulLifeYears(dto.getUsefulLifeYears())
                .salvageValue(dto.getSalvageValue())
                .depreciationMethod(DepreciationMethod.valueOf(dto.getDepreciationMethod().toUpperCase()))
                .build();

        // Calculate depreciation values
        recalculateDepreciationFields(depreciation);

        // Update resource status if CRITICAL
        if (depreciation.getMaintenanceStatus() == MaintenanceStatus.CRITICAL) {
            resource.setStatus(ResourceStatus.MAINTENANCE);
        }

        // Save and return
        AssetDepreciation saved = depreciationRepository.save(depreciation);
        log.info("Created depreciation configuration for resource {}: usefulLife={} years, annualDep={}",
                resource.getId(), dto.getUsefulLifeYears(), saved.getAnnualDepreciation());

        return mapToResponseDTO(saved);
    }

    /**
     * Get depreciation details for a resource (with fresh calculations).
     */
    @Override
    @Transactional(readOnly = true)
    public AssetDepreciationResponseDTO getDepreciation(Long resourceId) {
        AssetDepreciation depreciation = depreciationRepository.findByResourceId(resourceId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Depreciation not configured for resource " + resourceId));

        // Recalculate to get fresh values
        recalculateDepreciationFields(depreciation);
        return mapToResponseDTO(depreciation);
    }

    /**
     * Update depreciation configuration.
     */
    @Override
    public AssetDepreciationResponseDTO updateDepreciation(Long resourceId, AssetDepreciationRequestDTO dto) {
        Resource resource = resourceRepository.findById(resourceId)
                .orElseThrow(() -> new ResourceNotFoundException(resourceId));

        AssetDepreciation depreciation = depreciationRepository.findByResourceId(resourceId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Depreciation not configured for resource " + resourceId));

        // Validate new values
        validateDepreciationFields(dto, resource.getPurchaseCost());

        // Update fields
        depreciation.setUsefulLifeYears(dto.getUsefulLifeYears());
        depreciation.setSalvageValue(dto.getSalvageValue());
        depreciation.setDepreciationMethod(DepreciationMethod.valueOf(dto.getDepreciationMethod().toUpperCase()));

        // Recalculate
        recalculateDepreciationFields(depreciation);

        // Update resource status based on new calculations
        if (depreciation.getMaintenanceStatus() == MaintenanceStatus.CRITICAL) {
            resource.setStatus(ResourceStatus.MAINTENANCE);
        } else if (resource.getStatus() == ResourceStatus.MAINTENANCE) {
            // If previously MAINTENANCE due to depreciation, revert to ACTIVE
            resource.setStatus(ResourceStatus.ACTIVE);
        }

        AssetDepreciation saved = depreciationRepository.save(depreciation);
        log.info("Updated depreciation for resource {}: annualDep={}", resourceId, saved.getAnnualDepreciation());

        return mapToResponseDTO(saved);
    }

    /**
     * Delete depreciation configuration.
     */
    @Override
    public void deleteDepreciation(Long resourceId) {
        AssetDepreciation depreciation = depreciationRepository.findByResourceId(resourceId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Depreciation not configured for resource " + resourceId));

        Resource resource = depreciation.getResource();

        // Revert resource status from MAINTENANCE if it was set due to depreciation
        if (resource.getStatus() == ResourceStatus.MAINTENANCE) {
            resource.setStatus(ResourceStatus.ACTIVE);
            resourceRepository.save(resource);
        }

        depreciationRepository.delete(depreciation);
        log.info("Deleted depreciation configuration for resource {}", resourceId);
    }

    /**
     * Get assets with high depreciation (WARNING or CRITICAL).
     */
    @Override
    @Transactional(readOnly = true)
    public Page<AssetDepreciationResponseDTO> getHighDepreciationAssets(int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("currentValue").ascending());
        return depreciationRepository.findAssetsNeedingAttention(pageable)
                .map(this::mapToResponseDTO);
    }

    /**
     * Get assets with critical depreciation (>= 80%).
     */
    @Override
    @Transactional(readOnly = true)
    public Page<AssetDepreciationResponseDTO> getCriticalAssets(int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("currentValue").ascending());
        return depreciationRepository.findCriticalAssets(pageable)
                .map(this::mapToResponseDTO);
    }

    /**
     * Get assets by maintenance status.
     */
    @Override
    @Transactional(readOnly = true)
    public Page<AssetDepreciationResponseDTO> getAssetsByStatus(MaintenanceStatus status, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("currentValue").ascending());
        return depreciationRepository.findByMaintenanceStatus(status, pageable)
                .map(this::mapToResponseDTO);
    }

    /**
     * Recalculate depreciation for a specific asset (on-demand).
     */
    @Override
    public AssetDepreciationResponseDTO recalculateDepreciation(Long resourceId) {
        AssetDepreciation depreciation = depreciationRepository.findByResourceId(resourceId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Depreciation not configured for resource " + resourceId));

        recalculateDepreciationFields(depreciation);
        AssetDepreciation saved = depreciationRepository.save(depreciation);

        log.info("Recalculated depreciation for resource {}: currentValue={}, status={}",
                resourceId, saved.getCurrentValue(), saved.getMaintenanceStatus());

        return mapToResponseDTO(saved);
    }

    /**
     * Recalculate all asset depreciations (batch operation).
     */
    @Override
    public int recalculateAllDepreciations() {
        int count = 0;
        int pageSize = 100;
        int pageNum = 0;

        while (true) {
            Page<AssetDepreciation> page = depreciationRepository.findAll(
                    PageRequest.of(pageNum, pageSize));

            if (page.isEmpty()) break;

            for (AssetDepreciation depreciation : page.getContent()) {
                recalculateDepreciationFields(depreciation);
                depreciationRepository.save(depreciation);
                count++;
            }

            if (!page.hasNext()) break;
            pageNum++;
        }

        log.info("Batch recalculated depreciation for {} assets", count);
        return count;
    }

    // ==================== Private Calculation Methods ====================

    /**
     * Recalculate all depreciation-related fields based on current date and configuration.
     * This is called whenever depreciation needs to be refreshed.
     */
    private void recalculateDepreciationFields(AssetDepreciation depreciation) {
        Resource resource = depreciation.getResource();
        BigDecimal cost = resource.getPurchaseCost();
        LocalDate purchaseDate = resource.getPurchaseDate();

        // Calculate annual depreciation
        BigDecimal annualDep = calculateAnnualDepreciation(cost, depreciation.getSalvageValue(),
                depreciation.getUsefulLifeYears());
        depreciation.setAnnualDepreciation(annualDep);

        // Calculate years used
        double yearsUsed = calculateYearsUsed(purchaseDate);

        // Calculate current value
        BigDecimal currentVal = calculateCurrentValue(cost, annualDep, yearsUsed,
                depreciation.getSalvageValue());
        depreciation.setCurrentValue(currentVal);

        // Determine maintenance status
        MaintenanceStatus status = determineMaintenanceStatus(cost, currentVal);
        depreciation.setMaintenanceStatus(status);

        // Update last calculated timestamp
        depreciation.setLastCalculatedDate(LocalDateTime.now());
    }

    /**
     * Calculate annual depreciation: (cost - salvage) / years
     */
    private BigDecimal calculateAnnualDepreciation(BigDecimal cost, BigDecimal salvage, Integer years) {
        BigDecimal numerator = cost.subtract(salvage);
        BigDecimal denominator = new BigDecimal(years);
        return numerator.divide(denominator, SCALE, RoundingMode.HALF_UP);
    }

    /**
     * Calculate years used since purchase date.
     */
    private double calculateYearsUsed(LocalDate purchaseDate) {
        if (purchaseDate == null || purchaseDate.isAfter(LocalDate.now())) {
            return 0.0;
        }
        long days = ChronoUnit.DAYS.between(purchaseDate, LocalDate.now());
        return days / 365.25;
    }

    /**
     * Calculate current value using straight-line depreciation.
     * currentValue = cost - (yearsUsed × annualDepreciation)
     * Minimum value is salvage value.
     */
    private BigDecimal calculateCurrentValue(BigDecimal cost, BigDecimal annualDep,
                                              double yearsUsed, BigDecimal salvage) {
        BigDecimal depreciated = annualDep.multiply(new BigDecimal(yearsUsed));
        BigDecimal currentVal = cost.subtract(depreciated);

        // Cannot go below salvage value
        if (currentVal.compareTo(salvage) < 0) {
            currentVal = salvage;
        }

        return currentVal.setScale(SCALE, RoundingMode.HALF_UP);
    }

    /**
     * Determine maintenance status based on depreciation percentage.
     * GOOD: < 60% depreciated (value >= 40% of cost)
     * WARNING: 60-80% depreciated (value 20-40% of cost)
     * CRITICAL: >= 80% depreciated (value < 20% of cost)
     */
    private MaintenanceStatus determineMaintenanceStatus(BigDecimal cost, BigDecimal currentVal) {
        // Avoid division by zero
        if (cost.compareTo(BigDecimal.ZERO) <= 0) {
            return MaintenanceStatus.GOOD;
        }

        BigDecimal percentageOfCost = currentVal.divide(cost, 4, RoundingMode.HALF_UP);

        if (percentageOfCost.compareTo(new BigDecimal("0.40")) >= 0) {
            return MaintenanceStatus.GOOD;
        } else if (percentageOfCost.compareTo(new BigDecimal("0.20")) >= 0) {
            return MaintenanceStatus.WARNING;
        } else {
            return MaintenanceStatus.CRITICAL;
        }
    }

    /**
     * Validate depreciation input fields.
     */
    private void validateDepreciationFields(AssetDepreciationRequestDTO dto, BigDecimal purchaseCost) {
        if (dto.getUsefulLifeYears() == null || dto.getUsefulLifeYears() <= 0) {
            throw new BadRequestException("Useful life years must be greater than 0");
        }

        if (dto.getSalvageValue() == null) {
            throw new BadRequestException("Salvage value is required");
        }

        if (dto.getSalvageValue().compareTo(BigDecimal.ZERO) < 0) {
            throw new BadRequestException("Salvage value cannot be negative");
        }

        if (dto.getSalvageValue().compareTo(purchaseCost) >= 0) {
            throw new BadRequestException("Salvage value must be less than purchase cost");
        }

        if (dto.getDepreciationMethod() == null || dto.getDepreciationMethod().isBlank()) {
            throw new BadRequestException("Depreciation method is required");
        }

        try {
            DepreciationMethod.valueOf(dto.getDepreciationMethod().toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new BadRequestException("Invalid depreciation method: " + dto.getDepreciationMethod());
        }
    }

    // ==================== DTO Mapping ====================

    /**
     * Map AssetDepreciation entity to response DTO.
     */
    private AssetDepreciationResponseDTO mapToResponseDTO(AssetDepreciation depreciation) {
        Resource resource = depreciation.getResource();
        BigDecimal cost = resource.getPurchaseCost();
        BigDecimal currentVal = depreciation.getCurrentValue();

        // Calculate additional fields
        double yearsUsed = calculateYearsUsed(resource.getPurchaseDate());
        double depreciationPct = calculateDepreciationPercentage(cost, currentVal);
        double remainingYrs = calculateRemainingYears(currentVal, depreciation.getSalvageValue(),
                depreciation.getAnnualDepreciation());

        return AssetDepreciationResponseDTO.builder()
                .id(depreciation.getId())
                .resourceId(resource.getId())
                .resourceName(resource.getName())
                .resourceType(resource.getType().name())
                .purchaseCost(cost)
                .purchaseDate(resource.getPurchaseDate())
                .usefulLifeYears(depreciation.getUsefulLifeYears())
                .salvageValue(depreciation.getSalvageValue())
                .depreciationMethod(depreciation.getDepreciationMethod().name())
                .annualDepreciation(depreciation.getAnnualDepreciation())
                .yearsUsed(yearsUsed)
                .currentValue(currentVal)
                .depreciationPercentage(depreciationPct)
                .maintenanceStatus(depreciation.getMaintenanceStatus().name())
                .maintenanceStatusDescription(depreciation.getMaintenanceStatus().getDescription())
                .maintenanceStatusColor(depreciation.getMaintenanceStatus().getColorCode())
                .requiresMaintenance(depreciation.getMaintenanceStatus() == MaintenanceStatus.CRITICAL)
                .remainingYears(remainingYrs)
                .lastCalculatedDate(depreciation.getLastCalculatedDate())
                .createdAt(depreciation.getCreatedAt())
                .updatedAt(depreciation.getUpdatedAt())
                .build();
    }

    /**
     * Calculate depreciation percentage (0-100).
     */
    private double calculateDepreciationPercentage(BigDecimal cost, BigDecimal currentVal) {
        if (cost.compareTo(BigDecimal.ZERO) <= 0) {
            return 0.0;
        }
        BigDecimal percentage = currentVal.divide(cost, 4, RoundingMode.HALF_UP)
                .multiply(new BigDecimal(100));
        return 100.0 - percentage.doubleValue();
    }

    /**
     * Calculate remaining years until salvage value based on current depreciation rate.
     */
    private double calculateRemainingYears(BigDecimal currentVal, BigDecimal salvage,
                                           BigDecimal annualDep) {
        if (annualDep == null || annualDep.compareTo(BigDecimal.ZERO) <= 0) {
            return 0.0;
        }
        BigDecimal remaining = currentVal.subtract(salvage);
        if (remaining.compareTo(BigDecimal.ZERO) <= 0) {
            return 0.0;
        }
        return remaining.divide(annualDep, 2, RoundingMode.HALF_UP).doubleValue();
    }
}
