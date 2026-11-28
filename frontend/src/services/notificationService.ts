import { apiClient } from './apiClient.js';
import type { NotificationDTO } from '@travelx/contracts';

export const notificationService = {
  async getMyNotifications(): Promise<{ notifications: NotificationDTO[] }> {
    return apiClient<{ notifications: NotificationDTO[] }>('/notifications');
  },

  async markAsRead(id: string): Promise<{ ok: boolean }> {
    return apiClient<{ ok: boolean }>(`/notifications/${id}/read`, {
      method: 'POST'
    });
  }
};

