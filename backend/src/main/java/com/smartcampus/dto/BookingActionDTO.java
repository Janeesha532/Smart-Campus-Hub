package com.smartcampus.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * DTO for admin actions on bookings (approve/reject).
 * Contains optional reason field that is required only for rejection.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BookingActionDTO {

    /**
     * Reason for rejection. Required when rejecting a booking.
     * Should be null or empty when approving.
     */
    @NotBlank(message = "Rejection reason is required when rejecting a booking")
    private String reason;
}
