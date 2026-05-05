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
  status: number;
  createdAt?: string;
}

export interface TkUserFormData {
  phone: string;
  password: string;
  nickname?: string;
  email?: string;
  gender: number;
  position?: string;
}

export function createTkUser(data: TkUserFormData) {
  return requestClient.post<void>(`${API_PREFIX}/create`, data);
}

export function getTkUserList(params?: Record<string, any>) {
  return requestClient.get<TkUser[]>(`${API_PREFIX}/list`, params);
}

export function deleteTkUser(id: number) {
  return requestClient.delete<void>(`${API_PREFIX}/${id}`);
}

export function updateTkUserStatus(id: number, status: number) {
  return requestClient.put<void>(`${API_PREFIX}/${id}/status`, { status });
}

export interface UserProfile {
  id: number;
  phone: string;
  nickname?: string;
  avatar?: string;
  email?: string;
  gender: number;
}

export function getUserInfo() {
  return requestClient.get<UserProfile>(`${API_PREFIX}/info`);
}

export function updateProfile(data: Partial<UserProfile>) {
  return requestClient.post<void>(`${API_PREFIX}/update_profile`, data);
}

export function updatePassword(data: { old_password: string; new_password: string }) {
  return requestClient.post<void>(`${API_PREFIX}/update_password`, data);
}
