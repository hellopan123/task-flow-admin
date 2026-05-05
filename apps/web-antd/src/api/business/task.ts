import { requestClient } from '#/api/request';

const API_PREFIX = '/task';

export interface Task {
  id: number;
  title: string;
  description?: string;
  project_id?: number;
  requirement_id?: number;
  priority: number;
  status: number;
  progress: number;
  owner_id?: number;
  owner_name?: string;
  start_date?: string;
  end_date?: string;
  create_time: string;
  update_time?: string;
}

export interface TaskParams {
  page?: number;
  limit?: number;
  title?: string;
  project_id?: number;
  status?: number;
  priority?: number;
}

export function getTaskList(params?: TaskParams) {
  return requestClient.get<{ list: Task[]; count: number }>(`${API_PREFIX}/list`, { params });
}

export function getMyTasks(params?: TaskParams) {
  return requestClient.get<{ list: Task[]; count: number }>(`${API_PREFIX}/my`, { params });
}

export function getTaskDetail(id: number) {
  return requestClient.get<Task>(`${API_PREFIX}/detail`, { params: { id } });
}

export function createTask(data: Partial<Task>) {
  return requestClient.post<Task>(`${API_PREFIX}/create`, data);
}

export function batchCreateTasks(tasks: Partial<Task>[]) {
  return requestClient.post<{ count: number }>(`${API_PREFIX}/batch`, { tasks });
}

export function updateTask(id: number, data: Partial<Task>) {
  return requestClient.put<void>(`${API_PREFIX}/update`, { id, ...data });
}

export function updateTaskStatus(id: number, status: number) {
  return requestClient.patch<void>(`${API_PREFIX}/update_status`, { id, status });
}

export function updateTaskProgress(id: number, progress: number) {
  return requestClient.patch<void>(`${API_PREFIX}/update_progress`, { id, progress });
}

export function deleteTask(id: number) {
  return requestClient.delete<void>(`${API_PREFIX}/delete`, { params: { id } });
}

export function assignTask(id: number, owner_id: number) {
  return requestClient.post<void>(`${API_PREFIX}/assign`, { id, owner_id });
}

export function batchAssignTasks(task_ids: number[], owner_id: number) {
  return requestClient.post<{ count: number }>(`${API_PREFIX}/batch_assign`, { task_ids, owner_id });
}

export function getTaskMetrics() {
  return requestClient.get<any>(`${API_PREFIX}/metrics`);
}

export function getTaskStatistics(project_id?: number) {
  return requestClient.get<any>(`${API_PREFIX}/statistics`, { params: { project_id } });
}
