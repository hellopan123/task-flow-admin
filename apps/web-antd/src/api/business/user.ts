import { requestClient } from '#/api/request';

const API_PREFIX = '/user';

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
