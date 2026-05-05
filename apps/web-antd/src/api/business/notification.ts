import { requestClient } from '#/api/request';

const API_PREFIX = '/notification';

export interface Notification {
  id: number;
  title: string;
  content: string;
  type: number;
  is_read: number;
  create_time: string;
}

export interface NotificationParams {
    page?: number;
    limit?: number;
    is_read?: number;
}

export function getNotificationList(params?: NotificationParams) {
  return requestClient.get<{ list: Notification[]; count: number }>(`${API_PREFIX}/list`, { params });
}

export function getUnreadCount() {
  return requestClient.get<{ count: number }>(`${API_PREFIX}/unread_count`);
}

export function markRead(id: number) {
  return requestClient.post<void>(`${API_PREFIX}/mark_read`, { id });
}

export function markAllRead() {
  return requestClient.post<void>(`${API_PREFIX}/mark_all_read`);
}

export function deleteNotification(id: number) {
  return requestClient.delete<void>(`${API_PREFIX}/delete`, { params: { id } });
}
