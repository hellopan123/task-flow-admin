import { requestClient } from '#/api/request';

const API_PREFIX = '/requirement';

export interface Requirement {
  id: number;
  title: string;
  description?: string;
  project_id: number;
  status: number;
  priority: number;
  start_date?: string;
  end_date?: string;
  create_time: string;
}

export interface RequirementParams {
  page?: number;
  limit?: number;
  title?: string;
  project_id?: number;
  status?: number;
}

export function getRequirementList(params?: RequirementParams) {
  return requestClient.get<{ list: Requirement[]; count: number }>(`${API_PREFIX}/list`, { params });
}

export function getRequirementsByProject(project_id: number) {
  return requestClient.get<Requirement[]>(`${API_PREFIX}/by_project`, { params: { project_id } });
}

export function getRequirementDetail(id: number) {
  return requestClient.get<Requirement>(`${API_PREFIX}/detail`, { params: { id } });
}

export function createRequirement(data: Partial<Requirement>) {
  return requestClient.post<Requirement>(`${API_PREFIX}/create`, data);
}

export function updateRequirement(id: number, data: Partial<Requirement>) {
  return requestClient.put<void>(`${API_PREFIX}/update`, { id, ...data });
}

export function updateRequirementStatus(id: number, status: number) {
  return requestClient.patch<void>(`${API_PREFIX}/update_status`, { id, status });
}

export function deleteRequirement(id: number) {
  return requestClient.delete<void>(`${API_PREFIX}/delete`, { params: { id } });
}
