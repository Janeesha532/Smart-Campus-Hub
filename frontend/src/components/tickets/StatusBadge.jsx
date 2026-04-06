import React from 'react';

/**
 * TicketStatusBadge Component - Reusable colored badge for ticket status.
 */
const TicketStatusBadge = ({ status }) => {
  const statusStyles = {
    OPEN: {
      bg: 'bg-blue-100',
      text: 'text-blue-800',
      label: 'Open',
    },
    IN_PROGRESS: {
      bg: 'bg-yellow-100',
      text: 'text-yellow-800',
      label: 'In Progress',
    },
    RESOLVED: {
      bg: 'bg-green-100',
      text: 'text-green-800',
      label: 'Resolved',
    },
    CLOSED: {
      bg: 'bg-gray-100',
      text: 'text-gray-800',
      label: 'Closed',
    },
    REJECTED: {
      bg: 'bg-red-100',
      text: 'text-red-800',
      label: 'Rejected',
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

export default TicketStatusBadge;
