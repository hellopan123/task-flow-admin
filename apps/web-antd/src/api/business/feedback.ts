import { requestClient } from '#/api/request';

const API_PREFIX = '/business';

export interface Feedback {
  id: number;
  userId: number;
  userName?: string;
  feedbackType: number;
  content: string;
  images?: string;
  contact?: string;
  status: number;
  reply?: string;
  replyTime?: string;
  replyByName?: string;
  createTime: string;
}

export interface FeedbackParams {
  page?: number;
  pageSize?: number;
  feedbackType?: number;
  status?: number;
}

export function getFeedbackList(params?: FeedbackParams) {
  return requestClient.get<{ list: Feedback[]; total: number }>(`${API_PREFIX}/feedback/list`, { params });
}

export function getFeedbackDetail(id: number) {
  return requestClient.get<Feedback>(`${API_PREFIX}/feedback/${id}`);
}

export function replyFeedback(id: number, reply: string) {
  return requestClient.post(`${API_PREFIX}/feedback/${id}/reply`, { reply });
}

export function deleteFeedback(id: number) {
  return requestClient.delete(`${API_PREFIX}/feedback/${id}`);
}
