package com.smartcampus.dto;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

/**
 * DTO for returning user data in API responses.
 */
@Data
@Builder
public class UserResponseDTO {

    private Long id;
    private String googleId;
    private String email;
    private String name;
    private String profilePicture;
    private String role;
    private Boolean enabled;
    private LocalDateTime createdAt;
    private LocalDateTime lastLoginAt;
}
