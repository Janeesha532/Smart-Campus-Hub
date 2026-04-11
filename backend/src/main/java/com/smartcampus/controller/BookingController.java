package com.smartcampus.controller;

import com.smartcampus.dto.BookingActionDTO;
import com.smartcampus.dto.BookingAdminMessageDTO;
import com.smartcampus.dto.BookingRequestDTO;
import com.smartcampus.dto.BookingResponseDTO;
import com.smartcampus.service.BookingService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

/**
 * REST Controller for managing booking operations.
 * Provides endpoints for creating, viewing, approving, rejecting, and cancelling bookings.
 */
@RestController
@RequestMapping("/api")
public class BookingController {

    private final BookingService bookingService;

    // Constructor injection for loose coupling and testability
    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    /**
     * Helper method to extract the authenticated user ID from SecurityContext.
     * Assumes JWT authentication is configured by the auth module.
     */
    private Long getCurrentUserId() {
        Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        // Assumes CustomUserDetails or similar class with getId() method
        if (principal instanceof com.smartcampus.security.CustomUserDetails) {
            return ((com.smartcampus.security.CustomUserDetails) principal).getId();
        }
        // Fallback: try to get from a simpler principal if needed
        throw new IllegalStateException("Unable to extract user ID from security context");
    }

    /**
     * Helper method to extract the authenticated user's role.
     */
    private String getCurrentUserRole() {
        return SecurityContextHolder.getContext().getAuthentication().getAuthorities()
                .stream()
                .map(grantedAuthority -> grantedAuthority.getAuthority())
                .filter(auth -> auth.startsWith("ROLE_"))
                .findFirst()
                .map(auth -> auth.replace("ROLE_", ""))
                .orElse("USER");
    }

    /**
     * Creates a new booking request.
     * Any authenticated user can create bookings for themselves.
     * Returns 201 Created on success.
     */
    @PostMapping("/bookings")
    @PreAuthorize("hasRole('USER') or hasRole('ADMIN')")
    public ResponseEntity<BookingResponseDTO> createBooking(@Valid @RequestBody BookingRequestDTO dto) {
        Long userId = getCurrentUserId();
        BookingResponseDTO created = bookingService.createBooking(dto, userId);
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    /**
     * Retrieves paginated bookings for the current authenticated user.
     * Users can only see their own bookings.
     */
    @GetMapping("/bookings/my")
    @PreAuthorize("hasRole('USER') or hasRole('ADMIN')")
    public ResponseEntity<Page<BookingResponseDTO>> getMyBookings(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Long userId = getCurrentUserId();
        Page<BookingResponseDTO> bookings = bookingService.getMyBookings(userId, page, size);
        return ResponseEntity.ok(bookings);
    }

    /**
     * Retrieves a single booking by ID.
     * Users can view their own bookings; admins can view any booking.
     */
    @GetMapping("/bookings/{id}")
    @PreAuthorize("hasRole('USER') or hasRole('ADMIN')")
    public ResponseEntity<BookingResponseDTO> getBookingById(@PathVariable Long id) {
        Long userId = getCurrentUserId();
        String role = getCurrentUserRole();
        BookingResponseDTO booking = bookingService.getBookingById(id, userId, role);
        return ResponseEntity.ok(booking);
    }

    /**
     * Approves a pending booking. Admin only.
     * Re-checks for conflicts before approval.
     */
    @PatchMapping("/bookings/{id}/approve")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<BookingResponseDTO> approveBooking(@PathVariable Long id) {
        Long adminId = getCurrentUserId();
        BookingResponseDTO approved = bookingService.approveBooking(id, adminId);
        return ResponseEntity.ok(approved);
    }

    /**
     * Rejects a pending booking with a reason. Admin only.
     */
    @PatchMapping("/bookings/{id}/reject")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<BookingResponseDTO> rejectBooking(
            @PathVariable Long id,
            @Valid @RequestBody BookingActionDTO actionDto) {
        Long adminId = getCurrentUserId();
        BookingResponseDTO rejected = bookingService.rejectBooking(id, actionDto.getReason(), adminId);
        return ResponseEntity.ok(rejected);
    }

    /**
     * Admin posts a message to the booking requester (pending or approved). Notifies the user.
     */
    @PatchMapping("/bookings/{id}/admin-message")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<BookingResponseDTO> addAdminBookingMessage(
            @PathVariable Long id,
            @Valid @RequestBody BookingAdminMessageDTO dto) {
        Long adminId = getCurrentUserId();
        BookingResponseDTO updated = bookingService.addAdminBookingMessage(id, dto.getMessage(), adminId);
        return ResponseEntity.ok(updated);
    }

    /**
     * Cancels an existing booking. Users can only cancel their own bookings.
     * Only PENDING or APPROVED bookings can be cancelled.
     * Returns 204 No Content on success.
     */
    @DeleteMapping("/bookings/{id}")
    @PreAuthorize("hasRole('USER') or hasRole('ADMIN')")
    public ResponseEntity<Void> cancelBooking(@PathVariable Long id) {
        Long userId = getCurrentUserId();
        bookingService.cancelBooking(id, userId);
        return ResponseEntity.noContent().build();
    }

    /**
     * Admin endpoint to view all bookings with filtering capabilities.
     */
    @GetMapping("/admin/bookings")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Page<BookingResponseDTO>> getAllBookings(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) Long resourceId,
            @RequestParam(required = false) Long userId,
            @RequestParam(required = false) String date,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Page<BookingResponseDTO> bookings = bookingService.getAllBookings(status, resourceId, userId, date, page, size);
        return ResponseEntity.ok(bookings);
    }
}
