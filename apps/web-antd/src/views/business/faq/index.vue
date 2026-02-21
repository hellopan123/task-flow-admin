<script setup lang="ts">
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { Faq, FaqForm } from '#/api/business/faq';

import { Page, useVbenDrawer } from '@vben/common-ui';
import { Plus } from '@vben/icons';

import { Button, message, Modal } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { deleteFaq, getFaqList } from '#/api/business/faq';

import Form from './modules/form.vue';

defineOptions({ name: 'BusinessFaq' });

const [FormDrawer, formDrawerApi] = useVbenDrawer({
  connectedComponent: Form,
  destroyOnClose: true,
});

const columns: VxeTableGridOptions['columns'] = [
  { field: 'id', title: 'ID', width: 80 },
  { field: 'question', title: '问题', minWidth: 200 },
  { field: 'answer', title: '答案', minWidth: 200 },
  { field: 'sort', title: '排序', width: 80 },
  { field: 'status', title: '状态', width: 100, slots: { default: 'status' } },
  { field: 'createTime', title: '创建时间', width: 180 },
  { field: 'action', title: '操作', width: 150, fixed: 'right', slots: { default: 'action' } },
];

const [Grid, gridApi] = useVbenVxeGrid({
  formOptions: {
    schema: [
      { component: 'Input', fieldName: 'question', label: '问题' },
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
          const res = await getFaqList({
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

function onEdit(row: Faq) {
  formDrawerApi.setData(row).open();
}

function onDelete(row: Faq) {
  Modal.confirm({
    title: '确认删除',
    content: `确定要删除该FAQ吗？`,
    onOk: async () => {
      await deleteFaq(row.id);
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
    <Grid table-title="FAQ管理">
      <template #toolbar-tools>
        <Button type="primary" @click="onCreate">
          <Plus class="size-5" />
          新增FAQ
        </Button>
      </template>
      <template #status="{ row }">
        <span :class="row.status === 1 ? 'text-green-500' : 'text-red-500'">
          {{ row.status === 1 ? '启用' : '禁用' }}
        </span>
      </template>
      <template #action="{ row }">
        <Button type="link" size="small" @click="onEdit(row)">编辑</Button>
        <Button type="link" size="small" danger @click="onDelete(row)">删除</Button>
      </template>
    </Grid>
  </Page>
</template>
