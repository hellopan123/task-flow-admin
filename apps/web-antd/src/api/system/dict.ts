import { requestClient } from '#/api/request';

const API_PREFIX = '/dict';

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
  return requestClient.get<{ list: SysDict[]; count: number }>(`${API_PREFIX}/list`, { params });
}

export function getDictDetail(id: number) {
  return requestClient.get<SysDict>(`${API_PREFIX}/info`, { params: { id } });
}

export function getDictAll() {
  return requestClient.get<SysDict[]>(`${API_PREFIX}/all`);
}

export function createDict(data: Partial<SysDict>) {
  return requestClient.post<SysDict>(`${API_PREFIX}/add`, data);
}

export function updateDict(id: number, data: Partial<SysDict>) {
  return requestClient.post<SysDict>(`${API_PREFIX}/update`, { id, ...data });
}

export function updateDictStatus(id: number, status: number) {
  return requestClient.post(`${API_PREFIX}/update_status`, { id, status });
}

export function deleteDict(id: number) {
  return requestClient.post(`${API_PREFIX}/delete`, { id });
}

export function getDictItemsByCode(dictCode: string) {
  return requestClient.get<SysDictItem[]>(`${API_PREFIX}/items_by_code`, { params: { dict_code: dictCode } });
}

export function updateDictItems(dictCode: string, items: Partial<SysDictItem>[]) {
  return requestClient.post(`${API_PREFIX}/update_items`, { dict_code: dictCode, items });
}

export function getDictItemList(dictId: number) {
  return requestClient.get<SysDictItem[]>(`${API_PREFIX}/item/list`, { params: { dict_id: dictId } });
}

export function createDictItem(data: Partial<SysDictItem>) {
  return requestClient.post<SysDictItem>(`${API_PREFIX}/item/add`, data);
}

export function updateDictItem(id: number, data: Partial<SysDictItem>) {
  return requestClient.post<SysDictItem>(`${API_PREFIX}/item/update`, { id, ...data });
}

export function updateDictItemStatus(id: number, status: number) {
  return requestClient.post(`${API_PREFIX}/item/update_status`, { id, status });
}

export function deleteDictItem(id: number) {
  return requestClient.post(`${API_PREFIX}/item/delete`, { id });
}
