<script setup lang="ts">
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { Project } from '#/api/business/project';

import { Page, useVbenDrawer } from '@vben/common-ui';
import { Plus } from '@vben/icons';

import { Button, message, Modal, Progress } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { deleteProject, getProjectList, updateProjectStatus } from '#/api/business/project';

import Form from './modules/form.vue';

defineOptions({ name: 'BusinessProject' });

const [FormDrawer, formDrawerApi] = useVbenDrawer({
  connectedComponent: Form,
  destroyOnClose: true,
});

const columns: VxeTableGridOptions['columns'] = [
  { field: 'id', title: 'ID', width: 80 },
  { field: 'project_name', title: '项目名称', width: 200 },
  { field: 'project_code', title: '项目代码', width: 200 },
  { field: 'description', title: '项目描述', minWidth: 200 },
  { field: 'progress', title: '进度', width: 150, slots: { default: 'progress' } },
  { field: 'status', title: '状态', width: 100, slots: { default: 'status' } },
  { field: 'create_time', title: '创建时间', width: 180 },
  { field: 'action', title: '操作', width: 180, fixed: 'right', slots: { default: 'action' } },
];

const [Grid, gridApi] = useVbenVxeGrid({
  formOptions: {
    schema: [
      { component: 'Input', fieldName: 'project_name', label: '项目名称' },
      {
        component: 'Select',
        componentProps: {
          allowClear: true,
          options: [
            { label: '进行中', value: 1 },
            { label: '已完成', value: 2 },
            { label: '已暂停', value: 0 },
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
          const res = await getProjectList({
            page: page.currentPage,
            limit: page.pageSize,
            ...formValues,
          });
          return { items: res.list || [], total: res.count || 0 };
        },
      },
    },
    rowConfig: { keyField: 'id' },
    toolbarConfig: { custom: true, export: false, refresh: true, search: true, zoom: true },
  } as VxeTableGridOptions,
});

function onCreate() {
  formDrawerApi.setData({}).open();
}

function onEdit(row: Project) {
  formDrawerApi.setData(row).open();
}

function onStatusChange(row: Project) {
  const newStatus = row.status === 1 ? 0 : 1;
  Modal.confirm({
    title: '切换状态',
    content: `确定要${newStatus === 1 ? '启用' : '暂停'}该项目吗？`,
    onOk: async () => {
      await updateProjectStatus(row.id, newStatus);
      message.success('状态更新成功');
      onRefresh();
    },
  });
}

function onDelete(row: Project) {
  Modal.confirm({
    title: '确认删除',
    content: `确定要删除项目 "${row.project_name}" 吗？`,
    onOk: async () => {
      await deleteProject(row.id);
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
    <Grid table-title="项目管理">
      <template #toolbar-tools>
        <Button type="primary" @click="onCreate">
          <Plus class="size-5" />
          新增项目
        </Button>
      </template>
      <template #progress="{ row }">
        <Progress :percent="row.progress || 0" size="small" />
      </template>
      <template #status="{ row }">
        <span
          :class="{
            'text-blue-500': row.status === 1,
            'text-green-500': row.status === 2,
            'text-gray-500': row.status === 0,
          }"
        >
          {{ row.status === 1 ? '进行中' : row.status === 2 ? '已完成' : '已暂停' }}
        </span>
      </template>
      <template #action="{ row }">
        <Button type="link" size="small" @click="onEdit(row)">编辑</Button>
        <Button type="link" size="small" @click="onStatusChange(row)">
          {{ row.status === 1 ? '暂停' : '启用' }}
        </Button>
        <Button type="link" size="small" danger @click="onDelete(row)">删除</Button>
      </template>
    </Grid>
  </Page>
</template>
