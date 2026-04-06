import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080/api';

/**
 * Gets the JWT token from localStorage.
 * Assumes auth module stores token as 'token' in localStorage.
 */
const getAuthHeader = () => {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

/**
 * Service for interacting with the Resources API.
 * All methods include JWT authentication headers.
 */
const resourceService = {
  /**
   * Fetches paginated resources with optional filters.
   * @param {Object} filters - filter options (type, location, capacity, status)
   * @param {number} page - page number (0-based)
   * @param {number} size - page size
   * @returns {Promise} paginated resources response
   */
  getAllResources: async (filters = {}, page = 0, size = 10) => {
    const params = new URLSearchParams();
    params.append('page', page);
    params.append('size', size);

    if (filters.type) params.append('type', filters.type);
    if (filters.location) params.append('location', filters.location);
    if (filters.capacity) params.append('capacity', filters.capacity);
    if (filters.status) params.append('status', filters.status);

    try {
      const response = await axios.get(`${API_URL}/resources?${params.toString()}`, {
        headers: getAuthHeader(),
      });
      return response.data;
    } catch (error) {
      if (error.response?.status === 401) {
        localStorage.removeItem('token');
        window.location.href = '/login';
      }
      throw new Error(error.response?.data?.message || 'Failed to fetch resources');
    }
  },

  /**
   * Fetches a single resource by ID.
   * @param {number} id - resource ID
   * @returns {Promise} resource data
   */
  getResourceById: async (id) => {
    try {
      const response = await axios.get(`${API_URL}/resources/${id}`, {
        headers: getAuthHeader(),
      });
      return response.data;
    } catch (error) {
      if (error.response?.status === 401) {
        localStorage.removeItem('token');
        window.location.href = '/login';
      }
      throw new Error(error.response?.data?.message || 'Failed to fetch resource');
    }
  },

  /**
   * Creates a new resource. Admin only.
   * @param {Object} data - resource data
   * @returns {Promise} created resource
   */
  createResource: async (data) => {
    try {
      const response = await axios.post(`${API_URL}/resources`, data, {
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
      throw new Error(error.response?.data?.message || 'Failed to create resource');
    }
  },

  /**
   * Updates an existing resource. Admin only.
   * @param {number} id - resource ID
   * @param {Object} data - updated resource data
   * @returns {Promise} updated resource
   */
  updateResource: async (id, data) => {
    try {
      const response = await axios.put(`${API_URL}/resources/${id}`, data, {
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
      throw new Error(error.response?.data?.message || 'Failed to update resource');
    }
  },

  /**
   * Soft-deletes a resource. Admin only.
   * @param {number} id - resource ID to delete
   * @returns {Promise}
   */
  deleteResource: async (id) => {
    try {
      await axios.delete(`${API_URL}/resources/${id}`, {
        headers: getAuthHeader(),
      });
    } catch (error) {
      if (error.response?.status === 401) {
        localStorage.removeItem('token');
        window.location.href = '/login';
      }
      if (error.response?.status === 409) {
        throw new Error('Cannot delete: resource has active bookings');
      }
      throw new Error(error.response?.data?.message || 'Failed to delete resource');
    }
  },

  /**
   * Fetches analytics data. Admin only.
   * @returns {Promise} analytics data
   */
  getAnalytics: async () => {
    try {
      const response = await axios.get(`${API_URL}/resources/admin/analytics`, {
        headers: getAuthHeader(),
      });
      return response.data;
    } catch (error) {
      if (error.response?.status === 401) {
        localStorage.removeItem('token');
        window.location.href = '/login';
      }
      throw new Error(error.response?.data?.message || 'Failed to fetch analytics');
    }
  },
};

export default resourceService;
