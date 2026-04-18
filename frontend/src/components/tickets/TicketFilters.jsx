import React, { useState, useCallback } from 'react';
import ticketService from '../../services/ticketService';

// Ticket status options for filter
const TICKET_STATUSES = [
  { value: '', label: 'All Statuses' },
  { value: 'OPEN', label: 'Open' },
  { value: 'IN_PROGRESS', label: 'In Progress' },
  { value: 'WAITING_FOR_END_USER_RESPONSE', label: 'Waiting for End User Response' },
  { value: 'RESOLVED', label: 'Resolved' },
  { value: 'CLOSED', label: 'Closed' },
  { value: 'REJECTED', label: 'Rejected' },
];

// Ticket categories for filter
const TICKET_CATEGORIES = [
  { value: '', label: 'All Categories' },
  { value: 'ELECTRICAL', label: 'Electrical' },
  { value: 'PLUMBING', label: 'Plumbing' },
  { value: 'IT_EQUIPMENT', label: 'IT Equipment' },
  { value: 'FURNITURE', label: 'Furniture' },
  { value: 'CLEANLINESS', label: 'Cleanliness' },
  { value: 'OTHER', label: 'Other' },
];

// Ticket priorities for filter
const TICKET_PRIORITIES = [
  { value: '', label: 'All Priorities' },
  { value: 'LOW', label: 'Low' },
  { value: 'MEDIUM', label: 'Medium' },
  { value: 'HIGH', label: 'High' },
  { value: 'CRITICAL', label: 'Critical' },
];

/**
 * TicketFilters Component - Filter controls for admin tickets view.
 */
const TicketFilters = ({ onFilterChange, currentFilters }) => {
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
    onFilterChange({
      status: '',
      category: '',
      priority: '',
      location: '',
      userId: '',
      fromDate: '',
      toDate: '',
    });
  };

  const hasActiveFilters = currentFilters.status || currentFilters.category || 
                         currentFilters.priority || currentFilters.location ||
                         currentFilters.userId || currentFilters.fromDate || 
                         currentFilters.toDate;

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
            {TICKET_STATUSES.map((status) => (
              <option key={status.value} value={status.value}>
                {status.label}
              </option>
            ))}
          </select>
        </div>

        {/* Category Filter */}
        <div className="flex-1 min-w-[150px]">
          <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
          <select
            name="category"
            value={currentFilters.category || ''}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {TICKET_CATEGORIES.map((category) => (
              <option key={category.value} value={category.value}>
                {category.label}
              </option>
            ))}
          </select>
        </div>

        {/* Priority Filter */}
        <div className="flex-1 min-w-[150px]">
          <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
          <select
            name="priority"
            value={currentFilters.priority || ''}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {TICKET_PRIORITIES.map((priority) => (
              <option key={priority.value} value={priority.value}>
                {priority.label}
              </option>
            ))}
          </select>
        </div>

        {/* Location Search */}
        <div className="flex-1 min-w-[200px]">
          <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
          <input
            type="text"
            name="location"
            value={currentFilters.location || ''}
            onChange={handleChange}
            placeholder="Search location..."
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Date Range */}
        <div className="flex gap-2">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">From</label>
            <input
              type="date"
              name="fromDate"
              value={currentFilters.fromDate || ''}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">To</label>
            <input
              type="date"
              name="toDate"
              value={currentFilters.toDate || ''}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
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

export default TicketFilters;
