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
 * Service for interacting with the Bookings API.
 * All methods include JWT authentication headers.
 */
const bookingService = {
  /**
   * Creates a new booking request.
   * @param {Object} data - booking request data
   * @returns {Promise} created booking
   */
  createBooking: async (data) => {
    try {
      const response = await axios.post(`${API_URL}/bookings`, data, {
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
      if (error.response?.status === 409) {
        throw new Error('This resource is already booked for that time. Please choose a different time or resource.');
      }
      throw new Error(error.response?.data?.message || 'Failed to create booking');
    }
  },

  /**
   * Fetches paginated bookings for the current user.
   * @param {number} page - page number (0-based)
   * @param {number} size - page size
   * @returns {Promise} paginated bookings
   */
  getMyBookings: async (page = 0, size = 10) => {
    try {
      const response = await axios.get(`${API_URL}/bookings/my?page=${page}&size=${size}`, {
        headers: getAuthHeader(),
      });
      return response.data;
    } catch (error) {
      if (error.response?.status === 401) {
        localStorage.removeItem('token');
        window.location.href = '/login';
      }
      throw new Error(error.response?.data?.message || 'Failed to fetch bookings');
    }
  },

  /**
   * Fetches a single booking by ID.
   * @param {number} id - booking ID
   * @returns {Promise} booking data
   */
  getBookingById: async (id) => {
    try {
      const response = await axios.get(`${API_URL}/bookings/${id}`, {
        headers: getAuthHeader(),
      });
      return response.data;
    } catch (error) {
      if (error.response?.status === 401) {
        localStorage.removeItem('token');
        window.location.href = '/login';
      }
      throw new Error(error.response?.data?.message || 'Failed to fetch booking');
    }
  },

  /**
   * Approves a pending booking. Admin only.
   * @param {number} id - booking ID to approve
   * @returns {Promise} updated booking
   */
  approveBooking: async (id) => {
    try {
      const response = await axios.patch(`${API_URL}/bookings/${id}/approve`, {}, {
        headers: getAuthHeader(),
      });
      return response.data;
    } catch (error) {
      if (error.response?.status === 401) {
        localStorage.removeItem('token');
        window.location.href = '/login';
      }
      throw new Error(error.response?.data?.message || 'Failed to approve booking');
    }
  },

  /**
   * Rejects a pending booking with a reason. Admin only.
   * @param {number} id - booking ID to reject
   * @param {string} reason - rejection reason
   * @returns {Promise} updated booking
   */
  rejectBooking: async (id, reason) => {
    try {
      const response = await axios.patch(`${API_URL}/bookings/${id}/reject`, { reason }, {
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
      throw new Error(error.response?.data?.message || 'Failed to reject booking');
    }
  },

  /**
   * Admin message to the booking requester (pending or approved). Notifies the user.
   */
  addAdminBookingMessage: async (id, message) => {
    try {
      const response = await axios.patch(
        `${API_URL}/bookings/${id}/admin-message`,
        { message },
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
      throw new Error(error.response?.data?.message || 'Failed to send message');
    }
  },

  /**
   * Cancels an existing booking. User cancels own booking.
   * @param {number} id - booking ID to cancel
   * @returns {Promise}
   */
  cancelBooking: async (id) => {
    try {
      await axios.delete(`${API_URL}/bookings/${id}`, {
        headers: getAuthHeader(),
      });
    } catch (error) {
      if (error.response?.status === 401) {
        localStorage.removeItem('token');
        window.location.href = '/login';
      }
      throw new Error(error.response?.data?.message || 'Failed to cancel booking');
    }
  },

  /**
   * Fetches all bookings for admin with optional filters.
   * @param {Object} filters - filter options (status, resourceId, userId, date)
   * @param {number} page - page number
   * @param {number} size - page size
   * @returns {Promise} paginated bookings
   */
  getAllBookings: async (filters = {}, page = 0, size = 10) => {
    const params = new URLSearchParams();
    params.append('page', page);
    params.append('size', size);

    if (filters.status) params.append('status', filters.status);
    if (filters.resourceId) params.append('resourceId', filters.resourceId);
    if (filters.userId) params.append('userId', filters.userId);
    if (filters.date) params.append('date', filters.date);

    try {
      const response = await axios.get(`${API_URL}/admin/bookings?${params.toString()}`, {
        headers: getAuthHeader(),
      });
      return response.data;
    } catch (error) {
      if (error.response?.status === 401) {
        localStorage.removeItem('token');
        window.location.href = '/login';
      }
      throw new Error(error.response?.data?.message || 'Failed to fetch bookings');
    }
  },
};

export default bookingService;
