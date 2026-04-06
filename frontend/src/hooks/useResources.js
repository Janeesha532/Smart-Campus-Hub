import { useState, useEffect, useCallback } from 'react';
import resourceService from '../services/resourceService';

/**
 * Custom hook for managing resources data with pagination and filtering.
 * Provides state management and helper functions for resource operations.
 */
const useResources = (initialFilters = {}, initialPage = 0, initialSize = 10) => {
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(initialPage);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [filters, setFilters] = useState(initialFilters);

  /**
   * Fetches resources from the API with current filters and pagination.
   */
  const fetchResources = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await resourceService.getAllResources(filters, page, initialSize);
      setResources(data.content || []);
      setTotalPages(data.totalPages || 0);
      setTotalElements(data.totalElements || 0);
    } catch (err) {
      setError(err.message || 'Failed to load resources');
      setResources([]);
    } finally {
      setLoading(false);
    }
  }, [filters, page, initialSize]);

  // Fetch resources when filters or page changes
  useEffect(() => {
    fetchResources();
  }, [fetchResources]);

  /**
   * Updates filters and resets to first page.
   */
  const updateFilters = (newFilters) => {
    setFilters(newFilters);
    setPage(0);
  };

  /**
   * Manually refresh the resource list.
   */
  const refresh = () => {
    fetchResources();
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
    resources,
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

export default useResources;
