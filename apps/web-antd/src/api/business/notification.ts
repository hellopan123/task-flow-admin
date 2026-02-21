import { requestClient } from '#/api/request';

const API_PREFIX = '/business';

export interface Notification {
  id: number;
  userId: number;
  userName?: string;
  title: string;
  content: string;
  notificationType: number;
  isRead: number;
  readTime?: string;
  relatedType?: string;
  relatedId?: number;
  createTime: string;
}

export interface NotificationParams {
  page?: number;
  pageSize?: number;
  title?: string;
  userId?: number;
  notificationType?: number;
  isRead?: number;
}

export function getNotificationList(params?: NotificationParams) {
  return requestClient.get<{ list: Notification[]; total: number }>(`${API_PREFIX}/notification/list`, { params });
}

export function getNotificationDetail(id: number) {
  return requestClient.get<Notification>(`${API_PREFIX}/notification/${id}`);
}

export function deleteNotification(id: number) {
  return requestClient.delete(`${API_PREFIX}/notification/${id}`);
}

export function sendNotification(data: { userIds: number[]; title: string; content: string; notificationType: number }) {
  return requestClient.post(`${API_PREFIX}/notification/send`, data);
}

export function sendBatchNotification(data: { title: string; content: string; notificationType: number }) {
  return requestClient.post(`${API_PREFIX}/notification/send-all`, data);
}
