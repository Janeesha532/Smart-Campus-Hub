import axios from 'axios';
import apiClient from '../config/axiosConfig';

// Resource Service
export const resourceService = {
  getAll: (params) => apiClient.get('/resources', { params }),
  getById: (id) => apiClient.get(`/resources/${id}`),
  create: (data) => apiClient.post('/resources', data),
  update: (id, data) => apiClient.put(`/resources/${id}`, data),
  delete: (id) => apiClient.delete(`/resources/${id}`),
  updateStatus: (id, status) => apiClient.patch(`/resources/${id}/status`, { status }),
  getAnalytics: () => apiClient.get('/resources/admin/analytics'),
};

// Booking Service
export const bookingService = {
  getMyBookings: () => axios.get('/api/bookings/my'),
  getAll: (params) => axios.get('/api/admin/bookings', { params }),
  getById: (id) => axios.get(`/api/bookings/${id}`),
  create: (data) => axios.post('/api/bookings', data),
  checkConflict: (resourceId, startTime, endTime) => 
    axios.get('/api/bookings/check-conflict', { 
      params: { resourceId, startTime, endTime } 
    }),
  approve: (id, reason) => axios.patch(`/api/bookings/${id}/approve`, reason),
  reject: (id, reason) => axios.patch(`/api/bookings/${id}/reject`, reason),
  cancel: (id) => axios.delete(`/api/bookings/${id}`),
};

// Ticket Service
export const ticketService = {
  getAll: (params) => axios.get('/api/admin/tickets', { params }),
  getMyTickets: () => axios.get('/api/tickets/my'),
  getAssigned: () => axios.get('/api/tickets/assigned'),
  getById: (id) => axios.get(`/api/tickets/${id}`),
  create: (data) => axios.post('/api/tickets', data),
  updateStatus: (id, data) => axios.patch(`/api/tickets/${id}/status`, data),
  assign: (id, technicianId) => axios.patch(`/api/tickets/${id}/assign`, { technicianId }),
  delete: (id) => axios.delete(`/api/tickets/${id}`),
  uploadAttachments: (id, files) => {
    const formData = new FormData();
    files.forEach(file => formData.append('files', file));
    return axios.post(`/api/tickets/${id}/attachments`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
  getComments: (id) => axios.get(`/api/tickets/${id}/comments`),
  addComment: (id, content) => axios.post(`/api/tickets/${id}/comments`, { content }),
};

// Comment Service
export const commentService = {
  update: (id, content) => axios.put(`/api/comments/${id}`, { content }),
  delete: (id) => axios.delete(`/api/comments/${id}`),
};

// Notification Service
export const notificationService = {
  getAll: () => axios.get('/api/notifications'),
  getUnread: () => axios.get('/api/notifications/unread'),
  getUnreadCount: () => axios.get('/api/notifications/unread-count'),
  markAsRead: (id) => axios.patch(`/api/notifications/${id}/read`, { isRead: true }),
  markAllAsRead: () => axios.patch('/api/notifications/read-all'),
  delete: (id) => axios.delete(`/api/notifications/${id}`),
};

// User Service
export const userService = {
  getCurrent: () => axios.get('/api/users/me'),
  updateProfile: (data) => axios.put('/api/users/me', data),
  getAll: () => axios.get('/api/admin/users'),
  updateRole: (id, role) => axios.patch(`/api/admin/users/${id}/role`, { role }),
  deactivate: (id) => axios.delete(`/api/admin/users/${id}`),
};
