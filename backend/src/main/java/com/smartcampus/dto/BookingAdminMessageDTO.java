package com.smartcampus.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Admin-only: attach a message to a booking for the requester (notification + visible on booking).
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BookingAdminMessageDTO {

    @NotBlank(message = "Message is required")
    @Size(max = 500, message = "Message must be at most 500 characters")
    private String message;
}
