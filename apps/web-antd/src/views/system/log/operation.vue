<script setup lang="ts">
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { OperationLog } from '#/api/system/log';

import { Page } from '@vben/common-ui';

import { Button, Descriptions, DescriptionsItem, message, Modal } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { clearOperationLog, deleteOperationLog, getOperationLogList } from '#/api/system/log';
import { ref } from 'vue';

defineOptions({ name: 'SystemLogOperation' });

const showDetail = ref(false);
const currentLog = ref<OperationLog | null>(null);

const columns: VxeTableGridOptions['columns'] = [
  { field: 'id', title: 'ID', width: 80 },
  { field: 'module', title: '模块', width: 120 },
  { field: 'operationName', title: '操作名称', width: 150 },
  { field: 'requestMethod', title: '请求方式', width: 100, slots: { default: 'method' } },
  { field: 'operatorName', title: '操作人', width: 120 },
  { field: 'operatorIp', title: '操作IP', width: 130 },
  { field: 'status', title: '状态', width: 80, slots: { default: 'status' } },
  { field: 'createTime', title: '操作时间', width: 180 },
  { field: 'action', title: '操作', width: 120, fixed: 'right', slots: { default: 'action' } },
];

const [Grid, gridApi] = useVbenVxeGrid({
  formOptions: {
    schema: [
      { component: 'Input', fieldName: 'module', label: '模块' },
      { component: 'Input', fieldName: 'operatorName', label: '操作人' },
      {
        component: 'Select',
        componentProps: {
          allowClear: true,
          options: [
            { label: '成功', value: 1 },
            { label: '失败', value: 0 },
          ],
        },
        fieldName: 'status',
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
          const res = await getOperationLogList({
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

function onViewDetail(row: OperationLog) {
  currentLog.value = row;
  showDetail.value = true;
}

function onDelete(row: OperationLog) {
  Modal.confirm({
    title: '确认删除',
    content: '确定要删除该日志吗？',
    onOk: async () => {
      await deleteOperationLog(row.id);
      message.success('删除成功');
      onRefresh();
    },
  });
}

function onClear() {
  Modal.confirm({
    title: '确认清空',
    content: '确定要清空所有操作日志吗？此操作不可恢复！',
    onOk: async () => {
      await clearOperationLog();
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
    <Grid table-title="操作日志">
      <template #toolbar-tools>
        <Button danger @click="onClear">清空日志</Button>
      </template>
      <template #method="{ row }">
        <span
          :class="{
            'text-green-500': row.requestMethod === 'GET',
            'text-blue-500': row.requestMethod === 'POST',
            'text-orange-500': row.requestMethod === 'PUT',
            'text-red-500': row.requestMethod === 'DELETE',
          }"
        >
          {{ row.requestMethod }}
        </span>
      </template>
      <template #status="{ row }">
        <span :class="row.status === 1 ? 'text-green-500' : 'text-red-500'">
          {{ row.status === 1 ? '成功' : '失败' }}
        </span>
      </template>
      <template #action="{ row }">
        <Button type="link" size="small" @click="onViewDetail(row)">详情</Button>
        <Button type="link" size="small" danger @click="onDelete(row)">删除</Button>
      </template>
    </Grid>

    <Modal v-model:open="showDetail" title="操作日志详情" :footer="null" width="700px">
      <Descriptions :column="2" bordered size="small" v-if="currentLog">
        <DescriptionsItem label="模块">{{ currentLog.module }}</DescriptionsItem>
        <DescriptionsItem label="操作名称">{{ currentLog.operationName }}</DescriptionsItem>
        <DescriptionsItem label="请求方式">{{ currentLog.requestMethod }}</DescriptionsItem>
        <DescriptionsItem label="操作人">{{ currentLog.operatorName }}</DescriptionsItem>
        <DescriptionsItem label="操作IP">{{ currentLog.operatorIp }}</DescriptionsItem>
        <DescriptionsItem label="状态">
          <span :class="currentLog.status === 1 ? 'text-green-500' : 'text-red-500'">
            {{ currentLog.status === 1 ? '成功' : '失败' }}
          </span>
        </DescriptionsItem>
        <DescriptionsItem label="请求URL" :span="2">{{ currentLog.requestUrl }}</DescriptionsItem>
        <DescriptionsItem label="请求参数" :span="2">{{ currentLog.requestParams }}</DescriptionsItem>
        <DescriptionsItem label="响应结果" :span="2">{{ currentLog.responseResult }}</DescriptionsItem>
        <DescriptionsItem label="操作时间">{{ currentLog.createTime }}</DescriptionsItem>
      </Descriptions>
    </Modal>
  </Page>
</template>
