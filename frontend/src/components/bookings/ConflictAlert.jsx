import React from 'react';

/**
 * ConflictAlert Component - Prominent alert for booking conflicts.
 * Displayed when a 409 Conflict response is received from the API.
 */
const ConflictAlert = ({ message, onDismiss }) => {
  return (
    <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-r-lg mb-6">
      <div className="flex">
        <div className="flex-shrink-0">
          <svg className="h-5 w-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <div className="ml-3 flex-1">
          <h3 className="text-sm font-medium text-red-800">Booking Conflict</h3>
          <div className="mt-2 text-sm text-red-700">
            <p>{message || 'This resource is already booked for that time. Please choose a different time or resource.'}</p>
          </div>
          {onDismiss && (
            <div className="mt-3">
              <button
                onClick={onDismiss}
                className="text-sm text-red-800 font-medium hover:text-red-900 underline"
              >
                Dismiss
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ConflictAlert;
