<script setup lang="ts">
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { Requirement } from '#/api/business/requirement';

import { Page, useVbenDrawer } from '@vben/common-ui';
import { Plus } from '@vben/icons';

import { Button, message, Modal, Progress } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { deleteRequirement, getRequirementList, updateRequirementStatus } from '#/api/business/requirement';

import Form from './modules/form.vue';

defineOptions({ name: 'BusinessRequirement' });

const [FormDrawer, formDrawerApi] = useVbenDrawer({
  connectedComponent: Form,
  destroyOnClose: true,
});

const columns: VxeTableGridOptions['columns'] = [
  { field: 'id', title: 'ID', width: 80 },
  { field: 'requirementName', title: '需求名称', width: 200 },
  { field: 'projectName', title: '所属项目', width: 150 },
  { field: 'priority', title: '优先级', width: 80, slots: { default: 'priority' } },
  { field: 'progress', title: '进度', width: 150, slots: { default: 'progress' } },
  { field: 'status', title: '状态', width: 100, slots: { default: 'status' } },
  { field: 'createTime', title: '创建时间', width: 180 },
  { field: 'action', title: '操作', width: 180, fixed: 'right', slots: { default: 'action' } },
];

const [Grid, gridApi] = useVbenVxeGrid({
  formOptions: {
    schema: [
      { component: 'Input', fieldName: 'requirementName', label: '需求名称' },
      { component: 'Input', fieldName: 'projectName', label: '所属项目' },
      {
        component: 'Select',
        componentProps: {
          allowClear: true,
          options: [
            { label: '待处理', value: 0 },
            { label: '进行中', value: 1 },
            { label: '已完成', value: 2 },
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
          const res = await getRequirementList({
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

function onCreate() {
  formDrawerApi.setData({}).open();
}

function onEdit(row: Requirement) {
  formDrawerApi.setData(row).open();
}

function onStatusChange(row: Requirement) {
  const newStatus = row.status === 1 ? 0 : 1;
  Modal.confirm({
    title: '切换状态',
    content: `确定要${newStatus === 1 ? '启用' : '暂停'}该需求吗？`,
    onOk: async () => {
      await updateRequirementStatus(row.id, newStatus);
      message.success('状态更新成功');
      onRefresh();
    },
  });
}

function onDelete(row: Requirement) {
  Modal.confirm({
    title: '确认删除',
    content: `确定要删除需求 "${row.requirementName}" 吗？`,
    onOk: async () => {
      await deleteRequirement(row.id);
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
    <Grid table-title="需求管理">
      <template #toolbar-tools>
        <Button type="primary" @click="onCreate">
          <Plus class="size-5" />
          新增需求
        </Button>
      </template>
      <template #priority="{ row }">
        <span
          :class="{
            'text-red-500': row.priority === 1,
            'text-orange-500': row.priority === 2,
            'text-blue-500': row.priority === 3,
          }"
        >
          {{ row.priority === 1 ? '高' : row.priority === 2 ? '中' : '低' }}
        </span>
      </template>
      <template #progress="{ row }">
        <Progress :percent="row.progress || 0" size="small" />
      </template>
      <template #status="{ row }">
        <span
          :class="{
            'text-gray-500': row.status === 0,
            'text-blue-500': row.status === 1,
            'text-green-500': row.status === 2,
          }"
        >
          {{ row.status === 0 ? '待处理' : row.status === 1 ? '进行中' : '已完成' }}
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
