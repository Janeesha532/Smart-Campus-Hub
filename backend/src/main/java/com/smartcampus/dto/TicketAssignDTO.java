package com.smartcampus.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

/**
 * DTO for assigning a technician to a ticket.
 */
@Data
public class TicketAssignDTO {

    @NotNull(message = "Technician ID is required")
    private Long technicianId;
}
