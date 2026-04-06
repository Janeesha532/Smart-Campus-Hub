import React from 'react';

/**
 * PriorityBadge Component - Reusable colored badge for ticket priority.
 */
const PriorityBadge = ({ priority }) => {
  const priorityStyles = {
    LOW: {
      bg: 'bg-gray-100',
      text: 'text-gray-700',
      label: 'Low',
    },
    MEDIUM: {
      bg: 'bg-blue-100',
      text: 'text-blue-700',
      label: 'Medium',
    },
    HIGH: {
      bg: 'bg-orange-100',
      text: 'text-orange-700',
      label: 'High',
    },
    CRITICAL: {
      bg: 'bg-red-100',
      text: 'text-red-700',
      label: 'Critical',
    },
  };

  const style = priorityStyles[priority] || {
    bg: 'bg-gray-100',
    text: 'text-gray-700',
    label: priority,
  };

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${style.bg} ${style.text}`}>
      {style.label}
    </span>
  );
};

export default PriorityBadge;
