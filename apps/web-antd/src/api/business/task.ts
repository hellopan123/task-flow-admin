import { requestClient } from '#/api/request';

const API_PREFIX = '/business';

export interface Task {
  id: number;
  title: string;
  description?: string;
  groupId?: number;
  groupName?: string;
  requirementId?: number;
  requirementName?: string;
  creatorId: number;
  creatorName?: string;
  status: number;
  priority: number;
  progress: number;
  startDate?: string;
  dueDate?: string;
  completedTime?: string;
  assignees?: { id: number; nickname: string }[];
  createTime: string;
}

export interface TaskParams {
  page?: number;
  pageSize?: number;
  title?: string;
  groupId?: number;
  requirementId?: number;
  status?: number;
  priority?: number;
  creatorId?: number;
}

export function getTaskList(params?: TaskParams) {
  return requestClient.get<{ list: Task[]; total: number }>(`${API_PREFIX}/task/list`, { params });
}

export function getTaskDetail(id: number) {
  return requestClient.get<Task>(`${API_PREFIX}/task/${id}`);
}

export function updateTaskStatus(id: number, status: number) {
  return requestClient.patch(`${API_PREFIX}/task/${id}/status`, { status });
}

export function deleteTask(id: number) {
  return requestClient.delete(`${API_PREFIX}/task/${id}`);
}

export function exportTasks(params?: TaskParams) {
  return requestClient.get(`${API_PREFIX}/task/export`, { params, responseType: 'blob' });
}

export function getTaskStatistics() {
  return requestClient.get<{
    total: number;
    pending: number;
    inProgress: number;
    completed: number;
    cancelled: number;
    overdue: number;
  }>(`${API_PREFIX}/task/statistics`);
}
