import { requestClient } from '#/api/request';

const API_PREFIX = '';

export interface SysUser {
  id: number;
  username: string;
  nickname: string;
  avatar?: string;
  email?: string;
  phone?: string;
  gender: number;
  status: number;
  is_super: number;
  last_login_ip?: string;
  last_login_time?: string;
  remark?: string;
  create_time: string;
  update_time: string;
}

export interface SysUserParams {
  page?: number;
  limit?: number;
  username?: string;
  nickname?: string;
  phone?: string;
  status?: number;
}

export interface SysUserForm {
  id?: number;
  username: string;
  password?: string;
  nickname: string;
  avatar?: string;
  email?: string;
  phone?: string;
  gender?: number;
  status?: number;
  remark?: string;
  role_ids?: number[];
}

export function getUserList(params: SysUserParams) {
  return requestClient.get<{ list: SysUser[]; count: number }>(`${API_PREFIX}/sys_admin/list`, { params });
}

export function getUserDetail(id: number) {
  return requestClient.get<SysUser>(`${API_PREFIX}/sys_admin/info`, { params: { id } });
}

export function createUser(data: SysUserForm) {
  return requestClient.post<SysUser>(`${API_PREFIX}/sys_admin/add`, data);
}

export function updateUser(data: SysUserForm) {
  return requestClient.post<SysUser>(`${API_PREFIX}/sys_admin/update`, data);
}

export function deleteUser(id: number) {
  return requestClient.post(`${API_PREFIX}/sys_admin/delete`, { id });
}

export function resetPassword(id: number) {
  return requestClient.post(`${API_PREFIX}/sys_admin/${id}/reset-password`);
}

export function updateStatus(id: number, status: number) {
  return requestClient.post(`${API_PREFIX}/sys_admin/update_status`, { id,status });
}
