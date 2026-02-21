import { requestClient } from '#/api/request';

const API_PREFIX = '/system';

export interface SysDict {
  id: number;
  dictName: string;
  dictCode: string;
  description?: string;
  status: number;
  remark?: string;
  createTime: string;
}

export interface SysDictItem {
  id: number;
  dictId: number;
  itemLabel: string;
  itemValue: string;
  itemStyle?: string;
  sort: number;
  status: number;
  remark?: string;
}

export interface SysDictParams {
  page?: number;
  pageSize?: number;
  dictName?: string;
  dictCode?: string;
  status?: number;
}

export function getDictList(params?: SysDictParams) {
  return requestClient.get<{ list: SysDict[]; total: number }>(`${API_PREFIX}/dict/list`, { params });
}

export function getDictDetail(id: number) {
  return requestClient.get<SysDict>(`${API_PREFIX}/dict/${id}`);
}

export function createDict(data: Partial<SysDict>) {
  return requestClient.post<SysDict>(`${API_PREFIX}/dict`, data);
}

export function updateDict(id: number, data: Partial<SysDict>) {
  return requestClient.put<SysDict>(`${API_PREFIX}/dict/${id}`, data);
}

export function deleteDict(id: number) {
  return requestClient.delete(`${API_PREFIX}/dict/${id}`);
}

export function getDictItems(dictCode: string) {
  return requestClient.get<SysDictItem[]>(`${API_PREFIX}/dict/${dictCode}/items`);
}

export function updateDictItems(dictId: number, items: Partial<SysDictItem>[]) {
  return requestClient.put(`${API_PREFIX}/dict/${dictId}/items`, { items });
}
