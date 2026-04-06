package com.smartcampus.dto;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

/**
 * DTO for returning ticket data in API responses.
 * Flattens related entity information for easier client consumption.
 */
@Data
@Builder
public class TicketResponseDTO {

    private Long id;
    private String title;
    private String category;
    private String description;
    private String priority;
    private String status;
    private String location;
    
    private Long resourceId;
    private String resourceName;
    
    private Long reportedById;
    private String reportedByName;
    
    private Long assignedToId;
    private String assignedToName;
    
    private String preferredContactEmail;
    private String preferredContactPhone;
    
    private String rejectionReason;
    private String resolutionNotes;
    
    private List<AttachmentResponseDTO> attachments;
    private List<CommentResponseDTO> comments;
    
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
