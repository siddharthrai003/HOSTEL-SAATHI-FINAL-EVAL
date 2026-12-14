import { apiRequest } from './apiClient';

/**
 * Notification & Contact Service
 * Handles notifications and official contact enquiries via the REST API.
 */
export const notificationService = {
  async getNotifications() {
    const result = await apiRequest('/api/notifications');
    return result.success ? result.notifications : [];
  },

  async markAllRead() {
    const result = await apiRequest('/api/notifications/read-all', {
      method: 'PATCH'
    });
    return result.success ? result.notifications : [];
  },

  async clearAll() {
    const result = await apiRequest('/api/notifications', {
      method: 'DELETE'
    });
    return result.success ? result.notifications : [];
  },

  async sendContactEnquiry(enquiry) {
    return apiRequest('/api/contact', {
      method: 'POST',
      body: enquiry
    });
  }
};
