import React, { useState } from 'react';
import bookingService from '../../services/bookingService';

/**
 * RejectModal Component - Modal for rejecting a booking with a reason.
 * Includes validation to ensure reason is provided before confirming.
 */
const RejectModal = ({ booking, isOpen, onClose, onRejected }) => {
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  /**
   * Validates and submits the rejection.
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate reason is not empty
    if (!reason.trim()) {
      setError('Please provide a rejection reason');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      await bookingService.rejectBooking(booking.id, reason.trim());
      setReason('');
      onRejected?.();
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to reject booking');
    } finally {
      setIsSubmitting(false);
    }
  };

  /**
   * Handles modal cancellation.
   */
  const handleCancel = () => {
    setReason('');
    setError('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black bg-opacity-50 transition-opacity" onClick={handleCancel} />

      {/* Modal */}
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative bg-white rounded-lg shadow-xl max-w-md w-full p-6">
          {/* Header */}
          <div className="flex items-center mb-4">
            <div className="flex-shrink-0 w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
              <svg className="h-6 w-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-medium text-gray-900">Reject Booking</h3>
              <p className="text-sm text-gray-500">Booking #{booking?.id} - {booking?.resourceName}</p>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <label htmlFor="reason" className="block text-sm font-medium text-gray-700 mb-2">
                Rejection Reason <span className="text-red-500">*</span>
              </label>
              <textarea
                id="reason"
                rows={4}
                value={reason}
                onChange={(e) => {
                  setReason(e.target.value);
                  if (e.target.value.trim()) setError('');
                }}
                placeholder="Please explain why this booking is being rejected..."
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 resize-none ${
                  error ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
            </div>

            {/* Actions */}
            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={handleCancel}
                disabled={isSubmitting}
                className="px-4 py-2 text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting || !reason.trim()}
                className={`px-4 py-2 text-white rounded-md ${
                  isSubmitting || !reason.trim()
                    ? 'bg-red-400 cursor-not-allowed'
                    : 'bg-red-600 hover:bg-red-700'
                }`}
              >
                {isSubmitting ? 'Rejecting...' : 'Confirm Reject'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default RejectModal;
