package com.smartcampus.dto;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

/**
 * DTO for returning ticket audit log entries.
 * Provides a history of changes made to a ticket.
 */
@Data
@Builder
public class TicketAuditLogDTO {

    private Long id;
    private Long ticketId;
    private Long changedById;
    private String changedByName;
    private LocalDateTime changedAt;
    private String fieldName;
    private String oldValue;
    private String newValue;
    private String changeSummary;
}
