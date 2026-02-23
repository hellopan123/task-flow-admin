import type { Recordable } from '@vben/types';

import { requestClient } from '#/api/request';

export namespace SystemRoleApi {
  export interface SystemRole {
    [key: string]: any;
    id: string;
    role_name: string;
    role_code: string;
    sort: number;
    menu_ids: string[];
    remark?: string;
    status: 0 | 1;
    create_time: string;
  }
}

/**
 * 获取角色列表数据
 */
// async function getRoleList(params: Recordable<any>) {
//   return requestClient.get<Array<SystemRoleApi.SystemRole>>(
//     '/role/list',
//     { params },
//   );
// }

async function getRoleList(params?: Recordable<any>) {
  return requestClient.get<{ list: Array<SystemRoleApi.SystemRole>; count: number }>(`/role/list`, { params });
}

/**
 * 创建角色
 * @param data 角色数据
 */
async function createRole(data: Omit<SystemRoleApi.SystemRole, 'id'>) {
  return requestClient.post('/role/add', data);
}

/**
 * 更新角色
 *
 * @param id 角色 ID
 * @param data 角色数据
 */
async function updateRole(
  id: string,
  data: Omit<SystemRoleApi.SystemRole, 'id'>,
) {
  return requestClient.post(`/role/update`, { id, ...data });
}
/**
 * 更新状态
 * @param id  
 * @param status 
 * @returns 
 */
async function updateStatus(
  id: string,
  status: number,
) {
  return requestClient.post(`/role/update_status`, { id, status });
}

/**
 * 删除角色
 * @param id 角色 ID
 */
async function deleteRole(id: string) {
  return requestClient.post(`/role/delete`, { id });
}

export { createRole, deleteRole, getRoleList, updateRole,updateStatus };
