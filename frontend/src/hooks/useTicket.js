import { useState, useEffect, useCallback } from 'react';
import ticketService from '../services/ticketService';

/**
 * Custom hook for managing a single ticket with its comments.
 * @param {string|number} ticketId
 * @param {{ pollMs?: number }} options - if pollMs &gt; 0, refresh ticket & comments on interval.
 */
const useTicket = (ticketId, options = {}) => {
  const pollMs = options.pollMs ?? 0;
  const [ticket, setTicket] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Fetches the ticket details.
   */
  const refreshTicket = useCallback(
    async (silent = false) => {
      if (!ticketId) return;

      if (!silent) {
        setLoading(true);
        setError(null);
      }
      try {
        const data = await ticketService.getTicketById(ticketId);
        setTicket(data);
      } catch (err) {
        if (!silent) setError(err.message || 'Failed to load ticket');
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [ticketId]
  );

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
    refreshTicket(false);
    refreshComments();
  }, [refreshTicket, refreshComments]);

  useEffect(() => {
    if (!pollMs || pollMs <= 0) return undefined;
    const id = setInterval(() => {
      refreshTicket(true);
      refreshComments();
    }, pollMs);
    return () => clearInterval(id);
  }, [pollMs, refreshTicket, refreshComments]);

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
