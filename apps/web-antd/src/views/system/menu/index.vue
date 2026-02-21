<script setup lang="ts">
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { SysMenu } from '#/api/system/menu';

import { Page, useVbenDrawer } from '@vben/common-ui';
import { Plus } from '@vben/icons';

import { Button, message, Modal } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { deleteMenu, getMenuList } from '#/api/system/menu';

import Form from './modules/form.vue';

defineOptions({ name: 'SystemMenu' });

const [FormDrawer, formDrawerApi] = useVbenDrawer({
  connectedComponent: Form,
  destroyOnClose: true,
});

const columns: VxeTableGridOptions['columns'] = [
  { field: 'id', title: 'ID', width: 80 },
  { field: 'menuName', title: '菜单名称', width: 150 },
  { field: 'menuCode', title: '菜单编码', width: 150 },
  { field: 'menuType', title: '类型', width: 80, slots: { default: 'type' } },
  { field: 'path', title: '路径', width: 150 },
  { field: 'component', title: '组件', width: 150 },
  { field: 'sort', title: '排序', width: 80 },
  { field: 'status', title: '状态', width: 80, slots: { default: 'status' } },
  { field: 'action', title: '操作', width: 150, fixed: 'right', slots: { default: 'action' } },
];

const [Grid, gridApi] = useVbenVxeGrid({
  formOptions: {
    schema: [
      { component: 'Input', fieldName: 'menuName', label: '菜单名称' },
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
          const res = await getMenuList({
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

function onEdit(row: SysMenu) {
  formDrawerApi.setData(row).open();
}

function onDelete(row: SysMenu) {
  Modal.confirm({
    title: '确认删除',
    content: `确定要删除菜单 "${row.menuName}" 吗？`,
    onOk: async () => {
      await deleteMenu(row.id);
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
    <Grid table-title="菜单管理">
      <template #toolbar-tools>
        <Button type="primary" @click="onCreate">
          <Plus class="size-5" />
          新增菜单
        </Button>
      </template>
      <template #type="{ row }">
        <span
          :class="{
            'text-blue-500': row.menuType === 1,
            'text-green-500': row.menuType === 2,
            'text-orange-500': row.menuType === 3,
          }"
        >
          {{ row.menuType === 1 ? '目录' : row.menuType === 2 ? '菜单' : '按钮' }}
        </span>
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
