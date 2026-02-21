<script setup lang="ts">
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { Task } from '#/api/business/task';

import { Page } from '@vben/common-ui';

import { Button, Card, Col, message, Modal, Progress, Row, Statistic } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { deleteTask, getTaskList, getTaskStatistics, updateTaskStatus } from '#/api/business/task';
import { ref, onMounted } from 'vue';

defineOptions({ name: 'BusinessTask' });

const statistics = ref({
  total: 0,
  pending: 0,
  inProgress: 0,
  completed: 0,
});

const columns: VxeTableGridOptions['columns'] = [
  { field: 'id', title: 'ID', width: 80 },
  { field: 'taskName', title: '任务名称', width: 200 },
  { field: 'userName', title: '负责人', width: 100 },
  { field: 'requirementName', title: '所属需求', width: 150 },
  { field: 'priority', title: '优先级', width: 80, slots: { default: 'priority' } },
  { field: 'progress', title: '进度', width: 150, slots: { default: 'progress' } },
  { field: 'status', title: '状态', width: 100, slots: { default: 'status' } },
  { field: 'createTime', title: '创建时间', width: 180 },
  { field: 'action', title: '操作', width: 150, fixed: 'right', slots: { default: 'action' } },
];

const [Grid, gridApi] = useVbenVxeGrid({
  formOptions: {
    schema: [
      { component: 'Input', fieldName: 'taskName', label: '任务名称' },
      { component: 'Input', fieldName: 'userName', label: '负责人' },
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
          const res = await getTaskList({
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

async function fetchStatistics() {
  const res = await getTaskStatistics();
  statistics.value = res;
}

function onStatusChange(row: Task) {
  const newStatus = row.status === 1 ? 0 : 1;
  Modal.confirm({
    title: '切换状态',
    content: `确定要${newStatus === 1 ? '启用' : '暂停'}该任务吗？`,
    onOk: async () => {
      await updateTaskStatus(row.id, newStatus);
      message.success('状态更新成功');
      onRefresh();
    },
  });
}

function onDelete(row: Task) {
  Modal.confirm({
    title: '确认删除',
    content: `确定要删除任务 "${row.taskName}" 吗？`,
    onOk: async () => {
      await deleteTask(row.id);
      message.success('删除成功');
      onRefresh();
    },
  });
}

function onRefresh() {
  gridApi.query();
  fetchStatistics();
}

onMounted(() => {
  fetchStatistics();
});
</script>

<template>
  <Page auto-content-height>
    <Row :gutter="16" class="mb-4">
      <Col :span="6">
        <Card>
          <Statistic title="任务总数" :value="statistics.total" />
        </Card>
      </Col>
      <Col :span="6">
        <Card>
          <Statistic title="待处理" :value="statistics.pending" :value-style="{ color: '#999' }" />
        </Card>
      </Col>
      <Col :span="6">
        <Card>
          <Statistic title="进行中" :value="statistics.inProgress" :value-style="{ color: '#1890ff' }" />
        </Card>
      </Col>
      <Col :span="6">
        <Card>
          <Statistic title="已完成" :value="statistics.completed" :value-style="{ color: '#52c41a' }" />
        </Card>
      </Col>
    </Row>

    <Grid table-title="任务管理">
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
        <Button type="link" size="small" @click="onStatusChange(row)">
          {{ row.status === 1 ? '暂停' : '启用' }}
        </Button>
        <Button type="link" size="small" danger @click="onDelete(row)">删除</Button>
      </template>
    </Grid>
  </Page>
</template>
