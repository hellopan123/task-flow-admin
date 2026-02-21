import { requestClient } from '#/api/request';

const API_PREFIX = '/business';

export interface Project {
  id: number;
  projectName: string;
  projectCode?: string;
  description?: string;
  ownerId?: number;
  ownerName?: string;
  startDate?: string;
  endDate?: string;
  status: number;
  progress: number;
  memberCount: number;
  requirementCount: number;
  taskCount: number;
  sort: number;
  createTime: string;
}

export interface ProjectParams {
  page?: number;
  pageSize?: number;
  projectName?: string;
  status?: number;
}

export function getProjectList(params?: ProjectParams) {
  return requestClient.get<{ list: Project[]; total: number }>(`${API_PREFIX}/project/list`, { params });
}

export function getProjectDetail(id: number) {
  return requestClient.get<Project>(`${API_PREFIX}/project/${id}`);
}

export function createProject(data: Partial<Project>) {
  return requestClient.post<Project>(`${API_PREFIX}/project`, data);
}

export function updateProject(id: number, data: Partial<Project>) {
  return requestClient.put<Project>(`${API_PREFIX}/project/${id}`, data);
}

export function updateProjectStatus(id: number, status: number) {
  return requestClient.patch(`${API_PREFIX}/project/${id}/status`, { status });
}

export function deleteProject(id: number) {
  return requestClient.delete(`${API_PREFIX}/project/${id}`);
}
