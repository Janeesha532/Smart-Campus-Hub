import React, { useCallback } from 'react';

// Booking status options for admin filter
const BOOKING_STATUSES = [
  { value: '', label: 'All Statuses' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'APPROVED', label: 'Approved' },
  { value: 'REJECTED', label: 'Rejected' },
  { value: 'CANCELLED', label: 'Cancelled' },
];

/**
 * BookingFilters Component - Filter controls for admin bookings view.
 * Provides status, resource, and date filtering options.
 */
const BookingFilters = ({ onFilterChange, currentFilters, resources = [] }) => {
  /**
   * Handles filter field changes.
   */
  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    onFilterChange({ ...currentFilters, [name]: value });
  }, [currentFilters, onFilterChange]);

  /**
   * Clears all filters.
   */
  const handleClear = () => {
    onFilterChange({ status: '', resourceId: '', date: '' });
  };

  const hasActiveFilters = currentFilters.status || currentFilters.resourceId || currentFilters.date;

  return (
    <div className="bg-white rounded-lg shadow p-4 mb-6">
      <div className="flex flex-wrap items-end gap-4">
        {/* Status Filter */}
        <div className="flex-1 min-w-[150px]">
          <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
          <select
            name="status"
            value={currentFilters.status || ''}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {BOOKING_STATUSES.map((status) => (
              <option key={status.value} value={status.value}>
                {status.label}
              </option>
            ))}
          </select>
        </div>

        {/* Resource Filter */}
        <div className="flex-1 min-w-[200px]">
          <label className="block text-sm font-medium text-gray-700 mb-1">Resource</label>
          <select
            name="resourceId"
            value={currentFilters.resourceId || ''}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Resources</option>
            {resources.map((resource) => (
              <option key={resource.id} value={resource.id}>
                {resource.name}
              </option>
            ))}
          </select>
        </div>

        {/* Date Filter */}
        <div className="flex-1 min-w-[150px]">
          <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
          <input
            type="date"
            name="date"
            value={currentFilters.date || ''}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Clear Button */}
        <div>
          <button
            onClick={handleClear}
            disabled={!hasActiveFilters}
            className={`px-4 py-2 rounded-md text-sm ${
              hasActiveFilters
                ? 'text-blue-600 hover:bg-blue-50 border border-blue-200'
                : 'text-gray-400 cursor-not-allowed border border-gray-200'
            }`}
          >
            Clear Filters
          </button>
        </div>
      </div>
    </div>
  );
};

export default BookingFilters;
