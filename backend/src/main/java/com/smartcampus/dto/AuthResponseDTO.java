package com.smartcampus.dto;

import lombok.Builder;
import lombok.Data;

/**
 * DTO for authentication response containing JWT and user data.
 */
@Data
@Builder
public class AuthResponseDTO {

    private String accessToken;
    private String tokenType;
    private Long expiresIn;
    private UserResponseDTO user;
}
