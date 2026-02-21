import { requestClient } from '#/api/request';

const API_PREFIX = '/system';

export interface SysRole {
  id: number;
  roleName: string;
  roleCode: string;
  sort: number;
  status: number;
  remark?: string;
  createTime: string;
  updateTime: string;
}

export interface SysRoleParams {
  page?: number;
  pageSize?: number;
  roleName?: string;
  roleCode?: string;
  status?: number;
}

export interface SysRoleForm {
  id?: number;
  roleName: string;
  roleCode: string;
  sort?: number;
  status?: number;
  remark?: string;
  menuIds?: number[];
}

export function getRoleList(params?: SysRoleParams) {
  return requestClient.get<{ list: SysRole[]; total: number }>(`${API_PREFIX}/role/list`, { params });
}

export function getAllRoles() {
  return requestClient.get<SysRole[]>(`${API_PREFIX}/role/all`);
}

export function getRoleDetail(id: number) {
  return requestClient.get<SysRole>(`${API_PREFIX}/role/${id}`);
}

export function createRole(data: SysRoleForm) {
  return requestClient.post<SysRole>(`${API_PREFIX}/role`, data);
}

export function updateRole(id: number, data: SysRoleForm) {
  return requestClient.put<SysRole>(`${API_PREFIX}/role/${id}`, data);
}

export function deleteRole(id: number) {
  return requestClient.delete(`${API_PREFIX}/role/${id}`);
}

export function getRoleMenus(id: number) {
  return requestClient.get<number[]>(`${API_PREFIX}/role/${id}/menus`);
}

export function updateRoleMenus(id: number, menuIds: number[]) {
  return requestClient.put(`${API_PREFIX}/role/${id}/menus`, { menuIds });
}
