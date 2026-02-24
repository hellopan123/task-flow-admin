import { requestClient } from '#/api/request';

const API_PREFIX = '/user';

export interface TkUser {
  id: number;
  phone: string;
  nickname?: string;
  avatar?: string;
  email?: string;
  gender: number;
  position?: string;
  deptId?: number;
  status: number;
  last_login_ip?: string;
  last_login_time?: string;
  create_time: string;
}

export interface TkUserParams {
  page?: number;
  limit?: number;
  phone?: string;
  nickname?: string;
  status?: number;
}

export interface TkUserFormData {
  phone: string;
  password: string;
  nickname?: string;
  email?: string;
  gender?: number;
  position?: string;
}

export function getTkUserList(params?: TkUserParams) {
  return requestClient.get<{ list: TkUser[]; count: number }>(`${API_PREFIX}/list`, { params });
}

export function getTkUserDetail(id: number) {
  return requestClient.get<TkUser>(`${API_PREFIX}/info`, { params: { id } });
}

export function createTkUser(data: TkUserFormData) {
  return requestClient.post<TkUser>(`${API_PREFIX}/add`, data);
}

export function updateTkUserStatus(id: number, status: number) {
  return requestClient.post(`${API_PREFIX}/update_status`, { id, status });
}

export function deleteTkUser(id: number) {
  return requestClient.post(`${API_PREFIX}/delete`, { id });
}

export function getTkUserAll() {
  return requestClient.get<TkUser[]>(`${API_PREFIX}/all`);
}
