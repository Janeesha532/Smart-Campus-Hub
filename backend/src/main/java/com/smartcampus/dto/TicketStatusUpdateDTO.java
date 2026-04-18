package com.smartcampus.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

/**
 * DTO for updating a ticket's status.
 * Includes optional fields for rejection reason and resolution notes.
 */
@Data
public class TicketStatusUpdateDTO {

    @NotNull(message = "Status is required")
    private String status;

    private String reason;

    private String resolutionNotes;

    private String adminReply;
}
