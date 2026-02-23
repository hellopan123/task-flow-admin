import { requestClient } from '#/api/request';

const API_PREFIX = '';

export interface OperationLog {
  id: number;
  module: string;
  operation_type: string;
  operation_desc?: string;
  request_method: string;
  request_url: string;
  request_params?: string;
  response_result?: string;
  ip: string;
  location?: string;
  user_agent?: string;
  operator_id: number;
  operator_name: string;
  status: number;
  error_msg?: string;
  cost_time: number;
  create_time: string;
}

export interface LoginLog {
  id: number;
  username: string;
  ip: string;
  location?: string;
  browser?: string;
  os?: string;
  login_type: string;
  login_status: number;
  login_msg?: string;
  login_time: string;
}

export interface LogParams {
  page?: number;
  limit?: number;
  module?: string;
  operator_name?: string;
  status?: number;
  start_time?: string;
  end_time?: string;
}

export interface LoginLogParams {
  page?: number;
  limit?: number;
  username?: string;
  login_status?: number;
  start_time?: string;
  end_time?: string;
}

export function getOperationLogList(params?: LogParams) {
  return requestClient.get<{ list: OperationLog[]; count: number }>(`${API_PREFIX}/operation_log/list`, { params });
}

export function getOperationLogDetail(id: number) {
  return requestClient.get<OperationLog>(`${API_PREFIX}/operation_log/info`, { params: { id } });
}

export function deleteOperationLog(id: number) {
  return requestClient.post(`${API_PREFIX}/operation_log/delete`, { id });
}

export function clearOperationLog() {
  return requestClient.post(`${API_PREFIX}/operation_log/clear`);
}

export function getLoginLogList(params?: LoginLogParams) {
  return requestClient.get<{ list: LoginLog[]; count: number }>(`${API_PREFIX}/login_log/list`, { params });
}

export function getLoginLogDetail(id: number) {
  return requestClient.get<LoginLog>(`${API_PREFIX}/login_log/info`, { params: { id } });
}

export function deleteLoginLog(id: number) {
  return requestClient.post(`${API_PREFIX}/login_log/delete`, { id });
}

export function clearLoginLog() {
  return requestClient.post(`${API_PREFIX}/login_log/clear`);
}
