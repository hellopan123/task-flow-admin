import { requestClient } from '#/api/request';

const API_PREFIX = '/system';

export interface OperationLog {
  id: number;
  module: string;
  operationType: string;
  operationDesc?: string;
  requestMethod: string;
  requestUrl: string;
  requestParams?: string;
  responseResult?: string;
  ip: string;
  location?: string;
  userAgent?: string;
  operatorId: number;
  operatorName: string;
  status: number;
  errorMsg?: string;
  costTime: number;
  createTime: string;
}

export interface LoginLog {
  id: number;
  username: string;
  ip: string;
  location?: string;
  browser?: string;
  os?: string;
  loginType: string;
  loginStatus: number;
  loginMsg?: string;
  loginTime: string;
}

export interface LogParams {
  page?: number;
  pageSize?: number;
  module?: string;
  operatorName?: string;
  status?: number;
  startTime?: string;
  endTime?: string;
}

export interface LoginLogParams {
  page?: number;
  pageSize?: number;
  username?: string;
  loginStatus?: number;
  startTime?: string;
  endTime?: string;
}

export function getOperationLogList(params?: LogParams) {
  return requestClient.get<{ list: OperationLog[]; total: number }>(`${API_PREFIX}/log/operation/list`, { params });
}

export function getOperationLogDetail(id: number) {
  return requestClient.get<OperationLog>(`${API_PREFIX}/log/operation/${id}`);
}

export function deleteOperationLog(id: number) {
  return requestClient.delete(`${API_PREFIX}/log/operation/${id}`);
}

export function clearOperationLog() {
  return requestClient.delete(`${API_PREFIX}/log/operation/clear`);
}

export function getLoginLogList(params?: LoginLogParams) {
  return requestClient.get<{ list: LoginLog[]; total: number }>(`${API_PREFIX}/log/login/list`, { params });
}

export function deleteLoginLog(id: number) {
  return requestClient.delete(`${API_PREFIX}/log/login/${id}`);
}

export function clearLoginLog() {
  return requestClient.delete(`${API_PREFIX}/log/login/clear`);
}
