package com.smartcampus.service;

import com.smartcampus.dto.AnalyticsResponseDTO;
import com.smartcampus.dto.DepreciationDetailsDTO;
import com.smartcampus.dto.ResourceRequestDTO;
import com.smartcampus.dto.ResourceResponseDTO;
import org.springframework.data.domain.Page;

/**
 * Service interface for managing campus resources.
 * Provides CRUD operations, analytics, and depreciation management for the Facilities & Assets Catalogue module.
 */
public interface ResourceService {

    /**
     * Creates a new resource in the catalogue.
     * @param dto the resource data to create
     * @return the created resource as a DTO
     */
    ResourceResponseDTO createResource(ResourceRequestDTO dto);

    /**
     * Retrieves paginated resources with optional filtering.
     * @param type filter by resource type (nullable)
     * @param location filter by location substring (nullable)
     * @param capacity filter by minimum capacity (nullable)
     * @param status filter by status (nullable)
     * @param page page number (0-based)
     * @param size page size
     * @return page of resource DTOs
     */
    Page<ResourceResponseDTO> getAllResources(String type, String location, Integer capacity, String status, int page, int size);

    /**
     * Updates an existing resource.
     * @param id the resource ID to update
     * @param dto the updated resource data
     * @return the updated resource as a DTO
     * @throws com.smartcampus.exception.ResourceNotFoundException if resource not found
     */
    ResourceResponseDTO updateResource(Long id, ResourceRequestDTO dto);

    /**
     * Deletes the row if it has no bookings; otherwise sets status to UNAVAILABLE (soft hide).
     * Checks for active bookings before deletion.
     * @param id the resource ID to delete
     * @throws com.smartcampus.exception.ResourceNotFoundException if resource not found
     * @throws com.smartcampus.exception.ConflictException if resource has active bookings
     */
    void deleteResource(Long id);

    /**
     * Retrieves a single resource by ID.
     * @param id the resource ID
     * @return the resource as a DTO
     * @throws com.smartcampus.exception.ResourceNotFoundException if resource not found
     */
    ResourceResponseDTO getResourceById(Long id);

    /**
     * Generates analytics data for resources and bookings.
     * @return analytics summary with booking trends
     */
    AnalyticsResponseDTO getAnalytics();

    /**
     * Retrieves detailed depreciation information for a specific resource.
     * @param id the resource ID
     * @return depreciation details including current value and maintenance status
     * @throws com.smartcampus.exception.ResourceNotFoundException if resource not found
     */
    DepreciationDetailsDTO getDepreciationDetails(Long id);

    /**
     * Retrieves all resources with high depreciation (depreciation >= 60%).
     * These resources may require maintenance or replacement planning.
     * @param page page number (0-based)
     * @param size page size
     * @return page of resources with high depreciation
     */
    Page<ResourceResponseDTO> getHighDepreciationResources(int page, int size);
}
