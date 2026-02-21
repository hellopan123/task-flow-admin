<script setup lang="ts">
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { Notification } from '#/api/business/notification';

import { Page } from '@vben/common-ui';

import { Button, message, Modal } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { deleteNotification, getNotificationList } from '#/api/business/notification';

defineOptions({ name: 'BusinessNotification' });

const columns: VxeTableGridOptions['columns'] = [
  { field: 'id', title: 'ID', width: 80 },
  { field: 'title', title: '通知标题', width: 200 },
  { field: 'content', title: '通知内容', minWidth: 200 },
  { field: 'type', title: '类型', width: 100, slots: { default: 'type' } },
  { field: 'status', title: '状态', width: 100, slots: { default: 'status' } },
  { field: 'createTime', title: '创建时间', width: 180 },
  { field: 'action', title: '操作', width: 100, fixed: 'right', slots: { default: 'action' } },
];

const [Grid, gridApi] = useVbenVxeGrid({
  formOptions: {
    schema: [
      { component: 'Input', fieldName: 'title', label: '标题' },
      {
        component: 'Select',
        componentProps: {
          allowClear: true,
          options: [
            { label: '系统通知', value: 1 },
            { label: '任务通知', value: 2 },
            { label: '其他', value: 3 },
          ],
        },
        fieldName: 'type',
        label: '类型',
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
          const res = await getNotificationList({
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

function onDelete(row: Notification) {
  Modal.confirm({
    title: '确认删除',
    content: `确定要删除通知 "${row.title}" 吗？`,
    onOk: async () => {
      await deleteNotification(row.id);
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
    <Grid table-title="通知管理">
      <template #type="{ row }">
        <span
          :class="{
            'text-blue-500': row.type === 1,
            'text-green-500': row.type === 2,
            'text-gray-500': row.type === 3,
          }"
        >
          {{ row.type === 1 ? '系统通知' : row.type === 2 ? '任务通知' : '其他' }}
        </span>
      </template>
      <template #status="{ row }">
        <span :class="row.status === 1 ? 'text-green-500' : 'text-gray-500'">
          {{ row.status === 1 ? '已读' : '未读' }}
        </span>
      </template>
      <template #action="{ row }">
        <Button type="link" size="small" danger @click="onDelete(row)">删除</Button>
      </template>
    </Grid>
  </Page>
</template>
