package com.smartcampus.exception;

/**
 * Exception thrown when a ticket exceeds the maximum number of attachments (3).
 */
public class MaxAttachmentsExceededException extends RuntimeException {

    public MaxAttachmentsExceededException(String message) {
        super(message);
    }

    public MaxAttachmentsExceededException() {
        super("A ticket can have a maximum of 3 attachments");
    }
}
