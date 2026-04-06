package com.smartcampus.dto;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

/**
 * DTO for returning comment data in API responses.
 */
@Data
@Builder
public class CommentResponseDTO {

    private Long id;
    private String content;
    private Boolean edited;
    
    private Long authorId;
    private String authorName;
    private String authorRole;
    
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
