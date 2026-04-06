package com.smartcampus.dto;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

/**
 * DTO for returning attachment metadata in API responses.
 */
@Data
@Builder
public class AttachmentResponseDTO {

    private Long id;
    private String fileName;
    private String fileType;
    private Long fileSize;
    private String downloadUrl;
    private String uploadedByName;
    private LocalDateTime uploadedAt;
}
