package com.smartcampus.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

/**
 * DTO for updating an existing ticket's details.
 * Users can only update certain fields (title, description, category, priority, location, contact info).
 * Status updates are handled separately through updateTicketStatus().
 */
@Data
public class TicketUpdateDTO {

    @NotBlank(message = "Title is required")
    @Size(max = 150, message = "Title must not exceed 150 characters")
    private String title;

    @NotNull(message = "Category is required")
    private String category;

    @NotBlank(message = "Description is required")
    @Size(max = 2000, message = "Description must not exceed 2000 characters")
    private String description;

    @NotNull(message = "Priority is required")
    private String priority;

    @NotBlank(message = "Location is required")
    @Size(max = 200, message = "Location must not exceed 200 characters")
    private String location;

    @Email(message = "Email must be valid")
    private String preferredContactEmail;

    @Size(max = 50, message = "Phone must not exceed 50 characters")
    private String preferredContactPhone;

    private Long resourceId;
}
