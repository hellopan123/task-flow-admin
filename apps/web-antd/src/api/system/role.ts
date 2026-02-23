import { requestClient } from '#/api/request';

const API_PREFIX = '';

export interface SysRole {
  id: number;
  role_name: string;
  role_code: string;
  sort: number;
  status: number;
  remark?: string;
  create_time: string;
  update_time: string;
}

export interface SysRoleParams {
  page?: number;
  limit?: number;
  role_name?: string;
  role_code?: string;
  status?: number;
}

export interface SysRoleForm {
  id?: number;
  role_name: string;
  role_code: string;
  sort?: number;
  status?: number;
  remark?: string;
  menu_ids?: number[];
}

export function getRoleList(params?: SysRoleParams) {
  return requestClient.get<{ list: SysRole[]; count: number }>(`${API_PREFIX}/role/list`, { params });
}

export function getAllRoles() {
  return requestClient.get<SysRole[]>(`${API_PREFIX}/role/all`);
}

export function getRoleDetail(id: number) {
  return requestClient.get<SysRole>(`${API_PREFIX}/role/info`, { params: { id } });
}

export function createRole(data: SysRoleForm) {
  return requestClient.post<SysRole>(`${API_PREFIX}/role/add`, data);
}

export function updateRole(id: number, data: SysRoleForm) {
  return requestClient.post<SysRole>(`${API_PREFIX}/role/update`, { id, ...data });
}

export function updateStatus(id: number, status: number) {
  return requestClient.post<SysRole>(`${API_PREFIX}/role/update_status`, { id, status });
}

export function deleteRole(id: number) {
  return requestClient.post(`${API_PREFIX}/role/delete`, { id });
}

export function getRoleMenus(id: number) {
  return requestClient.get<number[]>(`${API_PREFIX}/role/${id}/menus`);
}

export function updateRoleMenus(id: number, menuIds: number[]) {
  return requestClient.post(`${API_PREFIX}/role/update_menus`, {id, menuIds });
}
