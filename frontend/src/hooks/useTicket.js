import { useState, useEffect, useCallback } from 'react';
import ticketService from '../services/ticketService';

/**
 * Custom hook for managing a single ticket with its comments.
 */
const useTicket = (ticketId) => {
  const [ticket, setTicket] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Fetches the ticket details.
   */
  const refreshTicket = useCallback(async () => {
    if (!ticketId) return;
    
    setLoading(true);
    setError(null);
    try {
      const data = await ticketService.getTicketById(ticketId);
      setTicket(data);
    } catch (err) {
      setError(err.message || 'Failed to load ticket');
    } finally {
      setLoading(false);
    }
  }, [ticketId]);

  /**
   * Fetches comments for the ticket.
   */
  const refreshComments = useCallback(async () => {
    if (!ticketId) return;

    try {
      const data = await ticketService.getComments(ticketId, 0, 50);
      setComments(data.content || []);
    } catch (err) {
      // Don't set error for comments - non-critical
      console.error('Failed to load comments:', err);
    }
  }, [ticketId]);

  // Initial load
  useEffect(() => {
    refreshTicket();
    refreshComments();
  }, [refreshTicket, refreshComments]);

  return {
    ticket,
    comments,
    loading,
    error,
    refreshTicket,
    refreshComments,
    setTicket,
    setComments,
  };
};

export default useTicket;
