package com.smartcampus.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

/**
 * DTO for updating a user's role.
 */
@Data
public class UserRoleUpdateDTO {

    @NotNull(message = "Role is required")
    private String role;
}
