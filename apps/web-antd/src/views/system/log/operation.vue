<script setup lang="ts">
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { OperationLog } from '#/api/system/log';

import { ref } from 'vue';

import { Page } from '@vben/common-ui';

import { Button, Descriptions, DescriptionsItem, message, Modal, Tag } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { clearOperationLog, getOperationLogDetail, getOperationLogList } from '#/api/system/log';

defineOptions({ name: 'OperationLog' });

const detailVisible = ref(false);
const currentLog = ref<OperationLog | null>(null);

const columns: VxeTableGridOptions['columns'] = [
  { field: 'id', title: 'ID', width: 80 },
  { field: 'module', title: '模块', width: 120 },
  { field: 'operation_type', title: '操作类型', width: 100 },
  { field: 'operation_desc', title: '操作描述', width: 200, showOverflow: true },
  { field: 'request_method', title: '请求方式', width: 80 },
  { field: 'request_url', title: '请求URL', width: 200, showOverflow: true },
  { field: 'ip', title: 'IP地址', width: 130 },
  { field: 'operator_name', title: '操作人', width: 100 },
  {
    field: 'status',
    title: '状态',
    width: 80,
    slots: { default: 'status' },
  },
  { field: 'cost_time', title: '耗时(ms)', width: 90 },
  { field: 'create_time', title: '操作时间', width: 180 },
  {
    field: 'action',
    title: '操作',
    width: 80,
    fixed: 'right',
    slots: { default: 'action' },
  },
];

const [Grid, gridApi] = useVbenVxeGrid({
  formOptions: {
    schema: [
      {
        component: 'Input',
        fieldName: 'module',
        label: '模块',
      },
      {
        component: 'Input',
        fieldName: 'operator_name',
        label: '操作人',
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
        fieldName: 'status',
        label: '状态',
      },
      {
        component: 'RangePicker',
        fieldName: 'create_time',
        label: '操作时间',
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
          if (formValues?.create_time && formValues.create_time.length === 2) {
            params.start_time = formValues.create_time[0];
            params.end_time = formValues.create_time[1];
            delete params.create_time;
          }
          const res = await getOperationLogList(params);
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

async function handleViewDetail(record: OperationLog) {
  try {
    const res = await getOperationLogDetail(record.id);
    currentLog.value = res;
  } catch {
    currentLog.value = record;
  }
  detailVisible.value = true;
}

function handleClear() {
  Modal.confirm({
    title: '确认清空',
    content: '确定要清空所有操作日志吗？此操作不可恢复！',
    onOk: async () => {
      await clearOperationLog();
      message.success('清空成功');
      gridApi.query();
    },
  });
}
</script>

<template>
  <Page auto-content-height>
    <Grid table-title="操作日志">
      <template #toolbar-tools>
        <Button danger @click="handleClear">清空日志</Button>
      </template>
      <template #status="{ row }">
        <Tag :color="row.status === 1 ? 'success' : 'error'">
          {{ row.status === 1 ? '成功' : '失败' }}
        </Tag>
      </template>
      <template #action="{ row }">
        <Button type="link" size="small" @click="handleViewDetail(row)">
          详情
        </Button>
      </template>
    </Grid>

    <Modal
      v-model:open="detailVisible"
      title="操作日志详情"
      width="800px"
      :footer="null"
    >
      <Descriptions v-if="currentLog" :column="2" bordered size="small">
        <DescriptionsItem label="模块">{{ currentLog.module }}</DescriptionsItem>
        <DescriptionsItem label="操作类型">{{ currentLog.operation_type }}</DescriptionsItem>
        <DescriptionsItem label="操作描述" :span="2">{{ currentLog.operation_desc }}</DescriptionsItem>
        <DescriptionsItem label="请求方式">{{ currentLog.request_method }}</DescriptionsItem>
        <DescriptionsItem label="状态">
          <Tag :color="currentLog.status === 1 ? 'success' : 'error'">
            {{ currentLog.status === 1 ? '成功' : '失败' }}
          </Tag>
        </DescriptionsItem>
        <DescriptionsItem label="请求URL" :span="2">{{ currentLog.request_url }}</DescriptionsItem>
        <DescriptionsItem label="IP地址">{{ currentLog.ip }}</DescriptionsItem>
        <DescriptionsItem label="操作地点">{{ currentLog.location }}</DescriptionsItem>
        <DescriptionsItem label="操作人">{{ currentLog.operator_name }}</DescriptionsItem>
        <DescriptionsItem label="耗时">{{ currentLog.cost_time }}ms</DescriptionsItem>
        <DescriptionsItem label="操作时间" :span="2">{{ currentLog.create_time }}</DescriptionsItem>
        <DescriptionsItem label="请求参数" :span="2">
          <pre class="max-h-40 overflow-auto whitespace-pre-wrap break-all text-xs">{{ currentLog.request_params }}</pre>
        </DescriptionsItem>
        <DescriptionsItem label="响应结果" :span="2">
          <pre class="max-h-40 overflow-auto whitespace-pre-wrap break-all text-xs">{{ currentLog.response_result }}</pre>
        </DescriptionsItem>
        <DescriptionsItem v-if="currentLog.error_msg" label="错误信息" :span="2">
          <pre class="max-h-40 overflow-auto whitespace-pre-wrap break-all text-xs text-red-500">{{ currentLog.error_msg }}</pre>
        </DescriptionsItem>
      </Descriptions>
    </Modal>
  </Page>
</template>
