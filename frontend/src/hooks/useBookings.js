import { useState, useEffect, useCallback } from 'react';
import bookingService from '../services/bookingService';

/**
 * Custom hook for managing bookings data with pagination and filtering.
 * Supports two modes: 'my' for user's own bookings, 'admin' for all bookings.
 */
const useBookings = (mode = 'my', initialFilters = {}, initialPage = 0, initialSize = 10) => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(initialPage);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [filters, setFilters] = useState(initialFilters);

  /**
   * Fetches bookings from the API based on mode and current filters.
   */
  const fetchBookings = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      let data;
      if (mode === 'admin') {
        data = await bookingService.getAllBookings(filters, page, initialSize);
      } else {
        data = await bookingService.getMyBookings(page, initialSize);
      }
      setBookings(data.content || []);
      setTotalPages(data.totalPages || 0);
      setTotalElements(data.totalElements || 0);
    } catch (err) {
      setError(err.message || 'Failed to load bookings');
      setBookings([]);
    } finally {
      setLoading(false);
    }
  }, [mode, filters, page, initialSize]);

  // Fetch bookings when dependencies change
  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  /**
   * Updates filters and resets to first page (admin mode only).
   */
  const updateFilters = (newFilters) => {
    if (mode === 'admin') {
      setFilters(newFilters);
      setPage(0);
    }
  };

  /**
   * Manually refresh the bookings list.
   */
  const refresh = () => {
    fetchBookings();
  };

  /**
   * Go to next page if available.
   */
  const nextPage = () => {
    if (page < totalPages - 1) {
      setPage(page + 1);
    }
  };

  /**
   * Go to previous page if available.
   */
  const prevPage = () => {
    if (page > 0) {
      setPage(page - 1);
    }
  };

  /**
   * Go to specific page.
   */
  const goToPage = (pageNumber) => {
    if (pageNumber >= 0 && pageNumber < totalPages) {
      setPage(pageNumber);
    }
  };

  return {
    bookings,
    loading,
    error,
    page,
    totalPages,
    totalElements,
    filters,
    setPage,
    setFilters: updateFilters,
    refresh,
    nextPage,
    prevPage,
    goToPage,
  };
};

export default useBookings;
