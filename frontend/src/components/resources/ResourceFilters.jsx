import React, { useState, useCallback } from 'react';

// Resource type options
const RESOURCE_TYPES = [
  { value: '', label: 'All Types' },
  { value: 'LECTURE_HALL', label: 'Lecture Hall' },
  { value: 'LAB', label: 'Lab' },
  { value: 'MEETING_ROOM', label: 'Meeting Room' },
  { value: 'EQUIPMENT', label: 'Equipment' },
];

/**
 * ResourceFilters Component - Filter bar for resource catalogue.
 * Provides dropdown filters for type, status, and capacity.
 */
const ResourceFilters = ({ onFilterChange, currentFilters }) => {
  const [filters, setFilters] = useState({
    type: currentFilters.type || '',
    capacity: currentFilters.capacity || '',
    status: currentFilters.status || '',
  });

  /**
   * Handles filter field changes with debounce for API calls.
   */
  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    const newFilters = { ...filters, [name]: value };
    setFilters(newFilters);
    onFilterChange(newFilters);
  }, [filters, onFilterChange]);

  /**
   * Clears all filters.
   */
  const handleClear = () => {
    const cleared = { type: '', capacity: '', status: '' };
    setFilters(cleared);
    onFilterChange(cleared);
  };

  const hasActiveFilters = filters.type || filters.capacity || filters.status;

  return (
    <div className="bg-white rounded-lg shadow p-4 mb-6">
      <div className="flex flex-wrap items-center gap-4">
        {/* Type Filter */}
        <div className="flex-1 min-w-[150px]">
          <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
          <select
            name="type"
            value={filters.type}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {RESOURCE_TYPES.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
        </div>

        {/* Capacity Filter */}
        <div className="flex-1 min-w-[150px]">
          <label className="block text-sm font-medium text-gray-700 mb-1">Min Capacity</label>
          <input
            type="number"
            name="capacity"
            value={filters.capacity}
            onChange={handleChange}
            min="1"
            placeholder="Any"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Status Filter */}
        <div className="flex-1 min-w-[150px]">
          <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
          <select
            name="status"
            value={filters.status}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All</option>
            <option value="ACTIVE">Active Only</option>
            <option value="UNAVAILABLE">Unavailable</option>
            <option value="MAINTENANCE">Maintenance</option>
          </select>
        </div>

        {/* Clear Button */}
        <div className="flex items-end">
          <button
            onClick={handleClear}
            disabled={!hasActiveFilters}
            className={`px-4 py-2 rounded-md text-sm ${
              hasActiveFilters
                ? 'text-blue-600 hover:bg-blue-50'
                : 'text-gray-400 cursor-not-allowed'
            }`}
          >
            Clear Filters
          </button>
        </div>
      </div>
    </div>
  );
};

export default ResourceFilters;
