import { requestClient } from '#/api/request';

const API_PREFIX = '/business';

export interface TaskGroup {
  id: number;
  groupName: string;
  description?: string;
  coverImage?: string;
  creatorId: number;
  creatorName?: string;
  memberCount: number;
  taskCount: number;
  sort: number;
  status: number;
  createTime: string;
}

export interface TaskGroupParams {
  page?: number;
  pageSize?: number;
  groupName?: string;
  status?: number;
}

export function getGroupList(params?: TaskGroupParams) {
  return requestClient.get<{ list: TaskGroup[]; total: number }>(`${API_PREFIX}/group/list`, { params });
}

export function getGroupDetail(id: number) {
  return requestClient.get<TaskGroup>(`${API_PREFIX}/group/${id}`);
}

export function updateGroupStatus(id: number, status: number) {
  return requestClient.patch(`${API_PREFIX}/group/${id}/status`, { status });
}

export function deleteGroup(id: number) {
  return requestClient.delete(`${API_PREFIX}/group/${id}`);
}
