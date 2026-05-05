import { requestClient } from '#/api/request';

const API_PREFIX = '/project';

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

export interface Member {
    id: number;
    nickname: string;
    avatar?: string;
}

export function getProjectList(params?: ProjectParams) {
  return requestClient.get<{ list: Project[]; count: number }>(`${API_PREFIX}/list`, { params });
}

export function getProjectDetail(id: number) {
  return requestClient.get<Project>(`${API_PREFIX}/detail`, { params: { id } });
}

export function createProject(data: Partial<Project>) {
  return requestClient.post<{id: number}>(`${API_PREFIX}/create`, data);
}

export function updateProject(id: number, data: Partial<Project>) {
  return requestClient.put<void>(`${API_PREFIX}/update`, { id, ...data });
}

export function deleteProject(id: number) {
  return requestClient.delete<void>(`${API_PREFIX}/delete`, { params: { id } });
}

export function updateProjectStatus(id: number, status: number) {
  return requestClient.patch<void>(`${API_PREFIX}/update_status`, { id, status });
}

export function addProjectMembers(id: number, member_ids: number[]) {
    return requestClient.post(`${API_PREFIX}/add_members`, { id, member_ids });
}

export function removeProjectMember(id: number, member_id: number) {
    return requestClient.delete(`${API_PREFIX}/remove_member`, { params: { id, member_id } });
}

export function getProjectMembers(id: number) {
    return requestClient.get<Member[]>(`${API_PREFIX}/members`, { params: { id } });
}

export function getAvailableProjectMembers(id: number) {
    return requestClient.get<Member[]>(`${API_PREFIX}/available_members`, { params: { id } });
}

export function getProjectDict() {
    return requestClient.get(`${API_PREFIX}/dict`);
}
