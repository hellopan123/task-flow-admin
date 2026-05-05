<script setup lang="ts">
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { TkUser } from '#/api/business/user';

import { Page, useVbenDrawer } from '@vben/common-ui';
import { Plus } from '@vben/icons';

import { Button, message, Modal } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  deleteTkUser,
  getTkUserList,
  updateTkUserStatus,
} from '#/api/business/user';

import Form from './modules/form.vue';

defineOptions({ name: 'BusinessUser' });

const [FormDrawer, formDrawerApi] = useVbenDrawer({
  connectedComponent: Form,
  destroyOnClose: true,
});

const columns: VxeTableGridOptions['columns'] = [
  { field: 'id', title: 'ID', width: 80 },
  { field: 'nickname', title: '昵称', width: 150 },
  { field: 'phone', title: '手机号', width: 130 },
  { field: 'email', title: '邮箱', width: 180 },
  { field: 'gender', title: '性别', width: 80, slots: { default: 'gender' } },
  { field: 'position', title: '职位', width: 120 },
  { field: 'status', title: '状态', width: 100, slots: { default: 'status' } },
  { field: 'create_time', title: '注册时间', width: 180 },
  {
    field: 'action',
    title: '操作',
    width: 150,
    fixed: 'right',
    slots: { default: 'action' },
  },
];

const [Grid, gridApi] = useVbenVxeGrid({
  formOptions: {
    schema: [
      {
        component: 'Input',
        fieldName: 'nickname',
        label: '昵称',
        componentProps: { allowClear: true },
      },
      {
        component: 'Input',
        fieldName: 'phone',
        label: '手机号',
        componentProps: { allowClear: true },
      },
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
    submitOnChange: false,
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
            limit: page.pageSize,
            ...formValues,
          });
          return { items: res.list || [], total: res.count || 0 };
        },
      },
    },
    rowConfig: { keyField: 'id' },
    toolbarConfig: {
      custom: true,
      export: false,
      refresh: true,
      search: true,
      zoom: true,
    },
  } as VxeTableGridOptions,
});

function onCreate() {
  formDrawerApi.setData({}).open();
}

function onEdit(row: TkUser) {
  formDrawerApi.setData(row).open();
}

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

const genderMap: Record<number, string> = {
  0: '未知',
  1: '男',
  2: '女',
};
</script>

<template>
  <Page auto-content-height>
    <FormDrawer @success="onRefresh" />
    <Grid table-title="用户管理">
      <template #toolbar-tools>
        <Button type="primary" @click="onCreate">
          <Plus class="size-4" />
          新增用户
        </Button>
      </template>
      <template #gender="{ row }">
        {{ genderMap[row.gender] || '未知' }}
      </template>
      <template #status="{ row }">
        <span :class="row.status === 1 ? 'text-green-500' : 'text-red-500'">
          {{ row.status === 1 ? '启用' : '禁用' }}
        </span>
      </template>
      <template #action="{ row }">
        <Button type="link" size="small" @click="onEdit(row)">编辑</Button>
        <Button type="link" size="small" @click="onStatusChange(row)">
          {{ row.status === 1 ? '禁用' : '启用' }}
        </Button>
        <Button type="link" size="small" danger @click="onDelete(row)">
          删除
        </Button>
      </template>
    </Grid>
  </Page>
</template>
