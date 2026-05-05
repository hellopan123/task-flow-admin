# Verification & Fix Plan for H5 Project Business Logic

The H5 project (`task-admin/apps/web-antd`) has mismatched API definitions compared to the backend API (`task-api`). The frontend is currently using Admin-style API paths (e.g., `/business/task`, `/user/list`) while the backend exposes Client-style API paths (e.g., `/api/task`, `/api/user/info`).

I will update the frontend API definitions to align with the `task-api` Client routes.

## 1. Auth Module (`src/api/core/auth.ts`)
- [ ] Verify `loginApi`, `refreshTokenApi`, `logoutApi`. They seem correct (`/auth/login`, etc. under `/api`).
- [ ] Remove `getAccessCodesApi` as `/auth/codes` does not exist in backend.

## 2. User Module (`src/api/core/user.ts` & `src/api/business/user.ts`)
- [ ] Update `src/api/core/user.ts`: Change `getUserInfoApi` path from `/user_info` to `/user/info`.
- [ ] Refactor `src/api/business/user.ts`:
    - Remove Admin-only methods (`getTkUserList`, `createTkUser`, `updateTkUserStatus`, `deleteTkUser`, `getTkUserAll`).
    - Add `updateProfile` and `updatePassword` methods which are available in `/api/user`.

## 3. Project Module (`src/api/business/project.ts`)
- [ ] Update `getProjectDetail`: Change path from `/project/info` to `/project/detail`.
- [ ] Update `createProject`: Change path from `/project/add` to `/project/create`.
- [ ] Update `updateProject`: Change path from `POST /project/update` to `PUT /project/update`.
- [ ] Update `deleteProject`: Change path from `POST /project/delete` to `DELETE /project/delete`.
- [ ] Remove `updateProjectStatus` (not available in Client API).
- [ ] Add `getProjectDict` (`/project/dict`), `addMembers`, `removeMember`, `getMembers`, `getAvailableMembers`.

## 4. Task Module (`src/api/business/task.ts`)
- [ ] Remove `API_PREFIX = '/business'`. Use `API_PREFIX = '/task'` or just relative paths.
- [ ] Update `getTaskList`: Path `/task/list`.
- [ ] Update `getTaskDetail`: Path `/task/detail` (with `id` param), not `/task/{id}`.
- [ ] Update `updateTaskStatus`: Path `PATCH /task/update_status` (with `id`, `status` in body), not `/task/{id}/status`.
- [ ] Update `deleteTask`: Path `DELETE /task/delete` (with `id` in body/query), not `/task/{id}`.
- [ ] Add `getMyTasks` (`/task/my`), `getTaskMetrics` (`/task/metrics`), `createTask` (`/task/create`), `updateTask` (`PUT /task/update`), `updateTaskProgress` (`PATCH /task/update_progress`), `assignTask` (`/task/assign`).
- [ ] Remove `exportTasks` (not available).

## 5. Requirement Module (`src/api/business/requirement.ts`)
- [ ] Remove `API_PREFIX = '/business'`.
- [ ] Update paths to match `/api/requirement` (list, detail, by_project, create, update, update_status, delete).
- [ ] Ensure methods (GET/POST/PUT/DELETE) match backend.

## 6. Notification Module (`src/api/business/notification.ts`)
- [ ] Remove `API_PREFIX = '/business'`.
- [ ] Update paths to match `/api/notification` (list, unread_count, mark_read, mark_all_read, delete).
- [ ] Remove `sendNotification`, `sendBatchNotification` (Admin only).

## 7. Feedback Module (`src/api/business/feedback.ts`)
- [ ] Remove `API_PREFIX = '/business'`.
- [ ] Update paths to match `/api/feedback` (list, detail, create).

## 8. FAQ Module (`src/api/business/faq.ts`)
- [ ] Update to use `/app/faq` for listing.
- [ ] Remove Admin-only CRUD operations if not supported by backend Client API.

## 9. Group Module (`src/api/business/group.ts`)
- [ ] Check if `task-api` supports group operations for clients. If not, remove or mock. (Backend has no `/api/group` routes).

## 10. Verification
- [ ] Review all changes to ensure type safety and correct parameter passing.
