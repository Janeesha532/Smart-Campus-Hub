import apiClient from '../config/axiosConfig';

/**
 * Service for user management operations.
 */
const userService = {
  /**
   * Gets all users with optional filtering (admin only).
   */
  getAllUsers: async (filters = {}, page = 0, size = 10) => {
    const params = new URLSearchParams();
    params.append('page', page);
    params.append('size', size);
    
    if (filters.role) params.append('role', filters.role);
    if (filters.enabled !== undefined) params.append('enabled', filters.enabled);
    
    const response = await apiClient.get(`/admin/users?${params.toString()}`);
    return response.data;
  },

  /**
   * Gets all technician users (admin only).
   */
  getTechnicians: async () => {
    const response = await apiClient.get('/admin/users/technicians');
    return response.data;
  },

  /**
   * Updates a user's role (admin only).
   */
  updateUserRole: async (id, role) => {
    const response = await apiClient.patch(`/admin/users/${id}/role`, { role });
    return response.data;
  },

  /**
   * Updates a user's enabled status (admin only).
   */
  updateUserStatus: async (id, enabled) => {
    const response = await apiClient.patch(`/admin/users/${id}/status`, { enabled });
    return response.data;
  },

  /**
   * Soft deletes a user (admin only).
   */
  deleteUser: async (id) => {
    await apiClient.delete(`/admin/users/${id}`);
  },

  /**
   * Updates the current user's own profile.
   */
  updateOwnProfile: async (data) => {
    const response = await apiClient.put('/users/me', data);
    return response.data;
  },
};

export default userService;
