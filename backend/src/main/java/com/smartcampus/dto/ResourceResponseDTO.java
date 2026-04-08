package com.smartcampus.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

/**
 * DTO for returning resource data in API responses.
 * Formats LocalTime as HH:mm strings for client consumption.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ResourceResponseDTO {

    private Long id;
    private String name;
    private String type;
    private Integer capacity;
    private String location;
    private String availabilityStart;
    private String availabilityEnd;
    private String status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    // Room-specific fields
    private String building;
    private Integer floor;
    private String roomNumber;
    private Boolean hasProjector;
    private Boolean hasAC;

    // Equipment-specific fields
    private Integer quantity;
    private String storageLocation;
    private String brand;
    private String model;

    private static final DateTimeFormatter TIME_FORMATTER = DateTimeFormatter.ofPattern("HH:mm");

    /**
     * Converts a LocalTime to HH:mm string format.
     * Returns null if the input is null.
     */
    public static String formatTime(java.time.LocalTime time) {
        return time != null ? time.format(TIME_FORMATTER) : null;
    }
}
