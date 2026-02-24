import { requestClient } from '#/api/request';

const API_PREFIX = '';

export interface Project {
  id: number;
  project_name: string;
  project_code?: string;
  description?: string;
  owner_id?: number;
  owner_name?: string;
  start_date?: string;
  end_date?: string;
  status: number;
  progress: number;
  member_count: number;
  requirement_count: number;
  task_count: number;
  sort: number;
  create_time: string;
}

export interface ProjectParams {
  page?: number;
  limit?: number;
  project_name?: string;
  status?: number;
}

export function getProjectList(params?: ProjectParams) {
  return requestClient.get<{ list: Project[]; count: number }>(`${API_PREFIX}/project/list`, { params });
}

export function getProjectDetail(id: number) {
  return requestClient.get<Project>(`${API_PREFIX}/project/info`, { params: { id } });
}

export function createProject(data: Partial<Project>) {
  return requestClient.post<Project>(`${API_PREFIX}/project/add`, data);
}

export function updateProject(id: number, data: Partial<Project>) {
  return requestClient.post<Project>(`${API_PREFIX}/project/update`, { id, ...data });
}

export function updateProjectStatus(id: number, status: number) {
  return requestClient.post(`${API_PREFIX}/project/update_status`, { id, status });
}

export function deleteProject(id: number) {
  return requestClient.post(`${API_PREFIX}/project/delete`, { id });
}
