import { requestClient } from '#/api/request';

const API_PREFIX = '/business';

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
  lastLoginIp?: string;
  lastLoginTime?: string;
  createTime: string;
}

export interface TkUserParams {
  page?: number;
  pageSize?: number;
  phone?: string;
  nickname?: string;
  status?: number;
}

export function getTkUserList(params?: TkUserParams) {
  return requestClient.get<{ list: TkUser[]; total: number }>(`${API_PREFIX}/user/list`, { params });
}

export function getTkUserDetail(id: number) {
  return requestClient.get<TkUser>(`${API_PREFIX}/user/${id}`);
}

export function updateTkUserStatus(id: number, status: number) {
  return requestClient.patch(`${API_PREFIX}/user/${id}/status`, { status });
}

export function deleteTkUser(id: number) {
  return requestClient.delete(`${API_PREFIX}/user/${id}`);
}
