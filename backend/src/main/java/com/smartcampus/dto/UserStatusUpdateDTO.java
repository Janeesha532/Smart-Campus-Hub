package com.smartcampus.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

/**
 * DTO for updating a user's enabled status.
 */
@Data
public class UserStatusUpdateDTO {

    @NotNull(message = "Enabled status is required")
    private Boolean enabled;
}
