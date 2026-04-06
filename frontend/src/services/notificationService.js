import apiClient from '../config/axiosConfig';

/**
 * Service for notification operations.
 */
const notificationService = {
  /**
   * Gets paginated notifications for the current user.
   */
  getNotifications: async (page = 0, size = 20) => {
    const response = await apiClient.get(`/notifications?page=${page}&size=${size}`);
    return response.data;
  },

  /**
   * Gets the count of unread notifications.
   */
  getUnreadCount: async () => {
    const response = await apiClient.get('/notifications/unread-count');
    return response.data.count;
  },

  /**
   * Marks a specific notification as read.
   */
  markAsRead: async (id) => {
    const response = await apiClient.patch(`/notifications/${id}/read`);
    return response.data;
  },

  /**
   * Marks all notifications as read.
   */
  markAllAsRead: async () => {
    const response = await apiClient.patch('/notifications/read-all');
    return response.data;
  },

  /**
   * Deletes a notification.
   */
  deleteNotification: async (id) => {
    await apiClient.delete(`/notifications/${id}`);
  },
};

export default notificationService;
