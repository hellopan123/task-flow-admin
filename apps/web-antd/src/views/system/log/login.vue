<script setup lang="ts">
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { LoginLog } from '#/api/system/log';

import { Page } from '@vben/common-ui';

import { Button, message, Modal, Tag } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { clearLoginLog, getLoginLogList } from '#/api/system/log';

defineOptions({ name: 'LoginLog' });

const columns: VxeTableGridOptions['columns'] = [
  { field: 'id', title: 'ID', width: 80 },
  { field: 'username', title: '用户名', width: 120 },
  { field: 'ip', title: 'IP地址', width: 140 },
  { field: 'location', title: '登录地点', width: 150 },
  { field: 'browser', title: '浏览器', width: 120 },
  { field: 'os', title: '操作系统', width: 120 },
  { field: 'login_type', title: '登录类型', width: 100 },
  {
    field: 'login_status',
    title: '状态',
    width: 80,
    slots: { default: 'login_status' },
  },
  { field: 'login_msg', title: '消息', width: 200, showOverflow: true },
  { field: 'login_time', title: '登录时间', width: 180 },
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
        component: 'Select',
        componentProps: {
          allowClear: true,
          options: [
            { label: '成功', value: 1 },
            { label: '失败', value: 2 },
          ],
        },
        fieldName: 'login_status',
        label: '状态',
      },
      {
        component: 'RangePicker',
        fieldName: 'login_time',
        label: '登录时间',
      },
    ],
    submitOnChange: true,
  },
  gridOptions: {
    columns,
    height: 'auto',
    proxyConfig: {
      ajax: {
        query: async ({ page }, formValues) => {
          const params: Record<string, any> = {
            page: page.currentPage,
            limit: page.pageSize,
            ...formValues,
          };
          if (formValues?.login_time && formValues.login_time.length === 2) {
            params.start_time = formValues.login_time[0];
            params.end_time = formValues.login_time[1];
            delete params.login_time;
          }
          const res = await getLoginLogList(params);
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

function handleClear() {
  Modal.confirm({
    title: '确认清空',
    content: '确定要清空所有登录日志吗？此操作不可恢复！',
    onOk: async () => {
      await clearLoginLog();
      message.success('清空成功');
      gridApi.query();
    },
  });
}
</script>

<template>
  <Page auto-content-height>
    <Grid table-title="登录日志">
      <template #toolbar-tools>
        <Button danger @click="handleClear">清空日志</Button>
      </template>
      <template #login_status="{ row }">
        <Tag :color="row.login_status === 1 ? 'success' : 'error'">
          {{ row.login_status === 1 ? '成功' : '失败' }}
        </Tag>
      </template>
    </Grid>
  </Page>
</template>
