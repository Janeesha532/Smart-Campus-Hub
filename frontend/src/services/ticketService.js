import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || '/api';

/**
 * Gets the JWT token from localStorage.
 * Assumes auth module stores token as 'token' in localStorage.
 */
const getAuthHeader = () => {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

/**
 * Service for interacting with the Tickets API.
 * All methods include JWT authentication headers.
 */
const ticketService = {
  // ==================== TICKET ENDPOINTS ====================

  /**
   * Creates a new ticket.
   * @param {Object} data - ticket request data
   * @returns {Promise} created ticket
   */
  createTicket: async (data) => {
    try {
      const response = await axios.post(`${API_URL}/tickets`, data, {
        headers: {
          ...getAuthHeader(),
          'Content-Type': 'application/json',
        },
      });
      return response.data;
    } catch (error) {
      if (error.response?.status === 401) {
        localStorage.removeItem('token');
        window.location.href = '/login';
      }
      throw new Error(error.response?.data?.message || 'Failed to create ticket');
    }
  },

  /**
   * Fetches paginated tickets for the current user.
   * @param {number} page - page number (0-based)
   * @param {number} size - page size
   * @returns {Promise} paginated tickets
   */
  getMyTickets: async (page = 0, size = 10) => {
    try {
      const response = await axios.get(`${API_URL}/tickets/my?page=${page}&size=${size}`, {
        headers: getAuthHeader(),
      });
      return response.data;
    } catch (error) {
      if (error.response?.status === 401) {
        localStorage.removeItem('token');
        window.location.href = '/login';
      }
      throw new Error(error.response?.data?.message || 'Failed to fetch tickets');
    }
  },

  /**
   * Fetches paginated tickets assigned to the current technician.
   * @param {number} page - page number
   * @param {number} size - page size
   * @returns {Promise} paginated tickets
   */
  getAssignedTickets: async (page = 0, size = 10) => {
    try {
      const response = await axios.get(`${API_URL}/tickets/assigned?page=${page}&size=${size}`, {
        headers: getAuthHeader(),
      });
      return response.data;
    } catch (error) {
      if (error.response?.status === 401) {
        localStorage.removeItem('token');
        window.location.href = '/login';
      }
      throw new Error(error.response?.data?.message || 'Failed to fetch assigned tickets');
    }
  },

  /**
   * Fetches a single ticket by ID.
   * @param {number} id - ticket ID
   * @returns {Promise} ticket data
   */
  getTicketById: async (id) => {
    try {
      const response = await axios.get(`${API_URL}/tickets/${id}`, {
        headers: getAuthHeader(),
      });
      return response.data;
    } catch (error) {
      if (error.response?.status === 401) {
        localStorage.removeItem('token');
        window.location.href = '/login';
      }
      throw new Error(error.response?.data?.message || 'Failed to fetch ticket');
    }
  },

  /**
   * Updates a ticket's status.
   * @param {number} id - ticket ID
   * @param {Object} statusData - { status, reason, resolutionNotes }
   * @returns {Promise} updated ticket
   */
  updateTicketStatus: async (id, statusData) => {
    try {
      const response = await axios.patch(`${API_URL}/tickets/${id}/status`, statusData, {
        headers: {
          ...getAuthHeader(),
          'Content-Type': 'application/json',
        },
      });
      return response.data;
    } catch (error) {
      if (error.response?.status === 401) {
        localStorage.removeItem('token');
        window.location.href = '/login';
      }
      throw new Error(error.response?.data?.message || 'Failed to update status');
    }
  },

  /**
   * Assigns a technician to a ticket.
   * @param {number} id - ticket ID
   * @param {number} technicianId - technician user ID
   * @returns {Promise} updated ticket
   */
  assignTechnician: async (id, technicianId) => {
    try {
      const response = await axios.patch(`${API_URL}/tickets/${id}/assign`, 
        { technicianId },
        {
          headers: {
            ...getAuthHeader(),
            'Content-Type': 'application/json',
          },
        }
      );
      return response.data;
    } catch (error) {
      if (error.response?.status === 401) {
        localStorage.removeItem('token');
        window.location.href = '/login';
      }
      throw new Error(error.response?.data?.message || 'Failed to assign technician');
    }
  },

  /**
   * Deletes a ticket.
   * @param {number} id - ticket ID
   * @returns {Promise}
   */
  deleteTicket: async (id) => {
    try {
      await axios.delete(`${API_URL}/tickets/${id}`, {
        headers: getAuthHeader(),
      });
    } catch (error) {
      if (error.response?.status === 401) {
        localStorage.removeItem('token');
        window.location.href = '/login';
      }
      throw new Error(error.response?.data?.message || 'Failed to delete ticket');
    }
  },

  // ==================== ADMIN ENDPOINTS ====================

  /**
   * Fetches all tickets for admin with optional filters.
   * @param {Object} filters - filter options (status, category, priority, location, userId)
   * @param {number} page - page number
   * @param {number} size - page size
   * @returns {Promise} paginated tickets
   */
  getAllTickets: async (filters = {}, page = 0, size = 10) => {
    const params = new URLSearchParams();
    params.append('page', page);
    params.append('size', size);

    if (filters.status) params.append('status', filters.status);
    if (filters.category) params.append('category', filters.category);
    if (filters.priority) params.append('priority', filters.priority);
    if (filters.location) params.append('location', filters.location);
    if (filters.userId) params.append('userId', filters.userId);

    try {
      const response = await axios.get(`${API_URL}/admin/tickets?${params.toString()}`, {
        headers: getAuthHeader(),
      });
      return response.data;
    } catch (error) {
      if (error.response?.status === 401) {
        localStorage.removeItem('token');
        window.location.href = '/login';
      }
      throw new Error(error.response?.data?.message || 'Failed to fetch tickets');
    }
  },

  // ==================== ATTACHMENT ENDPOINTS ====================

  /**
   * Uploads an attachment to a ticket.
   * @param {number} ticketId - ticket ID
   * @param {File} file - file to upload
   * @param {Function} onProgress - callback for upload progress (optional)
   * @returns {Promise} uploaded attachment metadata
   */
  uploadAttachment: async (ticketId, file, onProgress) => {
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await axios.post(
        `${API_URL}/tickets/${ticketId}/attachments`,
        formData,
        {
          headers: {
            ...getAuthHeader(),
            'Content-Type': 'multipart/form-data',
          },
          onUploadProgress: onProgress ? (progressEvent) => {
            const percentCompleted = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total
            );
            onProgress(percentCompleted);
          } : undefined,
        }
      );
      return response.data;
    } catch (error) {
      if (error.response?.status === 401) {
        localStorage.removeItem('token');
        window.location.href = '/login';
      }
      throw new Error(error.response?.data?.message || 'Failed to upload attachment');
    }
  },

  /**
   * Downloads an attachment.
   * @param {string} storedFileName - UUID-based stored filename
   * @returns {Promise} file blob
   */
  downloadAttachment: async (storedFileName) => {
    try {
      const response = await axios.get(
        `${API_URL}/tickets/attachments/${storedFileName}`,
        {
          headers: getAuthHeader(),
          responseType: 'blob',
        }
      );
      return response.data;
    } catch (error) {
      if (error.response?.status === 401) {
        localStorage.removeItem('token');
        window.location.href = '/login';
      }
      throw new Error(error.response?.data?.message || 'Failed to download attachment');
    }
  },

  /**
   * Deletes an attachment.
   * @param {number} attachmentId - attachment ID
   * @returns {Promise}
   */
  deleteAttachment: async (attachmentId) => {
    try {
      await axios.delete(`${API_URL}/tickets/attachments/${attachmentId}`, {
        headers: getAuthHeader(),
      });
    } catch (error) {
      if (error.response?.status === 401) {
        localStorage.removeItem('token');
        window.location.href = '/login';
      }
      throw new Error(error.response?.data?.message || 'Failed to delete attachment');
    }
  },

  // ==================== COMMENT ENDPOINTS ====================

  /**
   * Adds a comment to a ticket.
   * @param {number} ticketId - ticket ID
   * @param {string} content - comment content
   * @returns {Promise} created comment
   */
  addComment: async (ticketId, content) => {
    try {
      const response = await axios.post(
        `${API_URL}/tickets/${ticketId}/comments`,
        { content },
        {
          headers: {
            ...getAuthHeader(),
            'Content-Type': 'application/json',
          },
        }
      );
      return response.data;
    } catch (error) {
      if (error.response?.status === 401) {
        localStorage.removeItem('token');
        window.location.href = '/login';
      }
      throw new Error(error.response?.data?.message || 'Failed to add comment');
    }
  },

  /**
   * Fetches paginated comments for a ticket.
   * @param {number} ticketId - ticket ID
   * @param {number} page - page number
   * @param {number} size - page size
   * @returns {Promise} paginated comments
   */
  getComments: async (ticketId, page = 0, size = 20) => {
    try {
      const response = await axios.get(
        `${API_URL}/tickets/${ticketId}/comments?page=${page}&size=${size}`,
        {
          headers: getAuthHeader(),
        }
      );
      return response.data;
    } catch (error) {
      if (error.response?.status === 401) {
        localStorage.removeItem('token');
        window.location.href = '/login';
      }
      throw new Error(error.response?.data?.message || 'Failed to fetch comments');
    }
  },

  /**
   * Edits a comment.
   * @param {number} commentId - comment ID
   * @param {string} content - new content
   * @returns {Promise} updated comment
   */
  editComment: async (commentId, content) => {
    try {
      const response = await axios.put(
        `${API_URL}/comments/${commentId}`,
        { content },
        {
          headers: {
            ...getAuthHeader(),
            'Content-Type': 'application/json',
          },
        }
      );
      return response.data;
    } catch (error) {
      if (error.response?.status === 401) {
        localStorage.removeItem('token');
        window.location.href = '/login';
      }
      throw new Error(error.response?.data?.message || 'Failed to edit comment');
    }
  },

  /**
   * Deletes a comment.
   * @param {number} commentId - comment ID
   * @returns {Promise}
   */
  deleteComment: async (commentId) => {
    try {
      await axios.delete(`${API_URL}/comments/${commentId}`, {
        headers: getAuthHeader(),
      });
    } catch (error) {
      if (error.response?.status === 401) {
        localStorage.removeItem('token');
        window.location.href = '/login';
      }
      throw new Error(error.response?.data?.message || 'Failed to delete comment');
    }
  },

  // ==================== TICKET EDIT & AUDIT ====================

  /**
   * Updates ticket details (title, description, category, priority, location, contact info).
   * @param {number} id - ticket ID
   * @param {Object} data - update data
   * @returns {Promise} updated ticket
   */
  updateTicketDetails: async (id, data) => {
    try {
      const response = await axios.put(`${API_URL}/tickets/${id}`, data, {
        headers: {
          ...getAuthHeader(),
          'Content-Type': 'application/json',
        },
      });
      return response.data;
    } catch (error) {
      if (error.response?.status === 401) {
        localStorage.removeItem('token');
        window.location.href = '/login';
      }
      throw new Error(error.response?.data?.message || 'Failed to update ticket details');
    }
  },

  /**
   * Fetches the audit log/change history for a ticket.
   * @param {number} ticketId - ticket ID
   * @param {number} page - page number
   * @param {number} size - page size
   * @returns {Promise} paginated audit log entries
   */
  getTicketAuditLog: async (ticketId, page = 0, size = 10) => {
    try {
      const response = await axios.get(
        `${API_URL}/tickets/${ticketId}/audit-log?page=${page}&size=${size}`,
        {
          headers: getAuthHeader(),
        }
      );
      return response.data;
    } catch (error) {
      if (error.response?.status === 401) {
        localStorage.removeItem('token');
        window.location.href = '/login';
      }
      throw new Error(error.response?.data?.message || 'Failed to fetch audit log');
    }
  },
};

export default ticketService;
