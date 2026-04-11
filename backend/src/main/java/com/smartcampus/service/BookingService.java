package com.smartcampus.service;

import com.smartcampus.dto.BookingActionDTO;
import com.smartcampus.dto.BookingRequestDTO;
import com.smartcampus.dto.BookingResponseDTO;
import org.springframework.data.domain.Page;

/**
 * Service interface for managing booking operations.
 * Provides CRUD operations, conflict detection, and approval workflow.
 */
public interface BookingService {

    /**
     * Creates a new booking request for a resource.
     * Validates resource availability, date constraints, and conflict detection.
     * 
     * @param dto the booking request data
     * @param userId the ID of the user making the request
     * @return the created booking as a DTO
     * @throws com.smartcampus.exception.ConflictException if time slot is already booked
     * @throws com.smartcampus.exception.ResourceNotFoundException if resource not found
     */
    BookingResponseDTO createBooking(BookingRequestDTO dto, Long userId);

    /**
     * Approves a pending booking request.
     * Re-checks for conflicts before approving to prevent double-booking.
     * 
     * @param bookingId the ID of the booking to approve
     * @param adminId the ID of the admin performing the approval
     * @return the updated booking as a DTO
     * @throws com.smartcampus.exception.BookingNotFoundException if booking not found
     * @throws com.smartcampus.exception.InvalidStatusException if booking is not PENDING
     * @throws com.smartcampus.exception.ConflictException if a conflicting booking exists
     */
    BookingResponseDTO approveBooking(Long bookingId, Long adminId);

    /**
     * Rejects a pending booking request with a reason.
     * 
     * @param bookingId the ID of the booking to reject
     * @param reason the rejection reason (required)
     * @param adminId the ID of the admin performing the rejection
     * @return the updated booking as a DTO
     * @throws com.smartcampus.exception.BookingNotFoundException if booking not found
     * @throws com.smartcampus.exception.InvalidStatusException if booking is not PENDING
     */
    BookingResponseDTO rejectBooking(Long bookingId, String reason, Long adminId);

    /**
     * Adds or updates an admin message on a booking (pending or approved). Notifies the requester.
     */
    BookingResponseDTO addAdminBookingMessage(Long bookingId, String message, Long adminId);

    /**
     * Cancels an existing booking (user cancels their own booking).
     * Only APPROVED or PENDING bookings can be cancelled.
     * 
     * @param bookingId the ID of the booking to cancel
     * @param userId the ID of the user requesting cancellation
     * @return the updated booking as a DTO
     * @throws com.smartcampus.exception.BookingNotFoundException if booking not found
     * @throws com.smartcampus.exception.ForbiddenException if user doesn't own the booking
     * @throws com.smartcampus.exception.InvalidStatusException if booking cannot be cancelled
     */
    BookingResponseDTO cancelBooking(Long bookingId, Long userId);

    /**
     * Retrieves paginated bookings for a specific user.
     * Results are ordered by creation date (newest first).
     * 
     * @param userId the ID of the user whose bookings to retrieve
     * @param page the page number (0-based)
     * @param size the page size
     * @return page of booking DTOs
     */
    Page<BookingResponseDTO> getMyBookings(Long userId, int page, int size);

    /**
     * Retrieves paginated bookings for admin view with optional filtering.
     * 
     * @param status filter by booking status (nullable)
     * @param resourceId filter by resource ID (nullable)
     * @param userId filter by user ID (nullable)
     * @param date filter by specific date (nullable, yyyy-MM-dd)
     * @param page the page number (0-based)
     * @param size the page size
     * @return page of booking DTOs
     */
    Page<BookingResponseDTO> getAllBookings(String status, Long resourceId, Long userId,
                                            String date, int page, int size);

    /**
     * Retrieves a single booking by ID with access control.
     * Admins can view any booking, users can only view their own.
     * 
     * @param bookingId the ID of the booking to retrieve
     * @param userId the ID of the requesting user
     * @param role the role of the requesting user (ADMIN or USER)
     * @return the booking as a DTO
     * @throws com.smartcampus.exception.BookingNotFoundException if booking not found
     * @throws com.smartcampus.exception.ForbiddenException if user cannot access this booking
     */
    BookingResponseDTO getBookingById(Long bookingId, Long userId, String role);
}
