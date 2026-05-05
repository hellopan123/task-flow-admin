import { requestClient } from '#/api/request';

const API_PREFIX = '/app';

export interface Faq {
  id: number;
  question: string;
  answer: string;
  category?: string;
  sort?: number;
}

export function getFaqList() {
  return requestClient.get<Faq[]>(`${API_PREFIX}/faq`);
}
