<script setup lang="ts">
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { SysUser, SysUserForm } from '#/api/system/user';

import { Page, useVbenDrawer } from '@vben/common-ui';
import { Plus } from '@vben/icons';

import { Button, message, Modal } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  createUser,
  deleteUser,
  getUserList,
  resetPassword,
  updateStatus,
  updateUser,
} from '#/api/system/user';

import Form from './modules/form.vue';

defineOptions({ name: 'SystemUser' });

const [FormDrawer, formDrawerApi] = useVbenDrawer({
  connectedComponent: Form,
  destroyOnClose: true,
});

const columns: VxeTableGridOptions['columns'] = [
  { field: 'id', title: 'ID', width: 80 },
  { field: 'username', title: '用户名', width: 120 },
  { field: 'nickname', title: '昵称', width: 120 },
  { field: 'phone', title: '手机号', width: 130 },
  { field: 'email', title: '邮箱', width: 180 },
  {
    field: 'status',
    title: '状态',
    width: 100,
    slots: { default: 'status' },
  },
  { field: 'create_time', title: '创建时间', width: 180 },
  {
    field: 'action',
    title: '操作',
    width: 200,
    fixed: 'right',
    slots: { default: 'action' },
  },
];

const [Grid, gridApi] = useVbenVxeGrid({
  formOptions: {
    schema: [
      {
        component: 'Input',
        fieldName: 'username',
        label: '用户名',
      },
      {
        component: 'Input',
        fieldName: 'nickname',
        label: '昵称',
      },
      {
        component: 'Input',
        fieldName: 'phone',
        label: '手机号',
      },
      {
        component: 'Select',
        componentProps: {
          allowClear: true,
          options: [
            { label: '启用', value: 1 },
            { label: '禁用', value: 2 },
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
          const res = await getUserList({
            page: page.currentPage,
            limit: page.pageSize,
            ...formValues,
          });
          return {
            items: res.list || [],
            total: res.count || 0,
          };
        },
      },
    },
    rowConfig: {
      keyField: 'id',
    },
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

function onEdit(row: SysUser) {
  formDrawerApi.setData(row).open();
}

function onDelete(row: SysUser) {
  Modal.confirm({
    title: '确认删除',
    content: `确定要删除用户 "${row.username}" 吗？`,
    onOk: async () => {
      await deleteUser(row.id);
      message.success('删除成功');
      onRefresh();
    },
  });
}

function onStatusChange(row: SysUser) {
  const newStatus = row.status === 1 ? 2 : 1;
  Modal.confirm({
    title: '切换状态',
    content: `确定要${newStatus === 1 ? '启用' : '禁用'}用户 "${row.username}" 吗？`,
    onOk: async () => {
      await updateStatus(row.id, newStatus);
      message.success('状态更新成功');
      onRefresh();
    },
  });
}

function onResetPassword(row: SysUser) {
  Modal.confirm({
    title: '重置密码',
    content: `确定要重置用户 "${row.username}" 的密码吗？`,
    onOk: async () => {
      await resetPassword(row.id);
      message.success('密码已重置为默认密码');
    },
  });
}

function onRefresh() {
  gridApi.query();
}
</script>

<template>
  <Page auto-content-height>
    <FormDrawer @success="onRefresh" />
    <Grid table-title="用户管理">
      <template #toolbar-tools>
        <Button type="primary" @click="onCreate">
          <Plus class="size-5" />
          新增用户
        </Button>
      </template>
      <template #status="{ row }">
        <span :class="row.status === 1 ? 'text-green-500' : 'text-red-500'">
          {{ row.status === 1 ? '启用' : '禁用' }}
        </span>
      </template>
      <template #action="{ row }">
        <Button type="link" size="small" @click="onEdit(row)">编辑</Button>
        <Button type="link" size="small" @click="onResetPassword(row)">
          重置密码
        </Button>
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
