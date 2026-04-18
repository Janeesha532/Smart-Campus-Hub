package com.smartcampus.service.impl;

import com.smartcampus.dto.AnalyticsResponseDTO;
import com.smartcampus.dto.DepreciationDetailsDTO;
import com.smartcampus.dto.ResourceRequestDTO;
import com.smartcampus.dto.ResourceResponseDTO;
import com.smartcampus.entity.DepreciationMethod;
import com.smartcampus.entity.Resource;
import com.smartcampus.entity.ResourceStatus;
import com.smartcampus.entity.ResourceType;
import com.smartcampus.exception.BadRequestException;
import com.smartcampus.exception.ConflictException;
import com.smartcampus.exception.ResourceNotFoundException;
import com.smartcampus.repository.BookingRepository;
import com.smartcampus.repository.ResourceRepository;
import com.smartcampus.service.NotificationService;
import com.smartcampus.service.ResourceService;
import com.smartcampus.specification.ResourceSpecification;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;

/**
 * Implementation of ResourceService.
 * Handles business logic for resource management with validation, conflict checking, and depreciation calculations.
 */
@Service
@Transactional
public class ResourceServiceImpl implements ResourceService {

    private final ResourceRepository resourceRepository;
    private final BookingRepository bookingRepository;
    private final NotificationService notificationService;
    private final DateTimeFormatter timeFormatter = DateTimeFormatter.ofPattern("HH:mm");
    private static final LocalTime EQUIPMENT_DEFAULT_START = LocalTime.of(0, 0);
    private static final LocalTime EQUIPMENT_DEFAULT_END = LocalTime.of(23, 59);
    private static final BigDecimal DEPRECIATION_THRESHOLD = new BigDecimal("0.20"); // 20% of cost

    public ResourceServiceImpl(ResourceRepository resourceRepository,
                               BookingRepository bookingRepository,
                               NotificationService notificationService) {
        this.resourceRepository = resourceRepository;
        this.bookingRepository = bookingRepository;
        this.notificationService = notificationService;
    }

    private static ResourceStatus parseStatus(String status) {
        if (status == null || status.isBlank()) {
            throw new BadRequestException("Status is required");
        }
        String normalized = status.trim().toUpperCase();
        if ("OUT_OF_SERVICE".equals(normalized)) {
            normalized = "UNAVAILABLE";
        }
        try {
            return ResourceStatus.valueOf(normalized);
        } catch (IllegalArgumentException ex) {
            throw new BadRequestException("Invalid status: " + status);
        }
    }

    @Override
    public ResourceResponseDTO createResource(ResourceRequestDTO dto) {
        boolean isEquipment = "EQUIPMENT".equalsIgnoreCase(dto.getType());
        
        // Only validate times for room types (not equipment)
        if (!isEquipment) {
            requireRoomAvailabilityTimes(dto);
            validateTimeRange(dto.getAvailabilityStart(), dto.getAvailabilityEnd());
        }

        LocalTime availabilityStart = isEquipment
                ? EQUIPMENT_DEFAULT_START
                : LocalTime.parse(dto.getAvailabilityStart(), timeFormatter);
        LocalTime availabilityEnd = isEquipment
                ? EQUIPMENT_DEFAULT_END
                : LocalTime.parse(dto.getAvailabilityEnd(), timeFormatter);

        ResourceStatus status = parseStatus(dto.getStatus());

        Resource resource = Resource.builder()
                .name(dto.getName())
                .type(ResourceType.valueOf(dto.getType().toUpperCase()))
                .capacity(dto.getCapacity())
                .location(dto.getLocation())
                .availabilityStart(availabilityStart)
                .availabilityEnd(availabilityEnd)
                .status(status)
                // Room fields
                .building(dto.getBuilding())
                .floor(dto.getFloor())
                .roomNumber(dto.getRoomNumber())
                .hasProjector(dto.getHasProjector())
                .hasAC(dto.getHasAC())
                // Equipment fields
                .quantity(dto.getQuantity())
                .storageLocation(dto.getStorageLocation())
                .brand(dto.getBrand())
                .model(dto.getModel())
                // Financial fields (reference only - depreciation managed separately)
                .purchaseCost(dto.getPurchaseCost())
                .purchaseDate(dto.getPurchaseDate())
                .build();

        Resource saved = resourceRepository.save(resource);
        try {
            notificationService.notifyOnResourceCatalogChanged("A new resource was added", saved);
        } catch (Exception e) {
            // Log but don't fail the resource creation
            System.err.println("Failed to send notifications: " + e.getMessage());
        }
        return mapToDTO(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<ResourceResponseDTO> getAllResources(String type, String location, Integer capacity,
                                                     String status, int page, int size) {
        // Build dynamic specification based on provided filters
        Specification<Resource> spec = Specification.where(null);

        if (type != null && !type.isBlank()) {
            spec = spec.and(ResourceSpecification.hasType(type));
        }
        if (location != null && !location.isBlank()) {
            spec = spec.and(ResourceSpecification.locationContains(location));
        }
        if (capacity != null) {
            spec = spec.and(ResourceSpecification.capacityAtLeast(capacity));
        }
        if (status != null && !status.isBlank()) {
            spec = spec.and(ResourceSpecification.hasStatus(status));
        }

        Pageable pageable = PageRequest.of(page, size);
        Page<Resource> resources = resourceRepository.findAll(spec, pageable);

        return resources.map(this::mapToDTO);
    }

    @Override
    public ResourceResponseDTO updateResource(Long id, ResourceRequestDTO dto) {
        Resource existing = resourceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(id));

        boolean isEquipment = "EQUIPMENT".equalsIgnoreCase(dto.getType());
        
        // Only validate times for room types (not equipment)
        if (!isEquipment) {
            requireRoomAvailabilityTimes(dto);
            validateTimeRange(dto.getAvailabilityStart(), dto.getAvailabilityEnd());
        }

        LocalTime availabilityStart = isEquipment
                ? (existing.getAvailabilityStart() != null ? existing.getAvailabilityStart() : EQUIPMENT_DEFAULT_START)
                : LocalTime.parse(dto.getAvailabilityStart(), timeFormatter);
        LocalTime availabilityEnd = isEquipment
                ? (existing.getAvailabilityEnd() != null ? existing.getAvailabilityEnd() : EQUIPMENT_DEFAULT_END)
                : LocalTime.parse(dto.getAvailabilityEnd(), timeFormatter);

        existing.setName(dto.getName());
        existing.setType(ResourceType.valueOf(dto.getType().toUpperCase()));
        existing.setCapacity(dto.getCapacity());
        existing.setLocation(dto.getLocation());
        existing.setAvailabilityStart(availabilityStart);
        existing.setAvailabilityEnd(availabilityEnd);
        existing.setStatus(parseStatus(dto.getStatus()));
        
        // Room fields
        existing.setBuilding(dto.getBuilding());
        existing.setFloor(dto.getFloor());
        existing.setRoomNumber(dto.getRoomNumber());
        existing.setHasProjector(dto.getHasProjector());
        existing.setHasAC(dto.getHasAC());
        
        // Equipment fields
        existing.setQuantity(dto.getQuantity());
        existing.setStorageLocation(dto.getStorageLocation());
        existing.setBrand(dto.getBrand());
        existing.setModel(dto.getModel());
        
        // Financial fields (reference only - depreciation managed separately)
        if (dto.getPurchaseCost() != null) {
            existing.setPurchaseCost(dto.getPurchaseCost());
        }
        if (dto.getPurchaseDate() != null) {
            existing.setPurchaseDate(dto.getPurchaseDate());
        }

        Resource updated = resourceRepository.save(existing);
        try {
            notificationService.notifyOnResourceCatalogChanged("A resource was updated", updated);
        } catch (Exception e) {
            // Log but don't fail the resource update
            System.err.println("Failed to send notifications: " + e.getMessage());
        }
        return mapToDTO(updated);
    }

    @Override
    public void deleteResource(Long id) {
        Resource resource = resourceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(id));

        long bookingCount = bookingRepository.countBookingsForResource(id);
        if (bookingCount > 0) {
            resource.setStatus(ResourceStatus.UNAVAILABLE);
            Resource saved = resourceRepository.save(resource);
            try {
                notificationService.notifyOnResourceCatalogChanged(
                        "A resource was marked unavailable (existing bookings)", saved);
            } catch (Exception e) {
                System.err.println("Failed to send notifications: " + e.getMessage());
            }
            return;
        }
        try {
            notificationService.notifyOnResourceCatalogChanged("A resource was removed from the catalogue", resource);
        } catch (Exception e) {
            System.err.println("Failed to send notifications: " + e.getMessage());
        }
        resourceRepository.deleteById(id);
    }

    @Override
    @Transactional(readOnly = true)
    public ResourceResponseDTO getResourceById(Long id) {
        Resource resource = resourceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(id));
        return mapToDTO(resource);
    }

    @Override
    @Transactional(readOnly = true)
    public AnalyticsResponseDTO getAnalytics() {
        long totalResources = resourceRepository.count();
        long activeResources = resourceRepository.findByStatus(ResourceStatus.ACTIVE).size();
        long outOfServiceResources = totalResources - activeResources;

        // TODO: Query actual booking data from Booking table
        // For now, return mock data with placeholder structure
        List<AnalyticsResponseDTO.TopBookedResource> topBooked = new ArrayList<>();
        topBooked.add(AnalyticsResponseDTO.TopBookedResource.builder()
                .resourceId(1L)
                .name("Lab 301")
                .bookingCount(42L)
                .build());
        topBooked.add(AnalyticsResponseDTO.TopBookedResource.builder()
                .resourceId(2L)
                .name("Lecture Hall A")
                .bookingCount(38L)
                .build());
        topBooked.add(AnalyticsResponseDTO.TopBookedResource.builder()
                .resourceId(3L)
                .name("Conference Room B")
                .bookingCount(25L)
                .build());

        List<AnalyticsResponseDTO.PeakBookingHour> peakHours = new ArrayList<>();
        peakHours.add(AnalyticsResponseDTO.PeakBookingHour.builder()
                .hour("09:00")
                .count(25L)
                .build());
        peakHours.add(AnalyticsResponseDTO.PeakBookingHour.builder()
                .hour("14:00")
                .count(22L)
                .build());
        peakHours.add(AnalyticsResponseDTO.PeakBookingHour.builder()
                .hour("10:00")
                .count(18L)
                .build());

        return AnalyticsResponseDTO.builder()
                .totalResources(totalResources)
                .activeResources(activeResources)
                .outOfServiceResources(outOfServiceResources)
                .topBookedResources(topBooked)
                .peakBookingHours(peakHours)
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public DepreciationDetailsDTO getDepreciationDetails(Long id) {
        Resource resource = resourceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(id));

        // Note: Deprecation details are now managed by the AssetDepreciation entity.
        // This method returns basic resource information only.
        // For detailed deprecation information, use AssetDepreciationService.

        return DepreciationDetailsDTO.builder()
                .resourceId(resource.getId())
                .resourceName(resource.getName())
                .purchaseCost(resource.getPurchaseCost())
                .purchaseDate(resource.getPurchaseDate())
                .usefulLifeYears(null)
                .salvageValue(null)
                .depreciationMethod(null)
                .currentValue(null)
                .annualDepreciation(null)
                .yearsUsed(null)
                .depreciationPercentage(null)
                .maintenanceStatus(null)
                .requiresMaintenance(null)
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public Page<ResourceResponseDTO> getHighDepreciationResources(int page, int size) {
        // Note: Filtering by deprecation percentage now requires AssetDepreciation entity.
        // This method now returns all resources. For filtered deprecation data, use AssetDepreciationService.
        Pageable pageable = PageRequest.of(page, size);
        Page<Resource> allResources = resourceRepository.findAll(pageable);
        return allResources.map(this::mapToDTO);
    }

    private void requireRoomAvailabilityTimes(ResourceRequestDTO dto) {
        if (dto.getAvailabilityStart() == null || dto.getAvailabilityStart().isBlank()
                || dto.getAvailabilityEnd() == null || dto.getAvailabilityEnd().isBlank()) {
            throw new BadRequestException("Availability start and end are required for room types");
        }
    }

    private void validateTimeRange(String start, String end) {
        LocalTime startTime = LocalTime.parse(start, timeFormatter);
        LocalTime endTime = LocalTime.parse(end, timeFormatter);

        if (!endTime.isAfter(startTime)) {
            throw new ConflictException("Availability end time must be after start time");
        }
    }

    /**
     * Maps a Resource entity to its DTO representation.
     * Note: Deprecation fields are managed separately by AssetDepreciation entity.
     */
    private ResourceResponseDTO mapToDTO(Resource resource) {
        return ResourceResponseDTO.builder()
                .id(resource.getId())
                .name(resource.getName())
                .type(resource.getType().name())
                .capacity(resource.getCapacity())
                .location(resource.getLocation())
                .availabilityStart(ResourceResponseDTO.formatTime(resource.getAvailabilityStart()))
                .availabilityEnd(ResourceResponseDTO.formatTime(resource.getAvailabilityEnd()))
                .status(resource.getStatus().name())
                .createdAt(resource.getCreatedAt())
                .updatedAt(resource.getUpdatedAt())
                // Room fields
                .building(resource.getBuilding())
                .floor(resource.getFloor())
                .roomNumber(resource.getRoomNumber())
                .hasProjector(resource.getHasProjector())
                .hasAC(resource.getHasAC())
                // Equipment fields
                .quantity(resource.getQuantity())
                .storageLocation(resource.getStorageLocation())
                .brand(resource.getBrand())
                .model(resource.getModel())
                // Financial fields (reference only)
                .purchaseCost(resource.getPurchaseCost())
                .purchaseDate(resource.getPurchaseDate())
                // Deprecation fields are null (managed by AssetDepreciation entity)
                .usefulLifeYears(null)
                .salvageValue(null)
                .depreciationMethod(null)
                .currentValue(null)
                .depreciationPercentage(null)
                .maintenanceStatus(null)
                .build();
    }

    /**
     * Calculates current value using straight-line depreciation method.
     * Formula: CurrentValue = PurchaseCost - (YearsUsed × AnnualDepreciation)
     * Where AnnualDepreciation = (PurchaseCost - SalvageValue) / UsefulLifeYears
     * 
     * @param purchaseCost initial cost of the resource
     * @param purchaseDate date of purchase
     * @param usefulLifeYears expected useful life in years
     * @param salvageValue estimated salvage value (null treated as 0)
     * @return calculated current value, never negative
     */
    private BigDecimal calculateCurrentValue(BigDecimal purchaseCost, LocalDate purchaseDate,
                                            Integer usefulLifeYears, BigDecimal salvageValue) {
        if (purchaseCost == null || purchaseDate == null || usefulLifeYears == null) {
            return null;
        }

        if (purchaseCost.compareTo(BigDecimal.ZERO) <= 0) {
            return BigDecimal.ZERO;
        }

        BigDecimal salvage = salvageValue != null ? salvageValue : BigDecimal.ZERO;
        if (salvage.compareTo(purchaseCost) >= 0) {
            return salvage; // Salvage value cannot exceed purchase cost
        }

        // Calculate years used
        long daysUsed = ChronoUnit.DAYS.between(purchaseDate, LocalDate.now());
        double yearsUsed = daysUsed / 365.25;

        if (yearsUsed <= 0) {
            return purchaseCost; // Not yet purchased
        }

        if (yearsUsed >= usefulLifeYears) {
            return salvage; // Fully depreciated
        }

        // AnnualDepreciation = (PurchaseCost - SalvageValue) / UsefulLifeYears
        BigDecimal depreciableAmount = purchaseCost.subtract(salvage);
        BigDecimal annualDepreciation = depreciableAmount.divide(
                BigDecimal.valueOf(usefulLifeYears),
                10, java.math.RoundingMode.HALF_UP
        );

        // CurrentValue = PurchaseCost - (YearsUsed × AnnualDepreciation)
        BigDecimal totalDepreciation = annualDepreciation.multiply(
                BigDecimal.valueOf(yearsUsed)
        );
        BigDecimal currentValue = purchaseCost.subtract(totalDepreciation);

        // Ensure current value doesn't go below salvage value
        return currentValue.compareTo(salvage) < 0 ? salvage : currentValue;
    }

    /**
     * Calculates depreciation percentage (0-100).
     * @return percentage as double, or null if purchaseCost is null
     */
    private Double calculateDepreciationPercentage(BigDecimal purchaseCost, BigDecimal currentValue) {
        if (purchaseCost == null || purchaseCost.compareTo(BigDecimal.ZERO) <= 0) {
            return null;
        }
        
        if (currentValue == null) {
            return 100.0;
        }

        return purchaseCost.subtract(currentValue)
                .divide(purchaseCost, 4, java.math.RoundingMode.HALF_UP)
                .multiply(BigDecimal.valueOf(100))
                .doubleValue();
    }

    /**
     * Determines maintenance status based on depreciation percentage.
     * @param depreciationPercentage depreciation as percentage (0-100)
     * @return "GOOD", "WARNING", or "CRITICAL"
     */
    private String getMaintenanceStatus(Double depreciationPercentage) {
        if (depreciationPercentage == null) {
            return "GOOD";
        }
        if (depreciationPercentage >= 80) {
            return "CRITICAL"; // Current value < 20% of cost
        } else if (depreciationPercentage >= 60) {
            return "WARNING"; // Current value < 40% of cost
        }
        return "GOOD";
    }

    /**
     * Determines if a resource should be in MAINTENANCE status.
     * A resource requires maintenance when currentValue < 20% of purchaseCost.
     * @return true if maintenance is required
     */
    private boolean shouldBeMaintenance(BigDecimal purchaseCost, BigDecimal currentValue) {
        if (purchaseCost == null || currentValue == null) {
            return false;
        }
        
        BigDecimal threshold = purchaseCost.multiply(DEPRECIATION_THRESHOLD);
        return currentValue.compareTo(threshold) < 0;
    }

    /**
     * Validates depreciation-related fields in the request.
     * @throws BadRequestException if validation fails
     */
    private void validateDepreciationFields(ResourceRequestDTO dto) {
        // If any depreciation field is provided, validate all required ones
        if (dto.getPurchaseCost() != null || dto.getPurchaseDate() != null || 
            dto.getUsefulLifeYears() != null || dto.getSalvageValue() != null) {
            
            if (dto.getPurchaseCost() != null && dto.getPurchaseCost().compareTo(BigDecimal.ZERO) < 0) {
                throw new BadRequestException("Purchase cost must be 0 or greater");
            }

            if (dto.getUsefulLifeYears() != null && dto.getUsefulLifeYears() <= 0) {
                throw new BadRequestException("Useful life years must be greater than 0");
            }

            if (dto.getSalvageValue() != null && dto.getSalvageValue().compareTo(BigDecimal.ZERO) < 0) {
                throw new BadRequestException("Salvage value must be 0 or greater");
            }

            if (dto.getPurchaseCost() != null && dto.getSalvageValue() != null &&
                dto.getSalvageValue().compareTo(dto.getPurchaseCost()) > 0) {
                throw new BadRequestException("Salvage value cannot exceed purchase cost");
            }
        }
    }
}
