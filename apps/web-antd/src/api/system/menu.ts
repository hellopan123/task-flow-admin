import { requestClient } from '#/api/request';

const API_PREFIX = '/system';

export interface SysMenu {
  id: number;
  parentId: number;
  menuName: string;
  menuCode?: string;
  menuType: number;
  routePath?: string;
  component?: string;
  permission?: string;
  icon?: string;
  sort: number;
  visible: number;
  status: number;
  isExternal: number;
  isCached: number;
  remark?: string;
  createTime: string;
  children?: SysMenu[];
}

export interface SysMenuForm {
  id?: number;
  parentId?: number;
  menuName: string;
  menuCode?: string;
  menuType: number;
  routePath?: string;
  component?: string;
  permission?: string;
  icon?: string;
  sort?: number;
  visible?: number;
  status?: number;
  isExternal?: number;
  isCached?: number;
  remark?: string;
}

export function getMenuList() {
  return requestClient.get<SysMenu[]>(`${API_PREFIX}/menu/list`);
}

export function getMenuTree() {
  return requestClient.get<SysMenu[]>(`${API_PREFIX}/menu/tree`);
}

export function getMenuDetail(id: number) {
  return requestClient.get<SysMenu>(`${API_PREFIX}/menu/${id}`);
}

export function createMenu(data: SysMenuForm) {
  return requestClient.post<SysMenu>(`${API_PREFIX}/menu`, data);
}

export function updateMenu(id: number, data: SysMenuForm) {
  return requestClient.put<SysMenu>(`${API_PREFIX}/menu/${id}`, data);
}

export function deleteMenu(id: number) {
  return requestClient.delete(`${API_PREFIX}/menu/${id}`);
}
