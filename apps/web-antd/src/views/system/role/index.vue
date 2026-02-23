<script setup lang="ts">
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { SysRole } from '#/api/system/role';

import { Page, useVbenDrawer } from '@vben/common-ui';
import { Plus } from '@vben/icons';

import { Button, message, Modal } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  createRole,
  deleteRole,
  getRoleList,
  updateRole,
} from '#/api/system/role';

import Form from './modules/form.vue';

defineOptions({ name: 'SystemRole' });

const [FormDrawer, formDrawerApi] = useVbenDrawer({
  connectedComponent: Form,
  destroyOnClose: true,
});

const columns: VxeTableGridOptions['columns'] = [
  { field: 'id', title: 'ID', width: 80 },
  { field: 'role_name', title: '角色名称', width: 150 },
  { field: 'role_code', title: '角色编码', width: 150 },
  { field: 'sort', title: '排序', width: 80 },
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
    width: 180,
    fixed: 'right',
    slots: { default: 'action' },
  },
];

const [Grid, gridApi] = useVbenVxeGrid({
  formOptions: {
    schema: [
      {
        component: 'Input',
        fieldName: 'role_name',
        label: '角色名称',
      },
      {
        component: 'Input',
        fieldName: 'role_code',
        label: '角色编码',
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
    submitOnChange: true,
  },
  gridOptions: {
    columns,
    height: 'auto',
    keepSource: true,
    proxyConfig: {
      ajax: {
        query: async ({ page }, formValues) => {
          const res = await getRoleList({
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

function onEdit(row: SysRole) {
  formDrawerApi.setData(row).open();
}

function onDelete(row: SysRole) {
  Modal.confirm({
    title: '确认删除',
    content: `确定要删除角色 "${row.role_name}" 吗？`,
    onOk: async () => {
      await deleteRole(row.id);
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
    <FormDrawer @success="onRefresh" />
    <Grid table-title="角色管理">
      <template #toolbar-tools>
        <Button type="primary" @click="onCreate">
          <Plus class="size-5" />
          新增角色
        </Button>
      </template>
      <template #status="{ row }">
        <span :class="row.status === 1 ? 'text-green-500' : 'text-red-500'">
          {{ row.status === 1 ? '启用' : '禁用' }}
        </span>
      </template>
      <template #action="{ row }">
        <Button type="link" size="small" @click="onEdit(row)">编辑</Button>
        <Button type="link" size="small" danger @click="onDelete(row)">
          删除
        </Button>
      </template>
    </Grid>
  </Page>
</template>
