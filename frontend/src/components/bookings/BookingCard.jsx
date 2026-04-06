import React, { useState } from 'react';
import BookingStatusBadge from './BookingStatusBadge';
import bookingService from '../../services/bookingService';

/**
 * BookingCard Component - Displays a single booking with cancel functionality.
 * Used in MyBookingsPage for showing user's bookings.
 */
const BookingCard = ({ booking, onCancel }) => {
  const [isCancelling, setIsCancelling] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState(null);

  // Determine if booking can be cancelled
  const canCancel = booking.status === 'PENDING' || booking.status === 'APPROVED';

  /**
   * Handles the cancel button click - shows confirmation dialog.
   */
  const handleCancelClick = () => {
    setShowConfirm(true);
    setError(null);
  };

  /**
   * Confirms the cancellation and calls the API.
   */
  const handleConfirmCancel = async () => {
    setIsCancelling(true);
    setError(null);
    try {
      await bookingService.cancelBooking(booking.id);
      setShowConfirm(false);
      onCancel?.(); // Refresh the parent list
    } catch (err) {
      setError(err.message);
    } finally {
      setIsCancelling(false);
    }
  };

  /**
   * Cancels the cancellation dialog.
   */
  const handleCancelDialog = () => {
    setShowConfirm(false);
    setError(null);
  };

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
      <div className="p-5">
        {/* Header with status */}
        <div className="flex justify-between items-start mb-3">
          <h3 className="text-lg font-semibold text-gray-900">{booking.resourceName}</h3>
          <BookingStatusBadge status={booking.status} />
        </div>

        {/* Location */}
        <p className="text-sm text-gray-600 mb-3">{booking.resourceLocation}</p>

        {/* Date and Time */}
        <div className="flex items-center text-sm text-gray-700 mb-2">
          <svg className="h-4 w-4 mr-2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <span>{booking.date}</span>
        </div>

        <div className="flex items-center text-sm text-gray-700 mb-3">
          <svg className="h-4 w-4 mr-2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span>{booking.startTime} - {booking.endTime}</span>
        </div>

        {/* Purpose */}
        <p className="text-sm text-gray-700 mb-2">
          <span className="font-medium">Purpose:</span> {booking.purpose}
        </p>

        {/* Attendees */}
        {booking.expectedAttendees && (
          <p className="text-sm text-gray-700 mb-3">
            <span className="font-medium">Attendees:</span> {booking.expectedAttendees}
          </p>
        )}

        {/* Rejection Reason (only for rejected bookings) */}
        {booking.status === 'REJECTED' && booking.rejectionReason && (
          <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-md">
            <p className="text-sm text-red-700">
              <span className="font-medium">Rejection Reason:</span> {booking.rejectionReason}
            </p>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mt-3 p-2 bg-red-50 border border-red-200 rounded">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        {/* Cancel Button */}
        {canCancel && (
          <div className="mt-4">
            {!showConfirm ? (
              <button
                onClick={handleCancelClick}
                className="w-full px-4 py-2 border border-red-300 text-red-600 rounded-md hover:bg-red-50 transition-colors"
              >
                Cancel Booking
              </button>
            ) : (
              <div className="space-y-2">
                <p className="text-sm text-gray-600">Are you sure you want to cancel this booking?</p>
                <div className="flex space-x-2">
                  <button
                    onClick={handleCancelDialog}
                    disabled={isCancelling}
                    className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
                  >
                    Keep Booking
                  </button>
                  <button
                    onClick={handleConfirmCancel}
                    disabled={isCancelling}
                    className={`flex-1 px-4 py-2 text-white rounded-md ${
                      isCancelling ? 'bg-red-400' : 'bg-red-600 hover:bg-red-700'
                    }`}
                  >
                    {isCancelling ? 'Cancelling...' : 'Yes, Cancel'}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default BookingCard;
