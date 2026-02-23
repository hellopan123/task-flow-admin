import { requestClient } from '#/api/request';

const API_PREFIX = '/config';

export interface SysConfig {
  id: number;
  config_group: string;
  config_key: string;
  config_value: string;
  config_name: string;
  config_type: 'string' | 'number' | 'boolean' | 'json' | 'array';
  sort: number;
  status: number;
  remark?: string;
  create_time: string;
  update_time: string;
}

export interface SysConfigParams {
  page?: number;
  limit?: number;
  config_group?: string;
  config_key?: string;
  config_name?: string;
  status?: number;
}

export function getConfigList(params?: SysConfigParams) {
  return requestClient.get<{ list: SysConfig[]; count: number }>(`${API_PREFIX}/list`, { params });
}

export function getConfigDetail(id: number) {
  return requestClient.get<SysConfig>(`${API_PREFIX}/info`, { params: { id } });
}

export function getConfigGroups() {
  return requestClient.get<{ name: string; value: string }[]>(`${API_PREFIX}/groups`);
}

export function getConfigByGroup(configGroup: string) {
  return requestClient.get<SysConfig[]>(`${API_PREFIX}/by_group`, { params: { config_group: configGroup } });
}

export function createConfig(data: Partial<SysConfig>) {
  return requestClient.post<SysConfig>(`${API_PREFIX}/add`, data);
}

export function updateConfig(id: number, data: Partial<SysConfig>) {
  return requestClient.post<SysConfig>(`${API_PREFIX}/update`, { id, ...data });
}

export function updateConfigStatus(id: number, status: number) {
  return requestClient.post(`${API_PREFIX}/update_status`, { id, status });
}

export function deleteConfig(id: number) {
  return requestClient.post(`${API_PREFIX}/delete`, { id });
}

export function batchUpdateConfig(configs: Partial<SysConfig>[]) {
  return requestClient.post(`${API_PREFIX}/batch_update`, { configs });
}
