import { requestClient } from '#/api/request';

const API_PREFIX = '/business';

export interface Requirement {
  id: number;
  requirementName: string;
  requirementCode?: string;
  description?: string;
  sourceType: number;
  sourceFileName?: string;
  projectId?: number;
  projectName?: string;
  priority: number;
  status: number;
  ownerId?: number;
  ownerName?: string;
  taskCount: number;
  completedTaskCount: number;
  progress: number;
  startDate?: string;
  endDate?: string;
  createTime: string;
}

export interface RequirementParams {
  page?: number;
  pageSize?: number;
  requirementName?: string;
  projectId?: number;
  status?: number;
  priority?: number;
}

export function getRequirementList(params?: RequirementParams) {
  return requestClient.get<{ list: Requirement[]; total: number }>(`${API_PREFIX}/requirement/list`, { params });
}

export function getRequirementDetail(id: number) {
  return requestClient.get<Requirement>(`${API_PREFIX}/requirement/${id}`);
}

export function createRequirement(data: Partial<Requirement>) {
  return requestClient.post<Requirement>(`${API_PREFIX}/requirement`, data);
}

export function updateRequirement(id: number, data: Partial<Requirement>) {
  return requestClient.put<Requirement>(`${API_PREFIX}/requirement/${id}`, data);
}

export function updateRequirementStatus(id: number, status: number) {
  return requestClient.patch(`${API_PREFIX}/requirement/${id}/status`, { status });
}

export function deleteRequirement(id: number) {
  return requestClient.delete(`${API_PREFIX}/requirement/${id}`);
}

export function exportRequirements(params?: RequirementParams) {
  return requestClient.get(`${API_PREFIX}/requirement/export`, { params, responseType: 'blob' });
}
