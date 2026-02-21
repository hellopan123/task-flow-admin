<script setup lang="ts">
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { Feedback } from '#/api/business/feedback';

import { Page } from '@vben/common-ui';

import { Button, message, Modal, Textarea } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { deleteFeedback, getFeedbackList, replyFeedback } from '#/api/business/feedback';
import { ref } from 'vue';

defineOptions({ name: 'BusinessFeedback' });

const showReply = ref(false);
const currentFeedback = ref<Feedback | null>(null);
const replyContent = ref('');

const columns: VxeTableGridOptions['columns'] = [
  { field: 'id', title: 'ID', width: 80 },
  { field: 'userName', title: '用户', width: 120 },
  { field: 'content', title: '反馈内容', minWidth: 200 },
  { field: 'type', title: '类型', width: 100, slots: { default: 'type' } },
  { field: 'status', title: '状态', width: 100, slots: { default: 'status' } },
  { field: 'createTime', title: '创建时间', width: 180 },
  { field: 'action', title: '操作', width: 150, fixed: 'right', slots: { default: 'action' } },
];

const [Grid, gridApi] = useVbenVxeGrid({
  formOptions: {
    schema: [
      { component: 'Input', fieldName: 'userName', label: '用户' },
      {
        component: 'Select',
        componentProps: {
          allowClear: true,
          options: [
            { label: '功能建议', value: 1 },
            { label: '问题反馈', value: 2 },
            { label: '其他', value: 3 },
          ],
        },
        fieldName: 'type',
        label: '类型',
      },
      {
        component: 'Select',
        componentProps: {
          allowClear: true,
          options: [
            { label: '待处理', value: 0 },
            { label: '已处理', value: 1 },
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
          const res = await getFeedbackList({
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

function onReply(row: Feedback) {
  currentFeedback.value = row;
  replyContent.value = row.reply || '';
  showReply.value = true;
}

async function handleSubmitReply() {
  if (!currentFeedback.value) return;
  await replyFeedback(currentFeedback.value.id, replyContent.value);
  message.success('回复成功');
  showReply.value = false;
  onRefresh();
}

function onDelete(row: Feedback) {
  Modal.confirm({
    title: '确认删除',
    content: '确定要删除该反馈吗？',
    onOk: async () => {
      await deleteFeedback(row.id);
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
    <Grid table-title="反馈管理">
      <template #type="{ row }">
        <span
          :class="{
            'text-blue-500': row.type === 1,
            'text-orange-500': row.type === 2,
            'text-gray-500': row.type === 3,
          }"
        >
          {{ row.type === 1 ? '功能建议' : row.type === 2 ? '问题反馈' : '其他' }}
        </span>
      </template>
      <template #status="{ row }">
        <span :class="row.status === 1 ? 'text-green-500' : 'text-orange-500'">
          {{ row.status === 1 ? '已处理' : '待处理' }}
        </span>
      </template>
      <template #action="{ row }">
        <Button type="link" size="small" @click="onReply(row)">回复</Button>
        <Button type="link" size="small" danger @click="onDelete(row)">删除</Button>
      </template>
    </Grid>

    <Modal v-model:open="showReply" title="回复反馈" @ok="handleSubmitReply">
      <p class="mb-2"><strong>反馈内容：</strong>{{ currentFeedback?.content }}</p>
      <Textarea v-model:value="replyContent" placeholder="请输入回复内容" :rows="4" />
    </Modal>
  </Page>
</template>
