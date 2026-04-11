package com.smartcampus.service.impl;

import com.smartcampus.dto.AnalyticsResponseDTO;
import com.smartcampus.dto.ResourceRequestDTO;
import com.smartcampus.dto.ResourceResponseDTO;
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

import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;

/**
 * Implementation of ResourceService.
 * Handles business logic for resource management with validation and conflict checking.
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

        Resource resource = Resource.builder()
                .name(dto.getName())
                .type(ResourceType.valueOf(dto.getType().toUpperCase()))
                .capacity(dto.getCapacity())
                .location(dto.getLocation())
                .availabilityStart(availabilityStart)
                .availabilityEnd(availabilityEnd)
                .status(parseStatus(dto.getStatus()))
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
                .build();

        Resource saved = resourceRepository.save(resource);
        notificationService.notifyOnResourceCatalogChanged("A new resource was added", saved);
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

        Resource updated = resourceRepository.save(existing);
        notificationService.notifyOnResourceCatalogChanged("A resource was updated", updated);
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
            notificationService.notifyOnResourceCatalogChanged(
                    "A resource was marked unavailable (existing bookings)", saved);
            return;
        }
        notificationService.notifyOnResourceCatalogChanged("A resource was removed from the catalogue", resource);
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

    /**
     * Validates that availability end time is after start time.
     * @throws ConflictException if end time is before or equal to start time
     */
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
                .build();
    }
}
