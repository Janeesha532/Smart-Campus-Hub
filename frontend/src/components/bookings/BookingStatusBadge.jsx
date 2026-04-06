import React from 'react';

/**
 * BookingStatusBadge Component - Reusable colored badge for booking status.
 * Returns a styled pill based on the status value.
 */
const BookingStatusBadge = ({ status }) => {
  // Define color schemes for each status
  const statusStyles = {
    PENDING: {
      bg: 'bg-yellow-100',
      text: 'text-yellow-800',
      label: 'Pending',
    },
    APPROVED: {
      bg: 'bg-green-100',
      text: 'text-green-800',
      label: 'Approved',
    },
    REJECTED: {
      bg: 'bg-red-100',
      text: 'text-red-800',
      label: 'Rejected',
    },
    CANCELLED: {
      bg: 'bg-gray-100',
      text: 'text-gray-800',
      label: 'Cancelled',
    },
  };

  const style = statusStyles[status] || {
    bg: 'bg-gray-100',
    text: 'text-gray-800',
    label: status,
  };

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${style.bg} ${style.text}`}>
      {style.label}
    </span>
  );
};

export default BookingStatusBadge;
