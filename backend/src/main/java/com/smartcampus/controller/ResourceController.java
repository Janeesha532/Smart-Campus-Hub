package com.smartcampus.controller;

import com.smartcampus.dto.AnalyticsResponseDTO;
import com.smartcampus.dto.DepreciationDetailsDTO;
import com.smartcampus.dto.ResourceRequestDTO;
import com.smartcampus.dto.ResourceResponseDTO;
import com.smartcampus.service.ResourceService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/**
 * REST Controller for managing campus resources.
 * Provides endpoints for CRUD operations, analytics, and depreciation management 
 * for the Facilities & Assets Catalogue module.
 */
@RestController
@RequestMapping("/api/resources")
public class ResourceController {

    private final ResourceService resourceService;

    // Constructor injection for loose coupling and testability
    public ResourceController(ResourceService resourceService) {
        this.resourceService = resourceService;
    }

    /**
     * Creates a new resource. Admin only.
     * Returns 201 Created on success.
     */
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ResourceResponseDTO> createResource(@Valid @RequestBody ResourceRequestDTO dto) {
        ResourceResponseDTO created = resourceService.createResource(dto);
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    /**
     * Retrieves paginated resources with optional filtering.
     * Available to any authenticated user.
     */
    @GetMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Page<ResourceResponseDTO>> getAllResources(
            @RequestParam(required = false) String type,
            @RequestParam(required = false) String location,
            @RequestParam(required = false) Integer capacity,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Page<ResourceResponseDTO> resources = resourceService.getAllResources(type, location, capacity, status, page, size);
        return ResponseEntity.ok(resources);
    }

    /**
     * Retrieves a single resource by ID.
     * Available to any authenticated user.
     */
    @GetMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ResourceResponseDTO> getResourceById(@PathVariable Long id) {
        ResourceResponseDTO resource = resourceService.getResourceById(id);
        return ResponseEntity.ok(resource);
    }

    /**
     * Updates an existing resource. Admin only.
     * Returns 200 OK with updated resource.
     */
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ResourceResponseDTO> updateResource(
            @PathVariable Long id,
            @Valid @RequestBody ResourceRequestDTO dto) {
        ResourceResponseDTO updated = resourceService.updateResource(id, dto);
        return ResponseEntity.ok(updated);
    }

    /**
     * Soft-deletes a resource by ID. Admin only.
     * Returns 204 No Content on success.
     * Returns 409 Conflict if resource has active bookings.
     */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteResource(@PathVariable Long id) {
        resourceService.deleteResource(id);
        return ResponseEntity.noContent().build();
    }

    /**
     * Updates resource status (ACTIVE / MAINTENANCE / UNAVAILABLE). Admin only.
     */
    @PatchMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ResourceResponseDTO> updateResourceStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> request) {
        String status = request.get("status");
        // Fetch current resource, update status, and save
        ResourceResponseDTO current = resourceService.getResourceById(id);
        // Create DTO with new status
        ResourceRequestDTO dto = new ResourceRequestDTO();
        dto.setName(current.getName());
        dto.setType(current.getType());
        dto.setLocation(current.getLocation());
        dto.setStatus(status);
        dto.setAvailabilityStart(current.getAvailabilityStart());
        dto.setAvailabilityEnd(current.getAvailabilityEnd());
        dto.setCapacity(current.getCapacity());
        dto.setBuilding(current.getBuilding());
        dto.setFloor(current.getFloor());
        dto.setRoomNumber(current.getRoomNumber());
        dto.setHasProjector(current.getHasProjector());
        dto.setHasAC(current.getHasAC());
        dto.setQuantity(current.getQuantity());
        dto.setStorageLocation(current.getStorageLocation());
        dto.setBrand(current.getBrand());
        dto.setModel(current.getModel());
        // Preserve depreciation fields
        dto.setPurchaseCost(current.getPurchaseCost());
        dto.setPurchaseDate(current.getPurchaseDate());
        dto.setUsefulLifeYears(current.getUsefulLifeYears());
        dto.setSalvageValue(current.getSalvageValue());
        dto.setDepreciationMethod(current.getDepreciationMethod());
        
        ResourceResponseDTO updated = resourceService.updateResource(id, dto);
        return ResponseEntity.ok(updated);
    }

    /**
     * Retrieves analytics data for resources and bookings. Admin only.
     */
    @GetMapping("/admin/analytics")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<AnalyticsResponseDTO> getAnalytics() {
        AnalyticsResponseDTO analytics = resourceService.getAnalytics();
        return ResponseEntity.ok(analytics);
    }

    /**
     * Retrieves detailed depreciation information for a specific resource. Admin only.
     * Includes current value, annual depreciation, years used, and maintenance status.
     * 
     * @param id the resource ID
     * @return depreciation details with maintenance indicators
     */
    @GetMapping("/{id}/depreciation")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<DepreciationDetailsDTO> getDepreciationDetails(@PathVariable Long id) {
        DepreciationDetailsDTO details = resourceService.getDepreciationDetails(id);
        return ResponseEntity.ok(details);
    }

    /**
     * Retrieves paginated list of resources with high depreciation (≥60%).
     * These resources may require maintenance, repair, or replacement planning.
     * Admin only.
     * 
     * @param page page number (0-based)
     * @param size page size
     * @return page of high-depreciation resources
     */
    @GetMapping("/depreciation/high")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Page<ResourceResponseDTO>> getHighDepreciationResources(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Page<ResourceResponseDTO> resources = resourceService.getHighDepreciationResources(page, size);
        return ResponseEntity.ok(resources);
    }
}
