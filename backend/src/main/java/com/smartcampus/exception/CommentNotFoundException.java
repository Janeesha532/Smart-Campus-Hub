package com.smartcampus.exception;

/**
 * Exception thrown when a comment cannot be found.
 */
public class CommentNotFoundException extends RuntimeException {

    public CommentNotFoundException(String message) {
        super(message);
    }

    public CommentNotFoundException(Long id) {
        super("Comment not found with id: " + id);
    }
}
