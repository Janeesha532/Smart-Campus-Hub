package com.smartcampus.dto;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

/**
 * DTO for returning notification data in API responses.
 */
@Data
@Builder
public class NotificationResponseDTO {

    private Long id;
    private String type;
    private String title;
    private String message;
    private Long referenceId;
    private String referenceType;
    private Boolean read;
    private LocalDateTime createdAt;
}
