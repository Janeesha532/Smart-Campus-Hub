package com.smartcampus.dto;

import com.smartcampus.entity.NotificationType;
import lombok.Builder;
import lombok.Data;

/**
 * DTO for creating a notification (internal use by other services).
 */
@Data
@Builder
public class NotificationCreateDTO {

    private Long recipientId;
    private NotificationType type;
    private String title;
    private String message;
    private Long referenceId;
    private String referenceType;
}
