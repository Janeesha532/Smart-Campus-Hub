package com.smartcampus.service.impl;

import com.smartcampus.dto.BookingRequestDTO;
import com.smartcampus.dto.BookingResponseDTO;
import com.smartcampus.entity.Booking;
import com.smartcampus.entity.BookingStatus;
import com.smartcampus.entity.Resource;
import com.smartcampus.entity.ResourceStatus;
import com.smartcampus.entity.User;
import com.smartcampus.exception.BadRequestException;
import com.smartcampus.exception.BookingNotFoundException;
import com.smartcampus.exception.ConflictException;
import com.smartcampus.exception.ForbiddenException;
import com.smartcampus.exception.InvalidStatusException;
import com.smartcampus.exception.ResourceNotFoundException;
import com.smartcampus.repository.BookingRepository;
import com.smartcampus.repository.ResourceRepository;
import com.smartcampus.repository.UserRepository;
import com.smartcampus.service.BookingService;
import com.smartcampus.service.NotificationService;
import com.smartcampus.specification.BookingSpecification;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;

/**
 * Implementation of BookingService.
 * Handles business logic with comprehensive conflict detection and status management.
 */
@Service
@Transactional
public class BookingServiceImpl implements BookingService {

    private final BookingRepository bookingRepository;
    private final ResourceRepository resourceRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;
    private final DateTimeFormatter timeFormatter = DateTimeFormatter.ofPattern("HH:mm");
    private final DateTimeFormatter dateFormatter = DateTimeFormatter.ofPattern("yyyy-MM-dd");

    // Constructor injection as per best practices
    public BookingServiceImpl(BookingRepository bookingRepository,
                               ResourceRepository resourceRepository,
                               UserRepository userRepository,
                               NotificationService notificationService) {
        this.bookingRepository = bookingRepository;
        this.resourceRepository = resourceRepository;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
    }

    @Override
    public BookingResponseDTO createBooking(BookingRequestDTO dto, Long userId) {
        // Validate resource exists and is active
        Resource resource = resourceRepository.findById(dto.getResourceId())
                .orElseThrow(() -> new ResourceNotFoundException("Resource not found with id: " + dto.getResourceId()));

        if (resource.getStatus() != ResourceStatus.ACTIVE) {
            throw new ConflictException("Resource is currently out of service and cannot be booked");
        }

        // Validate user exists
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));

        // Parse and validate dates
        LocalDate bookingDate = LocalDate.parse(dto.getDate(), dateFormatter);
        if (bookingDate.isBefore(LocalDate.now())) {
            throw new ConflictException("Booking date cannot be in the past");
        }

        // Parse times and validate
        LocalTime startTime = LocalTime.parse(dto.getStartTime(), timeFormatter);
        LocalTime endTime = LocalTime.parse(dto.getEndTime(), timeFormatter);

        // Validate end time is after start time
        if (!endTime.isAfter(startTime)) {
            throw new ConflictException("End time must be after start time");
        }

        // Validate time is within resource availability window
        if (startTime.isBefore(resource.getAvailabilityStart()) || 
            endTime.isAfter(resource.getAvailabilityEnd())) {
            throw new ConflictException("Booking time must be within resource availability hours (" + 
                resource.getAvailabilityStart() + " - " + resource.getAvailabilityEnd() + ")");
        }

        // CRITICAL: Conflict detection using overlap formula
        // Two bookings overlap if: booking1.start < booking2.end AND booking1.end > booking2.start
        // This allows back-to-back bookings (one ends at 10:00, next starts at 10:00) without conflict
        boolean hasConflict = bookingRepository.existsConflict(
                dto.getResourceId(), bookingDate, startTime, endTime);

        if (hasConflict) {
            throw new ConflictException("Resource is already booked for this time slot");
        }

        // Create and save the booking
        Booking booking = Booking.builder()
                .resource(resource)
                .user(user)
                .date(bookingDate)
                .startTime(startTime)
                .endTime(endTime)
                .purpose(dto.getPurpose())
                .expectedAttendees(dto.getExpectedAttendees())
                .status(BookingStatus.PENDING)
                .build();

        Booking saved = bookingRepository.save(booking);
        notificationService.notifyOnBookingCreated(saved);

        return mapToDTO(saved);
    }

    @Override
    public BookingResponseDTO approveBooking(Long bookingId, Long adminId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new BookingNotFoundException(bookingId));

        // Validate current status is PENDING
        if (booking.getStatus() != BookingStatus.PENDING) {
            throw new InvalidStatusException(booking.getStatus().name(), "approve");
        }

        // CRITICAL: Re-run conflict check before approval
        // Another booking may have been approved while this was pending
        boolean hasConflict = bookingRepository.existsConflict(
                booking.getResource().getId(),
                booking.getDate(),
                booking.getStartTime(),
                booking.getEndTime());

        if (hasConflict) {
            throw new ConflictException("Cannot approve — a conflicting booking already exists for this resource and time slot");
        }

        booking.setStatus(BookingStatus.APPROVED);
        Booking updated = bookingRepository.save(booking);

        notificationService.notifyBookingApproved(
                updated.getId(),
                updated.getUser().getId(),
                updated.getResource().getName(),
                updated.getDate().format(dateFormatter));

        return mapToDTO(updated);
    }

    @Override
    public BookingResponseDTO rejectBooking(Long bookingId, String reason, Long adminId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new BookingNotFoundException(bookingId));

        // Validate current status is PENDING
        if (booking.getStatus() != BookingStatus.PENDING) {
            throw new InvalidStatusException(booking.getStatus().name(), "reject");
        }

        booking.setStatus(BookingStatus.REJECTED);
        booking.setRejectionReason(reason);
        Booking updated = bookingRepository.save(booking);

        notificationService.notifyBookingRejected(
                updated.getId(),
                updated.getUser().getId(),
                updated.getResource().getName(),
                updated.getDate().format(dateFormatter),
                reason);

        return mapToDTO(updated);
    }

    @Override
    public BookingResponseDTO addAdminBookingMessage(Long bookingId, String message, Long adminId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new BookingNotFoundException(bookingId));

        BookingStatus status = booking.getStatus();
        if (status != BookingStatus.PENDING && status != BookingStatus.APPROVED) {
            throw new BadRequestException("Admin messages are only allowed for pending or approved bookings");
        }

        String trimmed = message != null ? message.trim() : "";
        if (trimmed.isEmpty()) {
            throw new BadRequestException("Message cannot be empty");
        }

        booking.setAdminMessage(trimmed);
        Booking updated = bookingRepository.save(booking);

        notificationService.notifyBookingAdminReply(
                updated.getId(),
                updated.getUser().getId(),
                updated.getResource().getName(),
                updated.getDate().format(dateFormatter),
                trimmed);

        return mapToDTO(updated);
    }

    @Override
    public BookingResponseDTO cancelBooking(Long bookingId, Long userId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new BookingNotFoundException(bookingId));

        // Verify ownership - users can only cancel their own bookings
        if (!booking.getUser().getId().equals(userId)) {
            throw new ForbiddenException("You can only cancel your own bookings");
        }

        // Validate booking can be cancelled (must be PENDING or APPROVED)
        if (booking.getStatus() != BookingStatus.PENDING && booking.getStatus() != BookingStatus.APPROVED) {
            throw new InvalidStatusException("Cannot cancel a booking that is already " + booking.getStatus().name().toLowerCase());
        }

        booking.setStatus(BookingStatus.CANCELLED);
        Booking updated = bookingRepository.save(booking);

        notificationService.notifyBookingCancelled(
                updated.getId(),
                updated.getUser().getId(),
                updated.getResource().getName());
        notificationService.notifyOnBookingCancelledByUser(updated);

        return mapToDTO(updated);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<BookingResponseDTO> getMyBookings(Long userId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        Page<Booking> bookings = bookingRepository.findByUserIdOrderByCreatedAtDesc(userId, pageable);
        return bookings.map(this::mapToDTO);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<BookingResponseDTO> getAllBookings(String status, Long resourceId, Long userId,
                                                    String date, int page, int size) {
        // Build dynamic specification based on provided filters
        Specification<Booking> spec = Specification.where(null);

        if (status != null && !status.isBlank()) {
            spec = spec.and(BookingSpecification.hasStatus(status));
        }
        if (resourceId != null) {
            spec = spec.and(BookingSpecification.hasResourceId(resourceId));
        }
        if (userId != null) {
            spec = spec.and(BookingSpecification.hasUserId(userId));
        }
        if (date != null && !date.isBlank()) {
            spec = spec.and(BookingSpecification.onDate(date));
        }

        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        Page<Booking> bookings = bookingRepository.findAll(spec, pageable);

        return bookings.map(this::mapToDTO);
    }

    @Override
    @Transactional(readOnly = true)
    public BookingResponseDTO getBookingById(Long bookingId, Long userId, String role) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new BookingNotFoundException(bookingId));

        // Admins can view any booking
        if ("ADMIN".equals(role)) {
            return mapToDTO(booking);
        }

        // Users can only view their own bookings
        if (!booking.getUser().getId().equals(userId)) {
            throw new ForbiddenException("You do not have permission to view this booking");
        }

        return mapToDTO(booking);
    }

    /**
     * Maps a Booking entity to its DTO representation.
     */
    private BookingResponseDTO mapToDTO(Booking booking) {
        return BookingResponseDTO.builder()
                .id(booking.getId())
                .resourceId(booking.getResource().getId())
                .resourceName(booking.getResource().getName())
                .resourceLocation(booking.getResource().getLocation())
                .resourceType(booking.getResource().getType().name())
                .userId(booking.getUser().getId())
                .userName(booking.getUser().getName())
                .date(booking.getDate().format(dateFormatter))
                .startTime(booking.getStartTime().format(timeFormatter))
                .endTime(booking.getEndTime().format(timeFormatter))
                .purpose(booking.getPurpose())
                .expectedAttendees(booking.getExpectedAttendees())
                .status(booking.getStatus().name())
                .rejectionReason(booking.getRejectionReason())
                .adminMessage(booking.getAdminMessage())
                .createdAt(booking.getCreatedAt())
                .updatedAt(booking.getUpdatedAt())
                .build();
    }
}
