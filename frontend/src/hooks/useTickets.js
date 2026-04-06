import { useState, useEffect, useCallback } from 'react';
import ticketService from '../services/ticketService';

/**
 * Custom hook for managing tickets list with pagination and filtering.
 * Supports multiple modes: 'my', 'assigned', 'admin'.
 */
const useTickets = (mode = 'my', initialFilters = {}, initialPage = 0, initialSize = 10) => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(initialPage);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [filters, setFilters] = useState(initialFilters);

  /**
   * Fetches tickets from the API based on mode and current filters.
   */
  const fetchTickets = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      let data;
      switch (mode) {
        case 'admin':
          data = await ticketService.getAllTickets(filters, page, initialSize);
          break;
        case 'assigned':
          data = await ticketService.getAssignedTickets(page, initialSize);
          break;
        case 'my':
        default:
          data = await ticketService.getMyTickets(page, initialSize);
          break;
      }
      setTickets(data.content || []);
      setTotalPages(data.totalPages || 0);
      setTotalElements(data.totalElements || 0);
    } catch (err) {
      setError(err.message || 'Failed to load tickets');
      setTickets([]);
    } finally {
      setLoading(false);
    }
  }, [mode, filters, page, initialSize]);

  // Fetch tickets when dependencies change
  useEffect(() => {
    fetchTickets();
  }, [fetchTickets]);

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
   * Manually refresh the tickets list.
   */
  const refresh = () => {
    fetchTickets();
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
    tickets,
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

export default useTickets;
