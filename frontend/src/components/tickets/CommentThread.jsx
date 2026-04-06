import React, { useState } from 'react';
import ticketService from '../../services/ticketService';

/**
 * CommentThread Component - Displays and manages comments on a ticket.
 * Includes add, edit, and delete functionality with proper permissions.
 */
const CommentThread = ({ ticketId, comments, onCommentAdded, onCommentUpdated, onCommentDeleted }) => {
  const [newComment, setNewComment] = useState('');
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editContent, setEditContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const MAX_COMMENT_LENGTH = 1000;

  // Get current user ID from localStorage/token
  const getCurrentUserId = () => {
    // This is a simplified approach - in production, decode from JWT
    // For now, we'll rely on the backend to enforce permissions
    return null;
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) {
      setError('Comment cannot be empty');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const comment = await ticketService.addComment(ticketId, newComment.trim());
      setNewComment('');
      onCommentAdded?.(comment);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditClick = (comment) => {
    setEditingCommentId(comment.id);
    setEditContent(comment.content);
    setError(null);
  };

  const handleEditCancel = () => {
    setEditingCommentId(null);
    setEditContent('');
    setError(null);
  };

  const handleEditSave = async (commentId) => {
    if (!editContent.trim()) {
      setError('Comment cannot be empty');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const updated = await ticketService.editComment(commentId, editContent.trim());
      setEditingCommentId(null);
      setEditContent('');
      onCommentUpdated?.(updated);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (commentId) => {
    if (!window.confirm('Are you sure you want to delete this comment?')) {
      return;
    }

    try {
      await ticketService.deleteComment(commentId);
      onCommentDeleted?.(commentId);
    } catch (err) {
      setError(err.message);
    }
  };

  // Check if current user can edit/delete (simplified - backend enforces actual permissions)
  const canManageComment = (comment) => {
    // In production, compare with decoded JWT user ID
    // For now, show buttons and let backend enforce
    return true;
  };

  return (
    <div className="space-y-4">
      {/* Error Display */}
      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-md">
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}

      {/* Comments List */}
      <div className="space-y-4">
        {comments.length === 0 ? (
          <p className="text-gray-500 text-sm italic">No comments yet. Be the first to add a comment.</p>
        ) : (
          comments.map((comment) => (
            <div key={comment.id} className="bg-gray-50 rounded-lg p-4">
              {/* Comment Header */}
              <div className="flex justify-between items-start mb-2">
                <div className="flex items-center space-x-2">
                  <span className="font-medium text-sm text-gray-900">{comment.authorName}</span>
                  {comment.authorRole && (
                    <span className="text-xs px-2 py-0.5 bg-blue-100 text-blue-700 rounded">
                      {comment.authorRole}
                    </span>
                  )}
                  {comment.edited && (
                    <span className="text-xs text-gray-500">(edited)</span>
                  )}
                </div>
                <span className="text-xs text-gray-500">{formatDate(comment.createdAt)}</span>
              </div>

              {/* Comment Content */}
              {editingCommentId === comment.id ? (
                <div className="space-y-2">
                  <textarea
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    maxLength={MAX_COMMENT_LENGTH}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  />
                  <div className="flex justify-end space-x-2">
                    <button
                      onClick={handleEditCancel}
                      disabled={isSubmitting}
                      className="px-3 py-1 text-xs text-gray-600 hover:text-gray-800"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => handleEditSave(comment.id)}
                      disabled={isSubmitting || !editContent.trim()}
                      className="px-3 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
                    >
                      {isSubmitting ? 'Saving...' : 'Save'}
                    </button>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-gray-700 whitespace-pre-wrap">{comment.content}</p>
              )}

              {/* Comment Actions */}
              {editingCommentId !== comment.id && canManageComment(comment) && (
                <div className="mt-2 flex space-x-3">
                  <button
                    onClick={() => handleEditClick(comment)}
                    className="text-xs text-blue-600 hover:text-blue-800"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(comment.id)}
                    className="text-xs text-red-600 hover:text-red-800"
                  >
                    Delete
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Add Comment Form */}
      <form onSubmit={handleAddComment} className="mt-6">
        <div className="border border-gray-300 rounded-lg p-3">
          <textarea
            value={newComment}
            onChange={(e) => {
              setNewComment(e.target.value);
              if (e.target.value.trim()) setError(null);
            }}
            placeholder="Add a comment..."
            maxLength={MAX_COMMENT_LENGTH}
            rows={3}
            className="w-full resize-none border-0 focus:ring-0 text-sm"
          />
          <div className="flex justify-between items-center mt-2 pt-2 border-t border-gray-100">
            <span className={`text-xs ${newComment.length > MAX_COMMENT_LENGTH * 0.9 ? 'text-orange-500' : 'text-gray-500'}`}>
              {newComment.length}/{MAX_COMMENT_LENGTH}
            </span>
            <button
              type="submit"
              disabled={isSubmitting || !newComment.trim()}
              className={`px-4 py-1.5 text-sm text-white rounded-md ${
                isSubmitting || !newComment.trim()
                  ? 'bg-blue-400 cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-700'
              }`}
            >
              {isSubmitting ? 'Posting...' : 'Post Comment'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default CommentThread;
