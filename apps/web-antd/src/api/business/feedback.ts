import { requestClient } from '#/api/request';

const API_PREFIX = '/feedback';

export interface Feedback {
  id: number;
  content: string;
  contact?: string;
  images?: string;
  create_time: string;
}

export interface FeedbackParams {
    page?: number;
    limit?: number;
}

export function getFeedbackList(params?: FeedbackParams) {
  return requestClient.get<{ list: Feedback[]; count: number }>(`${API_PREFIX}/list`, { params });
}

export function getFeedbackDetail(id: number) {
  return requestClient.get<Feedback>(`${API_PREFIX}/detail`, { params: { id } });
}

export function createFeedback(data: { content: string; contact?: string; images?: string }) {
  return requestClient.post<void>(`${API_PREFIX}/create`, data);
}

export function deleteFeedback(id: number) {
  return requestClient.delete<void>(`${API_PREFIX}/delete`, { params: { id } });
}

export function replyFeedback(id: number, reply: string) {
  return requestClient.post<void>(`${API_PREFIX}/reply`, { id, reply });
}
