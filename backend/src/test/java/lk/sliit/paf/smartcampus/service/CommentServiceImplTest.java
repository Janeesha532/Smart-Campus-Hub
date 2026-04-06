package lk.sliit.paf.smartcampus.service;

import com.smartcampus.dto.CommentRequestDTO;
import com.smartcampus.dto.CommentResponseDTO;
import com.smartcampus.entity.Comment;
import com.smartcampus.entity.Ticket;
import com.smartcampus.entity.TicketStatus;
import com.smartcampus.entity.User;
import com.smartcampus.exception.CommentNotFoundException;
import com.smartcampus.exception.ForbiddenException;
import com.smartcampus.exception.TicketNotFoundException;
import com.smartcampus.repository.CommentRepository;
import com.smartcampus.repository.TicketRepository;
import com.smartcampus.repository.UserRepository;
import com.smartcampus.service.impl.CommentServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;

import java.util.Arrays;
import java.util.Collections;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

/**
 * Unit tests for CommentServiceImpl.
 */
@ExtendWith(MockitoExtension.class)
class CommentServiceImplTest {

    @Mock
    private CommentRepository commentRepository;

    @Mock
    private TicketRepository ticketRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private CommentServiceImpl commentService;

    private User testUser;
    private User otherUser;
    private User adminUser;
    private Ticket testTicket;
    private Comment testComment;

    @BeforeEach
    void setUp() {
        testUser = User.builder()
                .id(1L)
                .name("Test User")
                .email("test@example.com")
                .build();

        otherUser = User.builder()
                .id(2L)
                .name("Other User")
                .email("other@example.com")
                .build();

        adminUser = User.builder()
                .id(3L)
                .name("Admin User")
                .email("admin@example.com")
                .build();

        testTicket = Ticket.builder()
                .id(1L)
                .title("Test Ticket")
                .reportedBy(testUser)
                .status(TicketStatus.OPEN)
                .build();

        testComment = Comment.builder()
                .id(1L)
                .content("Test comment content")
                .ticket(testTicket)
                .author(testUser)
                .edited(false)
                .build();
    }

    @Test
    void addComment_byOwner_success() {
        // Given
        CommentRequestDTO dto = new CommentRequestDTO();
        dto.setContent("This is a new comment");

        Comment savedComment = Comment.builder()
                .id(2L)
                .content(dto.getContent())
                .ticket(testTicket)
                .author(testUser)
                .edited(false)
                .build();

        when(ticketRepository.findById(1L)).thenReturn(Optional.of(testTicket));
        when(userRepository.findById(1L)).thenReturn(Optional.of(testUser));
        when(commentRepository.save(any(Comment.class))).thenReturn(savedComment);

        // When
        CommentResponseDTO result = commentService.addComment(1L, dto, 1L);

        // Then
        assertNotNull(result);
        assertEquals("This is a new comment", result.getContent());
        assertFalse(result.getEdited());
        verify(commentRepository).save(any(Comment.class));
    }

    @Test
    void addComment_ticketNotFound_throwsException() {
        // Given
        CommentRequestDTO dto = new CommentRequestDTO();
        dto.setContent("Test comment");

        when(ticketRepository.findById(999L)).thenReturn(Optional.empty());

        // When & Then
        assertThrows(TicketNotFoundException.class, () -> {
            commentService.addComment(999L, dto, 1L);
        });
    }

    @Test
    void editComment_byAuthor_success() {
        // Given
        CommentRequestDTO dto = new CommentRequestDTO();
        dto.setContent("Updated comment content");

        when(commentRepository.findById(1L)).thenReturn(Optional.of(testComment));
        when(commentRepository.save(any(Comment.class))).thenAnswer(i -> i.getArgument(0));

        // When
        CommentResponseDTO result = commentService.editComment(1L, dto, 1L);

        // Then
        assertNotNull(result);
        assertEquals("Updated comment content", result.getContent());
        assertTrue(result.getEdited());
        verify(commentRepository).save(any(Comment.class));
    }

    @Test
    void editComment_byNonAuthor_throwsForbidden() {
        // Given
        CommentRequestDTO dto = new CommentRequestDTO();
        dto.setContent("Updated content");

        when(commentRepository.findById(1L)).thenReturn(Optional.of(testComment));

        // When & Then
        ForbiddenException exception = assertThrows(ForbiddenException.class, () -> {
            commentService.editComment(1L, dto, 2L); // otherUser trying to edit testUser's comment
        });
        assertEquals("You can only edit your own comments", exception.getMessage());
    }

    @Test
    void editComment_notFound_throwsException() {
        // Given
        CommentRequestDTO dto = new CommentRequestDTO();
        dto.setContent("Updated content");

        when(commentRepository.findById(999L)).thenReturn(Optional.empty());

        // When & Then
        assertThrows(CommentNotFoundException.class, () -> {
            commentService.editComment(999L, dto, 1L);
        });
    }

    @Test
    void deleteComment_byAdmin_success() {
        // Given
        // Comment by testUser, deleted by adminUser
        when(commentRepository.findById(1L)).thenReturn(Optional.of(testComment));

        // When
        assertDoesNotThrow(() -> {
            commentService.deleteComment(1L, 3L, "ADMIN");
        });

        // Then
        verify(commentRepository).delete(testComment);
    }

    @Test
    void deleteComment_byAuthor_success() {
        // Given
        when(commentRepository.findById(1L)).thenReturn(Optional.of(testComment));

        // When
        assertDoesNotThrow(() -> {
            commentService.deleteComment(1L, 1L, "USER");
        });

        // Then
        verify(commentRepository).delete(testComment);
    }

    @Test
    void deleteComment_byNonAuthor_throwsForbidden() {
        // Given
        when(commentRepository.findById(1L)).thenReturn(Optional.of(testComment));

        // When & Then
        ForbiddenException exception = assertThrows(ForbiddenException.class, () -> {
            commentService.deleteComment(1L, 2L, "USER"); // otherUser trying to delete testUser's comment
        });
        assertEquals("You can only delete your own comments", exception.getMessage());
    }

    @Test
    void deleteComment_notFound_throwsException() {
        // Given
        when(commentRepository.findById(999L)).thenReturn(Optional.empty());

        // When & Then
        assertThrows(CommentNotFoundException.class, () -> {
            commentService.deleteComment(999L, 1L, "USER");
        });
    }

    @Test
    void getCommentsByTicket_success() {
        // Given
        Comment comment1 = Comment.builder()
                .id(1L)
                .content("First comment")
                .ticket(testTicket)
                .author(testUser)
                .edited(false)
                .build();

        Comment comment2 = Comment.builder()
                .id(2L)
                .content("Second comment")
                .ticket(testTicket)
                .author(otherUser)
                .edited(false)
                .build();

        Page<Comment> commentPage = new PageImpl<>(Arrays.asList(comment1, comment2));
        when(commentRepository.findByTicketIdOrderByCreatedAtAsc(eq(1L), any(Pageable.class)))
                .thenReturn(commentPage);

        // When
        Page<CommentResponseDTO> result = commentService.getCommentsByTicket(1L, 0, 10);

        // Then
        assertNotNull(result);
        assertEquals(2, result.getTotalElements());
    }

    @Test
    void getCommentsByTicket_empty() {
        // Given
        Page<Comment> emptyPage = new PageImpl<>(Collections.emptyList());
        when(commentRepository.findByTicketIdOrderByCreatedAtAsc(eq(1L), any(Pageable.class)))
                .thenReturn(emptyPage);

        // When
        Page<CommentResponseDTO> result = commentService.getCommentsByTicket(1L, 0, 10);

        // Then
        assertNotNull(result);
        assertEquals(0, result.getTotalElements());
    }

    @Test
    void addComment_trimsContent() {
        // Given
        CommentRequestDTO dto = new CommentRequestDTO();
        dto.setContent("  Trimmed comment  ");

        when(ticketRepository.findById(1L)).thenReturn(Optional.of(testTicket));
        when(userRepository.findById(1L)).thenReturn(Optional.of(testUser));
        when(commentRepository.save(any(Comment.class))).thenAnswer(i -> {
            Comment comment = i.getArgument(0);
            comment.setId(2L);
            return comment;
        });

        // When
        commentService.addComment(1L, dto, 1L);

        // Then - verify the trimmed content was saved
        verify(commentRepository).save(argThat(comment -> 
            comment.getContent().equals("Trimmed comment")
        ));
    }
}
