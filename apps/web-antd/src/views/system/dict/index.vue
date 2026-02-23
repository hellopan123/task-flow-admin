<script setup lang="ts">
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { SysDict } from '#/api/system/dict';

import { Page } from '@vben/common-ui';
import { Plus } from '@vben/icons';

import { Button, message, Modal } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { deleteDict, getDictList } from '#/api/system/dict';

import Form from './modules/form.vue';
import { useVbenDrawer } from '@vben/common-ui';

defineOptions({ name: 'SystemDict' });

const [FormDrawer, formDrawerApi] = useVbenDrawer({
  connectedComponent: Form,
  destroyOnClose: true,
});

const columns: VxeTableGridOptions['columns'] = [
  { field: 'id', title: 'ID', width: 80 },
  { field: 'dict_name', title: '字典名称', width: 150 },
  { field: 'dict_code', title: '字典编码', width: 150 },
  { field: 'description', title: '描述', minWidth: 150 },
  {
    field: 'status',
    title: '状态',
    width: 100,
    slots: { default: 'status' },
  },
  { field: 'create_time', title: '创建时间', width: 180 },
  {
    field: 'action',
    title: '操作',
    width: 200,
    fixed: 'right',
    slots: { default: 'action' },
  },
];

const [Grid, gridApi] = useVbenVxeGrid({
  formOptions: {
    schema: [
      {
        component: 'Input',
        fieldName: 'dict_name',
        label: '字典名称',
      },
      {
        component: 'Input',
        fieldName: 'dict_code',
        label: '字典编码',
      },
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
          const res = await getDictList({
            page: page.currentPage,
            limit: page.pageSize,
            ...formValues,
          });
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

function onCreate() {
  formDrawerApi.setData({}).open();
}

function onEdit(row: SysDict) {
  formDrawerApi.setData(row).open();
}

function onDelete(row: SysDict) {
  Modal.confirm({
    title: '确认删除',
    content: `确定要删除字典 "${row.dict_name}" 吗？`,
    onOk: async () => {
      await deleteDict(row.id);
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
    <Grid table-title="字典管理">
      <template #toolbar-tools>
        <Button type="primary" @click="onCreate">
          <Plus class="size-5" />
          新增字典
        </Button>
      </template>
      <template #status="{ row }">
        <span :class="row.status === 1 ? 'text-green-500' : 'text-red-500'">
          {{ row.status === 1 ? '启用' : '禁用' }}
        </span>
      </template>
      <template #action="{ row }">
        <Button type="link" size="small" @click="onEdit(row)">编辑</Button>
        <Button type="link" size="small" danger @click="onDelete(row)">
          删除
        </Button>
      </template>
    </Grid>
  </Page>
</template>
