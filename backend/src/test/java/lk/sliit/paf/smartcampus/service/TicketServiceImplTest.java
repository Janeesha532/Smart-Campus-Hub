package lk.sliit.paf.smartcampus.service;

import com.smartcampus.dto.TicketAssignDTO;
import com.smartcampus.dto.TicketRequestDTO;
import com.smartcampus.dto.TicketResponseDTO;
import com.smartcampus.dto.TicketStatusUpdateDTO;
import com.smartcampus.entity.Resource;
import com.smartcampus.entity.Ticket;
import com.smartcampus.entity.TicketCategory;
import com.smartcampus.entity.TicketPriority;
import com.smartcampus.entity.TicketStatus;
import com.smartcampus.entity.User;
import com.smartcampus.exception.ForbiddenException;
import com.smartcampus.exception.InvalidStatusTransitionException;
import com.smartcampus.exception.ResourceNotFoundException;
import com.smartcampus.exception.TicketNotFoundException;
import com.smartcampus.repository.CommentRepository;
import com.smartcampus.repository.ResourceRepository;
import com.smartcampus.repository.TicketAttachmentRepository;
import com.smartcampus.repository.TicketRepository;
import com.smartcampus.repository.UserRepository;
import com.smartcampus.service.impl.TicketServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;

import java.util.Arrays;
import java.util.Collections;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.Mockito.*;

/**
 * Unit tests for TicketServiceImpl.
 */
@ExtendWith(MockitoExtension.class)
class TicketServiceImplTest {

    @Mock
    private TicketRepository ticketRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private ResourceRepository resourceRepository;

    @Mock
    private TicketAttachmentRepository attachmentRepository;

    @Mock
    private CommentRepository commentRepository;

    @InjectMocks
    private TicketServiceImpl ticketService;

    private User testUser;
    private User testTechnician;
    private Resource testResource;
    private Ticket testTicket;

    @BeforeEach
    void setUp() {
        testUser = User.builder()
                .id(1L)
                .name("Test User")
                .email("test@example.com")
                .build();

        testTechnician = User.builder()
                .id(2L)
                .name("Test Technician")
                .email("tech@example.com")
                .build();

        testResource = Resource.builder()
                .id(1L)
                .name("Test Resource")
                .build();

        testTicket = Ticket.builder()
                .id(1L)
                .title("Test Ticket")
                .description("Test Description")
                .category(TicketCategory.ELECTRICAL)
                .priority(TicketPriority.HIGH)
                .status(TicketStatus.OPEN)
                .location("Block A, Room 101")
                .resource(testResource)
                .reportedBy(testUser)
                .assignedTo(null)
                .attachments(Collections.emptyList())
                .build();
    }

    @Test
    void createTicket_success() {
        // Given
        TicketRequestDTO dto = new TicketRequestDTO();
        dto.setTitle("New Ticket");
        dto.setCategory("ELECTRICAL");
        dto.setDescription("Something is broken");
        dto.setPriority("HIGH");
        dto.setLocation("Block B, Room 202");
        dto.setResourceId(1L);

        Ticket newTicket = Ticket.builder()
                .id(2L)
                .title(dto.getTitle())
                .category(TicketCategory.ELECTRICAL)
                .description(dto.getDescription())
                .priority(TicketPriority.HIGH)
                .status(TicketStatus.OPEN)
                .location(dto.getLocation())
                .resource(testResource)
                .reportedBy(testUser)
                .build();

        when(userRepository.findById(1L)).thenReturn(Optional.of(testUser));
        when(resourceRepository.findById(1L)).thenReturn(Optional.of(testResource));
        when(ticketRepository.save(any(Ticket.class))).thenReturn(newTicket);

        // When
        TicketResponseDTO result = ticketService.createTicket(dto, 1L);

        // Then
        assertNotNull(result);
        assertEquals("New Ticket", result.getTitle());
        assertEquals("ELECTRICAL", result.getCategory());
        assertEquals("OPEN", result.getStatus());
        verify(ticketRepository).save(any(Ticket.class));
    }

    @Test
    void createTicket_resourceNotFound_throwsException() {
        // Given
        TicketRequestDTO dto = new TicketRequestDTO();
        dto.setTitle("New Ticket");
        dto.setCategory("ELECTRICAL");
        dto.setDescription("Something is broken");
        dto.setPriority("HIGH");
        dto.setLocation("Block B, Room 202");
        dto.setResourceId(999L);

        when(userRepository.findById(1L)).thenReturn(Optional.of(testUser));
        when(resourceRepository.findById(999L)).thenReturn(Optional.empty());

        // When & Then
        assertThrows(ResourceNotFoundException.class, () -> {
            ticketService.createTicket(dto, 1L);
        });
    }

    @Test
    void updateTicketStatus_openToInProgress_success() {
        // Given
        TicketStatusUpdateDTO dto = new TicketStatusUpdateDTO();
        dto.setStatus("IN_PROGRESS");

        when(ticketRepository.findById(1L)).thenReturn(Optional.of(testTicket));
        when(ticketRepository.save(any(Ticket.class))).thenReturn(testTicket);

        // When
        TicketResponseDTO result = ticketService.updateTicketStatus(1L, dto, 2L, "ADMIN");

        // Then
        assertNotNull(result);
        verify(ticketRepository).save(any(Ticket.class));
    }

    @Test
    void updateTicketStatus_illegalTransition_throwsException() {
        // Given - trying to skip from OPEN to CLOSED
        testTicket.setStatus(TicketStatus.OPEN);
        TicketStatusUpdateDTO dto = new TicketStatusUpdateDTO();
        dto.setStatus("CLOSED");

        when(ticketRepository.findById(1L)).thenReturn(Optional.of(testTicket));

        // When & Then
        assertThrows(InvalidStatusTransitionException.class, () -> {
            ticketService.updateTicketStatus(1L, dto, 2L, "ADMIN");
        });
    }

    @Test
    void updateTicketStatus_rejectWithoutReason_throwsException() {
        // Given
        testTicket.setStatus(TicketStatus.OPEN);
        TicketStatusUpdateDTO dto = new TicketStatusUpdateDTO();
        dto.setStatus("REJECTED");
        // No reason provided

        when(ticketRepository.findById(1L)).thenReturn(Optional.of(testTicket));

        // When & Then
        assertThrows(InvalidStatusTransitionException.class, () -> {
            ticketService.updateTicketStatus(1L, dto, 2L, "ADMIN");
        });
    }

    @Test
    void deleteTicket_userDeletesOwnOpenTicket_success() {
        // Given
        testTicket.setStatus(TicketStatus.OPEN);
        when(ticketRepository.findById(1L)).thenReturn(Optional.of(testTicket));
        when(attachmentRepository.findByTicketId(1L)).thenReturn(Collections.emptyList());

        // When
        ticketService.deleteTicket(1L, 1L, "USER");

        // Then
        verify(ticketRepository).delete(testTicket);
    }

    @Test
    void deleteTicket_userDeletesOtherTicket_throwsForbidden() {
        // Given
        User otherUser = User.builder().id(99L).name("Other User").build();
        testTicket.setReportedBy(otherUser);
        when(ticketRepository.findById(1L)).thenReturn(Optional.of(testTicket));

        // When & Then
        assertThrows(ForbiddenException.class, () -> {
            ticketService.deleteTicket(1L, 1L, "USER");
        });
    }

    @Test
    void deleteTicket_userDeletesNonOpenTicket_throwsForbidden() {
        // Given
        testTicket.setStatus(TicketStatus.IN_PROGRESS);
        when(ticketRepository.findById(1L)).thenReturn(Optional.of(testTicket));

        // When & Then
        assertThrows(ForbiddenException.class, () -> {
            ticketService.deleteTicket(1L, 1L, "USER");
        });
    }

    @Test
    void getTicketById_ownerCanViewOwnTicket() {
        // Given
        when(ticketRepository.findById(1L)).thenReturn(Optional.of(testTicket));

        // When
        TicketResponseDTO result = ticketService.getTicketById(1L, 1L, "USER");

        // Then
        assertNotNull(result);
        assertEquals(1L, result.getId());
    }

    @Test
    void getTicketById_otherUserCannotView() {
        // Given
        when(ticketRepository.findById(1L)).thenReturn(Optional.of(testTicket));

        // When & Then
        assertThrows(ForbiddenException.class, () -> {
            ticketService.getTicketById(1L, 99L, "USER");
        });
    }

    @Test
    void assignTechnician_success() {
        // Given
        TicketAssignDTO dto = new TicketAssignDTO();
        dto.setTechnicianId(2L);

        when(ticketRepository.findById(1L)).thenReturn(Optional.of(testTicket));
        when(userRepository.findById(2L)).thenReturn(Optional.of(testTechnician));
        when(ticketRepository.save(any(Ticket.class))).thenReturn(testTicket);

        // When
        TicketResponseDTO result = ticketService.assignTechnician(1L, dto, 1L);

        // Then
        assertNotNull(result);
        verify(ticketRepository).save(any(Ticket.class));
    }

    @Test
    void getMyTickets_success() {
        // Given
        Page<Ticket> ticketPage = new PageImpl<>(Arrays.asList(testTicket));
        when(ticketRepository.findByReportedByIdOrderByCreatedAtDesc(anyLong(), any(Pageable.class)))
                .thenReturn(ticketPage);

        // When
        Page<TicketResponseDTO> result = ticketService.getMyTickets(1L, 0, 10);

        // Then
        assertNotNull(result);
        assertEquals(1, result.getTotalElements());
    }

    @Test
    void getAssignedTickets_success() {
        // Given
        testTicket.setAssignedTo(testTechnician);
        Page<Ticket> ticketPage = new PageImpl<>(Arrays.asList(testTicket));
        when(ticketRepository.findByAssignedToIdOrderByCreatedAtDesc(anyLong(), any(Pageable.class)))
                .thenReturn(ticketPage);

        // When
        Page<TicketResponseDTO> result = ticketService.getAssignedTickets(2L, 0, 10);

        // Then
        assertNotNull(result);
        assertEquals(1, result.getTotalElements());
    }

    @Test
    void getAllTickets_withFilters_success() {
        // Given
        Page<Ticket> ticketPage = new PageImpl<>(Arrays.asList(testTicket));
        when(ticketRepository.findAll(any(Specification.class), any(Pageable.class)))
                .thenReturn(ticketPage);

        // When
        Page<TicketResponseDTO> result = ticketService.getAllTickets(
                "OPEN", "ELECTRICAL", "HIGH", "Block", 1L, 0, 10);

        // Then
        assertNotNull(result);
        assertEquals(1, result.getTotalElements());
    }
}
