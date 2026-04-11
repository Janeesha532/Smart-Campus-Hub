package com.smartcampus.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * DTO for returning booking data in API responses.
 * Includes flattened resource and user information for easy client consumption.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BookingResponseDTO {

    private Long id;
    private Long resourceId;
    private String resourceName;
    private String resourceLocation;
    private String resourceType;
    private Long userId;
    private String userName;
    private String date;
    private String startTime;
    private String endTime;
    private String purpose;
    private Integer expectedAttendees;
    private String status;
    private String rejectionReason;
    /** Latest admin note to the user (optional). */
    private String adminMessage;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
