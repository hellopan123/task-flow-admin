import { requestClient } from '#/api/request';

const API_PREFIX = '/business';

export interface Faq {
  id: number;
  question: string;
  answer: string;
  category?: string;
  sort: number;
  status: number;
  viewCount: number;
  createTime: string;
}

export interface FaqParams {
  page?: number;
  pageSize?: number;
  question?: string;
  category?: string;
  status?: number;
}

export interface FaqForm {
  id?: number;
  question: string;
  answer: string;
  category?: string;
  sort?: number;
  status?: number;
}

export function getFaqList(params?: FaqParams) {
  return requestClient.get<{ list: Faq[]; total: number }>(`${API_PREFIX}/faq/list`, { params });
}

export function getFaqDetail(id: number) {
  return requestClient.get<Faq>(`${API_PREFIX}/faq/${id}`);
}

export function createFaq(data: FaqForm) {
  return requestClient.post<Faq>(`${API_PREFIX}/faq`, data);
}

export function updateFaq(id: number, data: FaqForm) {
  return requestClient.put<Faq>(`${API_PREFIX}/faq/${id}`, data);
}

export function deleteFaq(id: number) {
  return requestClient.delete(`${API_PREFIX}/faq/${id}`);
}
