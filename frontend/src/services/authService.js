import apiClient from '../config/axiosConfig';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080/api';

/**
 * Service for authentication operations.
 */
const authService = {
  /**
   * Redirects to Google OAuth login.
   */
  login: () => {
    window.location.href = `${API_URL}/auth/login`;
  },

  /**
   * Logs in locally as a selected role for development/testing.
   */
  devLogin: async (role) => {
    const response = await apiClient.get(`/auth/dev-login?role=${encodeURIComponent(role)}`);
    return response.data;
  },

  /**
   * Gets the current authenticated user's profile.
   */
  getCurrentUser: async () => {
    const response = await apiClient.get('/auth/me');
    return response.data;
  },

  /**
   * Logs out the current user.
   */
  logout: async () => {
    const response = await apiClient.post('/auth/logout');
    return response.data;
  },

  /**
   * Handles OAuth callback by fetching user data with the new token.
   * The token should already be set in localStorage before calling this.
   */
  handleCallback: async () => {
    const response = await apiClient.get('/auth/me');
    return response.data;
  },
};

export default authService;
