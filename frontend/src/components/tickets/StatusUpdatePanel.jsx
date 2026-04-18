import React, { useState, useCallback } from 'react';
import ticketService from '../../services/ticketService';

/**
 * StatusUpdatePanel Component - Admin/technician panel for updating ticket status.
 * Shows valid next statuses based on current status with required fields for certain transitions.
 */
const StatusUpdatePanel = ({ ticket, onStatusUpdated, userRole = 'USER' }) => {
  const [selectedStatus, setSelectedStatus] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [resolutionNotes, setResolutionNotes] = useState('');
  const [adminReply, setAdminReply] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  // Define valid transitions based on current status
  const getValidTransitions = (currentStatus) => {
    const canReject = userRole === 'ADMIN';
    switch (currentStatus) {
      case 'OPEN':
        return [
          { value: 'IN_PROGRESS', label: 'Start Work (In Progress)' },
          ...(canReject ? [{ value: 'REJECTED', label: 'Reject Ticket' }] : []),
        ];
      case 'IN_PROGRESS':
        return [
          {
            value: 'WAITING_FOR_END_USER_RESPONSE',
            label: 'Waiting for End User Response',
          },
          { value: 'RESOLVED', label: 'Mark Resolved' },
          ...(canReject ? [{ value: 'REJECTED', label: 'Reject Ticket' }] : []),
        ];
      case 'WAITING_FOR_END_USER_RESPONSE':
        return [
          { value: 'IN_PROGRESS', label: 'Resume Work (In Progress)' },
          { value: 'RESOLVED', label: 'Mark Resolved' },
        ];
      case 'RESOLVED':
        return [
          { value: 'CLOSED', label: 'Close Ticket' },
        ];
      case 'CLOSED':
      case 'REJECTED':
      default:
        return [];
    }
  };

  const validTransitions = getValidTransitions(ticket.status);

  const requiresRejectionReason = selectedStatus === 'REJECTED';
  const requiresResolutionNotes = selectedStatus === 'RESOLVED' || selectedStatus === 'CLOSED';
  const requiresUserResponseRequest = selectedStatus === 'WAITING_FOR_END_USER_RESPONSE';
  const showAdminReply = Boolean(selectedStatus);

  const handleSubmit = async () => {
    if (!selectedStatus) return;

    // Validation
    if (requiresRejectionReason && !rejectionReason.trim()) {
      setError('Rejection reason is required');
      return;
    }
    if (requiresUserResponseRequest && !adminReply.trim()) {
      setError('Please describe what information is needed from the user');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const statusData = {
        status: selectedStatus,
        ...(requiresRejectionReason && { reason: rejectionReason.trim() }),
        ...(requiresResolutionNotes && { resolutionNotes: resolutionNotes.trim() }),
        ...(adminReply.trim() && { adminReply: adminReply.trim() }),
      };

      await ticketService.updateTicketStatus(ticket.id, statusData);
      
      // Reset form
      setSelectedStatus('');
      setRejectionReason('');
      setResolutionNotes('');
      setAdminReply('');
      
      onStatusUpdated?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    setSelectedStatus('');
    setRejectionReason('');
    setResolutionNotes('');
    setAdminReply('');
    setError(null);
  };

  // No actions available for CLOSED or REJECTED tickets
  if (validTransitions.length === 0) {
    return (
      <div className="bg-gray-50 rounded-lg p-4">
        <h3 className="text-sm font-medium text-gray-700 mb-2">Status Actions</h3>
        <p className="text-sm text-gray-500">No further status changes available for this ticket.</p>
      </div>
    );
  }

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4">
      <h3 className="text-sm font-medium text-gray-900 mb-3">Update Status</h3>

      {error && (
        <div className="mb-3 p-2 bg-red-50 border border-red-200 rounded text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Status Dropdown */}
      <div className="mb-3">
        <label className="block text-xs font-medium text-gray-700 mb-1">
          New Status
        </label>
        <select
          value={selectedStatus}
          onChange={(e) => {
            setSelectedStatus(e.target.value);
            setError(null);
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Select new status...</option>
          {validTransitions.map((transition) => (
            <option key={transition.value} value={transition.value}>
              {transition.label}
            </option>
          ))}
        </select>
      </div>

      {/* Rejection Reason Input */}
      {requiresRejectionReason && (
        <div className="mb-3">
          <label className="block text-xs font-medium text-gray-700 mb-1">
            Rejection Reason <span className="text-red-500">*</span>
          </label>
          <textarea
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            placeholder="Explain why this ticket is being rejected..."
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
          />
        </div>
      )}

      {/* Resolution Notes Input */}
      {requiresResolutionNotes && (
        <div className="mb-3">
          <label className="block text-xs font-medium text-gray-700 mb-1">
            Resolution Notes
          </label>
          <textarea
            value={resolutionNotes}
            onChange={(e) => setResolutionNotes(e.target.value)}
            placeholder="Describe how the issue was resolved..."
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
          />
        </div>
      )}

      {/* Admin Reply/Comment Input */}
      {showAdminReply && (
        <div className="mb-3">
          <label className="block text-xs font-medium text-gray-700 mb-1">
            Reply to User{' '}
            <span className="text-gray-400 font-normal">
              {requiresUserResponseRequest ? '(required for waiting status)' : '(optional)'}
            </span>
          </label>
          <textarea
            value={adminReply}
            onChange={(e) => setAdminReply(e.target.value)}
            placeholder="Add a message to notify the user about this status change..."
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
          />
          <p className="mt-1 text-xs text-gray-500">
            This will be sent as a notification to the user who reported the ticket.
          </p>
        </div>
      )}

      {/* Action Buttons */}
      {selectedStatus && (
        <div className="flex gap-2">
          <button
            onClick={handleCancel}
            disabled={isSubmitting}
            className="flex-1 px-3 py-2 text-sm text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className={`flex-1 px-3 py-2 text-sm text-white rounded-md ${
              isSubmitting 
                ? 'bg-blue-400 cursor-not-allowed' 
                : 'bg-blue-600 hover:bg-blue-700'
            }`}
          >
            {isSubmitting ? 'Updating...' : 'Confirm'}
          </button>
        </div>
      )}
    </div>
  );
};

export default StatusUpdatePanel;
