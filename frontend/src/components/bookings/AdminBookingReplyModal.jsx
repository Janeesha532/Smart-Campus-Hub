import React, { useState } from 'react';
import bookingService from '../../services/bookingService';

/**
 * Modal for admins to send a message to the booking requester (notification + stored on booking).
 */
const AdminBookingReplyModal = ({ booking, isOpen, onClose, onSent }) => {
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen || !booking) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!message.trim()) {
      setError('Please enter a message');
      return;
    }
    setIsSubmitting(true);
    setError('');
    try {
      await bookingService.addAdminBookingMessage(booking.id, message.trim());
      setMessage('');
      onSent?.();
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to send message');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    setMessage('');
    setError('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="fixed inset-0 bg-black bg-opacity-50 transition-opacity" onClick={handleCancel} />
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative bg-white rounded-lg shadow-xl max-w-md w-full p-6">
          <div className="mb-4">
            <h3 className="text-lg font-medium text-gray-900">Message user</h3>
            <p className="text-sm text-gray-500">
              Booking #{booking.id} · {booking.resourceName} · {booking.userName}
            </p>
            <p className="text-xs text-gray-400 mt-1">
              The requester gets a notification and will see this on their booking.
            </p>
          </div>
          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <label htmlFor="admin-msg" className="block text-sm font-medium text-gray-700 mb-2">
                Message
              </label>
              <textarea
                id="admin-msg"
                rows={4}
                value={message}
                maxLength={500}
                onChange={(e) => {
                  setMessage(e.target.value);
                  if (e.target.value.trim()) setError('');
                }}
                placeholder="e.g. We need a different time slot…"
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none ${
                  error ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
            </div>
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
                disabled={isSubmitting || !message.trim()}
                className={`px-4 py-2 text-white rounded-md ${
                  isSubmitting || !message.trim()
                    ? 'bg-indigo-400 cursor-not-allowed'
                    : 'bg-indigo-600 hover:bg-indigo-700'
                }`}
              >
                {isSubmitting ? 'Sending…' : 'Send'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AdminBookingReplyModal;
