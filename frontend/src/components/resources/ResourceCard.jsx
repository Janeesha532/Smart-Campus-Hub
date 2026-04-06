import React, { useState, useEffect } from 'react';

// Resource type options with display labels
const RESOURCE_TYPES = [
  { value: 'LECTURE_HALL', label: 'Lecture Hall', color: 'bg-purple-100 text-purple-800' },
  { value: 'LAB', label: 'Lab', color: 'bg-blue-100 text-blue-800' },
  { value: 'MEETING_ROOM', label: 'Meeting Room', color: 'bg-green-100 text-green-800' },
  { value: 'EQUIPMENT', label: 'Equipment', color: 'bg-orange-100 text-orange-800' },
];

/**
 * ResourceCard Component - Displays a single resource with optional admin actions.
 */
const ResourceCard = ({ resource, isAdmin = false, onEdit, onDelete, onStatusToggle }) => {
  const [isToggling, setIsToggling] = useState(false);

  // Get type configuration
  const typeConfig = RESOURCE_TYPES.find((t) => t.value === resource.type) || {
    label: resource.type,
    color: 'bg-gray-100 text-gray-800',
  };

  // Status styling
  const isActive = resource.status === 'ACTIVE';
  const statusColor = isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800';

  /**
   * Handles status toggle with loading state.
   */
  const handleStatusToggle = async () => {
    if (isToggling) return;
    setIsToggling(true);
    try {
      // Call parent's toggle handler which should make the API call
      await onStatusToggle?.(resource);
    } finally {
      setIsToggling(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
      {/* Card Header */}
      <div className="p-5">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-lg font-semibold text-gray-900 line-clamp-1">{resource.name}</h3>
          <span className={`px-2 py-1 text-xs font-medium rounded-full ${typeConfig.color}`}>
            {typeConfig.label}
          </span>
        </div>

        {/* Location */}
        <div className="flex items-center text-gray-600 text-sm mb-2">
          <svg className="h-4 w-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          <span className="line-clamp-1">{resource.location}</span>
        </div>

        {/* Capacity - only show if exists */}
        {resource.capacity && (
          <div className="flex items-center text-gray-600 text-sm mb-2">
            <svg className="h-4 w-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            <span>Capacity: {resource.capacity}</span>
          </div>
        )}

        {/* Availability Hours */}
        <div className="flex items-center text-gray-600 text-sm mb-3">
          <svg className="h-4 w-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span>
            {resource.availabilityStart} - {resource.availabilityEnd}
          </span>
        </div>

        {/* Status Chip */}
        <div className="flex items-center justify-between">
          <span className={`px-2 py-1 text-xs font-medium rounded-full ${statusColor}`}>
            {isActive ? 'Active' : 'Out of Service'}
          </span>

          {/* Admin Actions */}
          {isAdmin && (
            <div className="flex items-center space-x-2">
              {/* Status Toggle */}
              <button
                onClick={handleStatusToggle}
                disabled={isToggling}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                  isActive ? 'bg-green-600' : 'bg-gray-200'
                } ${isToggling ? 'opacity-50' : ''}`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    isActive ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>

              {/* Edit Button */}
              <button
                onClick={() => onEdit?.(resource)}
                className="p-1 text-blue-600 hover:bg-blue-100 rounded"
              >
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </button>

              {/* Delete Button */}
              <button
                onClick={() => onDelete?.(resource)}
                className="p-1 text-red-600 hover:bg-red-100 rounded"
              >
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ResourceCard;
