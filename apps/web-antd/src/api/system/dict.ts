import { requestClient } from '#/api/request';

const API_PREFIX = '';

export interface SysDict {
  id: number;
  dict_name: string;
  dict_code: string;
  description?: string;
  status: number;
  remark?: string;
  create_time: string;
}

export interface SysDictItem {
  id: number;
  dict_id: number;
  item_label: string;
  item_value: string;
  item_style?: string;
  sort: number;
  status: number;
  remark?: string;
}

export interface SysDictParams {
  page?: number;
  limit?: number;
  dict_name?: string;
  dict_code?: string;
  status?: number;
}

export function getDictList(params?: SysDictParams) {
  return requestClient.get<{ list: SysDict[]; count: number }>(`${API_PREFIX}/dict/list`, { params });
}

export function getDictDetail(id: number) {
  return requestClient.get<SysDict>(`${API_PREFIX}/dict/info`,{params:{id}});
}

export function createDict(data: Partial<SysDict>) {
  return requestClient.post<SysDict>(`${API_PREFIX}/dict/add`, data);
}

export function updateDict(id: number, data: Partial<SysDict>) {
  return requestClient.post<SysDict>(`${API_PREFIX}/dict/update`, { id, ...data });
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
