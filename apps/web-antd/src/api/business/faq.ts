import { requestClient } from '#/api/request';

const API_PREFIX = '/app';

export interface Faq {
  id: number;
  question: string;
  answer: string;
  category?: string;
  sort?: number;
}

export interface FaqForm {
  question: string;
  answer: string;
  category?: string;
  sort?: number;
}

export function getFaqList() {
  return requestClient.get<Faq[]>(`${API_PREFIX}/faq`);
}

export function getFaqDetail(id: number) {
  return requestClient.get<Faq>(`${API_PREFIX}/faq/${id}`);
}

export function createFaq(data: FaqForm) {
  return requestClient.post<{ id: number }>(`${API_PREFIX}/faq`, data);
}

export function updateFaq(id: number, data: FaqForm) {
  return requestClient.put<void>(`${API_PREFIX}/faq/${id}`, data);
}

export function deleteFaq(id: number) {
  return requestClient.delete<void>(`${API_PREFIX}/faq/${id}`);
}
