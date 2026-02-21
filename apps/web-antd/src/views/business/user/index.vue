<script setup lang="ts">
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { TkUser } from '#/api/business/user';

import { Page } from '@vben/common-ui';

import { Button, message, Modal } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { deleteTkUser, getTkUserList, updateTkUserStatus } from '#/api/business/user';

defineOptions({ name: 'BusinessUser' });

const columns: VxeTableGridOptions['columns'] = [
  { field: 'id', title: 'ID', width: 80 },
  { field: 'nickname', title: '昵称', width: 150 },
  { field: 'phone', title: '手机号', width: 130 },
  { field: 'email', title: '邮箱', width: 180 },
  { field: 'status', title: '状态', width: 100, slots: { default: 'status' } },
  { field: 'createTime', title: '注册时间', width: 180 },
  { field: 'action', title: '操作', width: 150, fixed: 'right', slots: { default: 'action' } },
];

const [Grid, gridApi] = useVbenVxeGrid({
  formOptions: {
    schema: [
      { component: 'Input', fieldName: 'nickname', label: '昵称' },
      { component: 'Input', fieldName: 'phone', label: '手机号' },
      {
        component: 'Select',
        componentProps: {
          allowClear: true,
          options: [
            { label: '启用', value: 1 },
            { label: '禁用', value: 0 },
          ],
        },
        fieldName: 'status',
        label: '状态',
      },
    ],
    submitOnChange: true,
  },
  gridOptions: {
    columns,
    height: 'auto',
    keepSource: true,
    proxyConfig: {
      ajax: {
        query: async ({ page }, formValues) => {
          const res = await getTkUserList({
            page: page.currentPage,
            pageSize: page.pageSize,
            ...formValues,
          });
          return { items: res.list || [], total: res.total || 0 };
        },
      },
    },
    rowConfig: { keyField: 'id' },
    toolbarConfig: { custom: true, export: false, refresh: true, search: true, zoom: true },
  } as VxeTableGridOptions,
});

function onStatusChange(row: TkUser) {
  const newStatus = row.status === 1 ? 0 : 1;
  Modal.confirm({
    title: '切换状态',
    content: `确定要${newStatus === 1 ? '启用' : '禁用'}该用户吗？`,
    onOk: async () => {
      await updateTkUserStatus(row.id, newStatus);
      message.success('状态更新成功');
      onRefresh();
    },
  });
}

function onDelete(row: TkUser) {
  Modal.confirm({
    title: '确认删除',
    content: '确定要删除该用户吗？',
    onOk: async () => {
      await deleteTkUser(row.id);
      message.success('删除成功');
      onRefresh();
    },
  });
}

function onRefresh() {
  gridApi.query();
}
</script>

<template>
  <Page auto-content-height>
    <Grid table-title="用户管理">
      <template #status="{ row }">
        <span :class="row.status === 1 ? 'text-green-500' : 'text-red-500'">
          {{ row.status === 1 ? '启用' : '禁用' }}
        </span>
      </template>
      <template #action="{ row }">
        <Button type="link" size="small" @click="onStatusChange(row)">
          {{ row.status === 1 ? '禁用' : '启用' }}
        </Button>
        <Button type="link" size="small" danger @click="onDelete(row)">删除</Button>
      </template>
    </Grid>
  </Page>
</template>
