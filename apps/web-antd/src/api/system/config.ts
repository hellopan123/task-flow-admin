import { requestClient } from '#/api/request';

const API_PREFIX = '/system';

export interface SysConfig {
  id: number;
  configGroup: string;
  configKey: string;
  configValue: string;
  configName: string;
  configType: string;
  sort: number;
  status: number;
  remark?: string;
  createTime: string;
}

export interface SysConfigParams {
  page?: number;
  pageSize?: number;
  configGroup?: string;
  configKey?: string;
  status?: number;
}

export function getConfigList(params?: SysConfigParams) {
  return requestClient.get<{ list: SysConfig[]; total: number }>(`${API_PREFIX}/config/list`, { params });
}

export function getConfigDetail(id: number) {
  return requestClient.get<SysConfig>(`${API_PREFIX}/config/${id}`);
}

export function getConfigByKey(group: string, key: string) {
  return requestClient.get<SysConfig>(`${API_PREFIX}/config/${group}/${key}`);
}

export function createConfig(data: Partial<SysConfig>) {
  return requestClient.post<SysConfig>(`${API_PREFIX}/config`, data);
}

export function updateConfig(id: number, data: Partial<SysConfig>) {
  return requestClient.put<SysConfig>(`${API_PREFIX}/config/${id}`, data);
}

export function deleteConfig(id: number) {
  return requestClient.delete(`${API_PREFIX}/config/${id}`);
}
