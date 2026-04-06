package com.smartcampus.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * DTO for analytics data on resource usage.
 * Contains summary statistics and booking trends.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AnalyticsResponseDTO {

    private long totalResources;
    private long activeResources;
    private long outOfServiceResources;
    private List<TopBookedResource> topBookedResources;
    private List<PeakBookingHour> peakBookingHours;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TopBookedResource {
        private Long resourceId;
        private String name;
        private Long bookingCount;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PeakBookingHour {
        private String hour;
        private Long count;
    }
}
