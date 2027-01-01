import { apiRequest } from './api';

export const listNotifications = ({ unread = false, page = 1, limit = 20 } = {}) => {
  const params = new URLSearchParams({ page: String(page), limit: String(limit) });
  if (unread) params.set('unread', 'true');
  return apiRequest(`/notifications?${params.toString()}`);
};

export const getUnreadCount = () => apiRequest('/notifications/unread-count');

export const markNotificationRead = (id) => apiRequest(`/notifications/${id}/read`, { method: 'POST' });

export const markAllNotificationsRead = () => apiRequest('/notifications/read-all', { method: 'POST' });