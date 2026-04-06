import React from 'react';

/**
 * CategoryBadge Component - Reusable colored badge for ticket category.
 */
const CategoryBadge = ({ category }) => {
  const categoryStyles = {
    ELECTRICAL: {
      bg: 'bg-yellow-50',
      text: 'text-yellow-700',
      border: 'border-yellow-200',
      label: 'Electrical',
    },
    PLUMBING: {
      bg: 'bg-cyan-50',
      text: 'text-cyan-700',
      border: 'border-cyan-200',
      label: 'Plumbing',
    },
    IT_EQUIPMENT: {
      bg: 'bg-purple-50',
      text: 'text-purple-700',
      border: 'border-purple-200',
      label: 'IT Equipment',
    },
    FURNITURE: {
      bg: 'bg-amber-50',
      text: 'text-amber-700',
      border: 'border-amber-200',
      label: 'Furniture',
    },
    CLEANLINESS: {
      bg: 'bg-green-50',
      text: 'text-green-700',
      border: 'border-green-200',
      label: 'Cleanliness',
    },
    OTHER: {
      bg: 'bg-gray-50',
      text: 'text-gray-700',
      border: 'border-gray-200',
      label: 'Other',
    },
  };

  const style = categoryStyles[category] || {
    bg: 'bg-gray-50',
    text: 'text-gray-700',
    border: 'border-gray-200',
    label: category,
  };

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${style.bg} ${style.text} ${style.border}`}>
      {style.label}
    </span>
  );
};

export default CategoryBadge;
