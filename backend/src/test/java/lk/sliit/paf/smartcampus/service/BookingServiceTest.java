package lk.sliit.paf.smartcampus.service;

import lk.sliit.paf.smartcampus.dto.BookingDTOs;
import lk.sliit.paf.smartcampus.entity.Booking;
import lk.sliit.paf.smartcampus.entity.Resource;
import lk.sliit.paf.smartcampus.entity.User;
import lk.sliit.paf.smartcampus.exception.ConflictException;
import lk.sliit.paf.smartcampus.exception.ResourceNotFoundException;
import lk.sliit.paf.smartcampus.repository.BookingRepository;
import lk.sliit.paf.smartcampus.repository.ResourceRepository;
import lk.sliit.paf.smartcampus.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class BookingServiceTest {

    @Mock
    private BookingRepository bookingRepository;

    @Mock
    private ResourceRepository resourceRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private NotificationService notificationService;

    @InjectMocks
    private BookingService bookingService;

    private User testUser;
    private Resource testResource;
    private Booking testBooking;
    private BookingDTOs.BookingRequest testRequest;

    @BeforeEach
    void setUp() {
        testUser = new User();
        testUser.setId(1L);
        testUser.setName("Test User");
        testUser.setRole(User.Role.USER);

        testResource = new Resource();
        testResource.setId(1L);
        testResource.setName("Lecture Hall A");
        testResource.setStatus(Resource.ResourceStatus.ACTIVE);

        testBooking = new Booking();
        testBooking.setId(1L);
        testBooking.setUser(testUser);
        testBooking.setResource(testResource);
        testBooking.setStartTime(LocalDateTime.now().plusDays(1));
        testBooking.setEndTime(LocalDateTime.now().plusDays(1).plusHours(2));
        testBooking.setStatus(Booking.BookingStatus.PENDING);

        testRequest = new BookingDTOs.BookingRequest();
        testRequest.setResourceId(1L);
        testRequest.setStartTime(LocalDateTime.now().plusDays(1));
        testRequest.setEndTime(LocalDateTime.now().plusDays(1).plusHours(2));
        testRequest.setPurpose("Test Meeting");
        testRequest.setAttendees(10);
    }

    @Test
    void createBooking_WhenNoConflict_ShouldCreate() {
        // Arrange
        when(resourceRepository.findById(1L)).thenReturn(Optional.of(testResource));
        when(userRepository.findById(1L)).thenReturn(Optional.of(testUser));
        when(bookingRepository.existsByResourceIdAndTimeOverlap(any(), any(), any(), any()))
                .thenReturn(false);
        when(bookingRepository.save(any(Booking.class))).thenReturn(testBooking);

        // Act
        BookingDTOs.BookingResponse result = bookingService.createBooking(1L, testRequest);

        // Assert
        assertNotNull(result);
        assertEquals("PENDING", result.getStatus());
        verify(bookingRepository, times(1)).save(any(Booking.class));
    }

    @Test
    void createBooking_WhenResourceOutOfService_ShouldThrowConflict() {
        // Arrange
        testResource.setStatus(Resource.ResourceStatus.OUT_OF_SERVICE);
        when(resourceRepository.findById(1L)).thenReturn(Optional.of(testResource));
        when(userRepository.findById(1L)).thenReturn(Optional.of(testUser));

        // Act & Assert
        assertThrows(ConflictException.class, () -> {
            bookingService.createBooking(1L, testRequest);
        });
    }

    @Test
    void createBooking_WhenConflictExists_ShouldThrowConflict() {
        // Arrange
        when(resourceRepository.findById(1L)).thenReturn(Optional.of(testResource));
        when(userRepository.findById(1L)).thenReturn(Optional.of(testUser));
        when(bookingRepository.existsByResourceIdAndTimeOverlap(any(), any(), any(), any()))
                .thenReturn(true);

        // Act & Assert
        assertThrows(ConflictException.class, () -> {
            bookingService.createBooking(1L, testRequest);
        });
    }

    @Test
    void createBooking_WhenEndTimeBeforeStartTime_ShouldThrowConflict() {
        // Arrange
        testRequest.setEndTime(LocalDateTime.now().plusDays(1).minusHours(2));
        when(resourceRepository.findById(1L)).thenReturn(Optional.of(testResource));
        when(userRepository.findById(1L)).thenReturn(Optional.of(testUser));

        // Act & Assert
        assertThrows(ConflictException.class, () -> {
            bookingService.createBooking(1L, testRequest);
        });
    }

    @Test
    void checkConflicts_WhenConflictExists_ShouldReturnTrue() {
        // Arrange
        when(bookingRepository.existsByResourceIdAndTimeOverlap(any(), any(), any(), any()))
                .thenReturn(true);

        // Act
        BookingDTOs.ConflictCheckResponse result = bookingService.checkConflicts(
                1L, LocalDateTime.now(), LocalDateTime.now().plusHours(2));

        // Assert
        assertTrue(result.isHasConflict());
        assertNotNull(result.getConflictMessage());
    }

    @Test
    void approveBooking_WhenPending_ShouldApprove() {
        // Arrange
        when(bookingRepository.findById(1L)).thenReturn(Optional.of(testBooking));
        when(bookingRepository.existsByResourceIdAndTimeOverlap(any(), any(), any(), any()))
                .thenReturn(false);
        when(bookingRepository.save(any(Booking.class))).thenReturn(testBooking);
        doNothing().when(notificationService).sendBookingNotification(any(), any());

        // Act
        BookingDTOs.BookingResponse result = bookingService.approveBooking(1L, 1L, null);

        // Assert
        assertNotNull(result);
        assertEquals("APPROVED", result.getStatus());
    }

    @Test
    void approveBooking_WhenNotPending_ShouldThrowConflict() {
        // Arrange
        testBooking.setStatus(Booking.BookingStatus.APPROVED);
        when(bookingRepository.findById(1L)).thenReturn(Optional.of(testBooking));

        // Act & Assert
        assertThrows(ConflictException.class, () -> {
            bookingService.approveBooking(1L, 1L, null);
        });
    }

    @Test
    void cancelBooking_WhenPendingOrApproved_ShouldCancel() {
        // Arrange
        when(bookingRepository.findById(1L)).thenReturn(Optional.of(testBooking));
        when(bookingRepository.save(any(Booking.class))).thenReturn(testBooking);
        doNothing().when(notificationService).sendBookingNotification(any(), any());

        // Act
        assertDoesNotThrow(() -> bookingService.cancelBooking(1L, 1L));

        // Assert
        verify(bookingRepository, times(1)).save(any(Booking.class));
    }
}
