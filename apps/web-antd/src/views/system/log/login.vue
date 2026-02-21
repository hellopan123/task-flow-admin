<script setup lang="ts">
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { LoginLog } from '#/api/system/log';

import { Page } from '@vben/common-ui';

import { Button, message, Modal } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { clearLoginLog, deleteLoginLog, getLoginLogList } from '#/api/system/log';

defineOptions({ name: 'SystemLogLogin' });

const columns: VxeTableGridOptions['columns'] = [
  { field: 'id', title: 'ID', width: 80 },
  { field: 'username', title: '用户名', width: 120 },
  { field: 'ip', title: 'IP地址', width: 130 },
  { field: 'location', title: '登录地点', width: 120 },
  { field: 'browser', title: '浏览器', width: 120 },
  { field: 'os', title: '操作系统', width: 120 },
  { field: 'loginType', title: '登录类型', width: 100 },
  { field: 'loginStatus', title: '状态', width: 80, slots: { default: 'status' } },
  { field: 'loginMsg', title: '登录信息', minWidth: 150 },
  { field: 'loginTime', title: '登录时间', width: 180 },
  { field: 'action', title: '操作', width: 100, fixed: 'right', slots: { default: 'action' } },
];

const [Grid, gridApi] = useVbenVxeGrid({
  formOptions: {
    schema: [
      { component: 'Input', fieldName: 'username', label: '用户名' },
      {
        component: 'Select',
        componentProps: {
          allowClear: true,
          options: [
            { label: '成功', value: 1 },
            { label: '失败', value: 0 },
          ],
        },
        fieldName: 'loginStatus',
        label: '状态',
      },
      { component: 'RangePicker', fieldName: 'createTime', label: '时间范围' },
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
          const res = await getLoginLogList({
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

function onDelete(row: LoginLog) {
  Modal.confirm({
    title: '确认删除',
    content: '确定要删除该日志吗？',
    onOk: async () => {
      await deleteLoginLog(row.id);
      message.success('删除成功');
      onRefresh();
    },
  });
}

function onClear() {
  Modal.confirm({
    title: '确认清空',
    content: '确定要清空所有登录日志吗？此操作不可恢复！',
    onOk: async () => {
      await clearLoginLog();
      message.success('清空成功');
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
    <Grid table-title="登录日志">
      <template #toolbar-tools>
        <Button danger @click="onClear">清空日志</Button>
      </template>
      <template #status="{ row }">
        <span :class="row.loginStatus === 1 ? 'text-green-500' : 'text-red-500'">
          {{ row.loginStatus === 1 ? '成功' : '失败' }}
        </span>
      </template>
      <template #action="{ row }">
        <Button type="link" size="small" danger @click="onDelete(row)">删除</Button>
      </template>
    </Grid>
  </Page>
</template>
