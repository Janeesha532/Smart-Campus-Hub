package com.smartcampus.service;

import com.smartcampus.dto.AttachmentResponseDTO;
import org.springframework.core.io.Resource;
import org.springframework.web.multipart.MultipartFile;

/**
 * Service interface for managing ticket attachments.
 * Handles file upload, download, and deletion with security validation.
 */
public interface AttachmentService {

    /**
     * Uploads an attachment to a ticket.
     * Validates file type (jpeg, png, webp), size (max 5MB), and count (max 3).
     *
     * @param ticketId the ID of the ticket
     * @param file the file to upload
     * @param userId the ID of the user uploading
     * @return the attachment metadata as DTO
     * @throws com.smartcampus.exception.TicketNotFoundException if ticket not found
     * @throws com.smartcampus.exception.ForbiddenException if user cannot upload to this ticket
     * @throws com.smartcampus.exception.MaxAttachmentsExceededException if ticket has 3+ attachments
     * @throws com.smartcampus.exception.InvalidFileException if file type or size is invalid
     */
    AttachmentResponseDTO uploadAttachment(Long ticketId, MultipartFile file, Long userId);

    /**
     * Downloads an attachment by its stored filename.
     *
     * @param storedFileName the UUID-based stored filename
     * @return the file as a Spring Resource for streaming
     * @throws com.smartcampus.exception.ResourceNotFoundException if attachment not found
     */
    Resource downloadAttachment(String storedFileName);

    /**
     * Deletes an attachment.
     * Users can only delete attachments they uploaded.
     * Admins can delete any attachment.
     * File is removed from disk and DB record deleted.
     *
     * @param attachmentId the ID of the attachment
     * @param userId the ID of the user requesting deletion
     * @param role the role of the user
     * @throws com.smartcampus.exception.ResourceNotFoundException if attachment not found
     * @throws com.smartcampus.exception.ForbiddenException if user cannot delete this attachment
     */
    void deleteAttachment(Long attachmentId, Long userId, String role);
}
