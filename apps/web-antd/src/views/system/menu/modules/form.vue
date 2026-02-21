<script setup lang="ts">
import type { SysMenu } from '#/api/system/menu';

import { computed, ref } from 'vue';

import { useVbenDrawer } from '@vben/common-ui';

import {
  Button,
  Form,
  FormItem,
  Input,
  InputNumber,
  message,
  Radio,
  RadioGroup,
  Select,
  SelectOption,
  Switch,
  TreeSelect,
} from 'ant-design-vue';

import { createMenu, updateMenu } from '#/api/system/menu';

const [Drawer, drawerApi] = useVbenDrawer({
  onOpenChange: async (isOpen) => {
    if (isOpen) {
      const data = drawerApi.getData<Partial<SysMenu>>();
      if (data?.id) {
        isEdit.value = true;
        formData.value = { ...data };
      } else {
        isEdit.value = false;
        formData.value = {
          menuName: '',
          menuCode: '',
          menuType: 1,
          parentId: 0,
          path: '',
          component: '',
          icon: '',
          sort: 0,
          visible: 1,
          status: 1,
        };
      }
    }
  },
});

defineOptions({ name: 'MenuForm' });

const isEdit = ref(false);
const loading = ref(false);

const formData = ref<Partial<SysMenu>>({
  menuName: '',
  menuCode: '',
  menuType: 1,
  parentId: 0,
  path: '',
  component: '',
  icon: '',
  sort: 0,
  visible: 1,
  status: 1,
});

const statusOptions = [
  { label: '启用', value: 1 },
  { label: '禁用', value: 0 },
];

const typeOptions = [
  { label: '目录', value: 1 },
  { label: '菜单', value: 2 },
  { label: '按钮', value: 3 },
];

const menuTree = ref<SysMenu[]>([]);

const title = computed(() => (isEdit.value ? '编辑菜单' : '新增菜单'));

const handleSubmit = async () => {
  loading.value = true;
  try {
    if (isEdit.value && formData.value.id) {
      await updateMenu(formData.value.id, formData.value);
      message.success('更新成功');
    } else {
      await createMenu(formData.value);
      message.success('创建成功');
    }
    drawerApi.close();
    emit('success');
  } finally {
    loading.value = false;
  }
};

const emit = defineEmits<{ success: [] }>();
</script>

<template>
  <Drawer :title="title" class="w-[500px]">
    <Form :label-col="{ span: 4 }" :wrapper-col="{ span: 20 }">
      <FormItem label="上级菜单">
        <TreeSelect
          v-model:value="formData.parentId"
          :tree-data="menuTree"
          :field-names="{ label: 'menuName', value: 'id', children: 'children' }"
          placeholder="请选择上级菜单"
          allow-clear
          tree-default-expand-all
        />
      </FormItem>
      <FormItem label="菜单类型">
        <RadioGroup v-model:value="formData.menuType">
          <Radio v-for="item in typeOptions" :key="item.value" :value="item.value">
            {{ item.label }}
          </Radio>
        </RadioGroup>
      </FormItem>
      <FormItem label="菜单名称" required>
        <Input v-model:value="formData.menuName" placeholder="请输入菜单名称" />
      </FormItem>
      <FormItem label="菜单编码" required>
        <Input v-model:value="formData.menuCode" placeholder="请输入菜单编码" />
      </FormItem>
      <FormItem v-if="formData.menuType !== 3" label="路由路径">
        <Input v-model:value="formData.path" placeholder="请输入路由路径" />
      </FormItem>
      <FormItem v-if="formData.menuType === 2" label="组件路径">
        <Input v-model:value="formData.component" placeholder="请输入组件路径" />
      </FormItem>
      <FormItem v-if="formData.menuType !== 3" label="图标">
        <Input v-model:value="formData.icon" placeholder="请输入图标" />
      </FormItem>
      <FormItem label="排序">
        <InputNumber v-model:value="formData.sort" :min="0" />
      </FormItem>
      <FormItem v-if="formData.menuType !== 3" label="是否可见">
        <Switch v-model:checked="formData.visible" :checked-value="1" :un-checked-value="0" />
      </FormItem>
      <FormItem label="状态">
        <RadioGroup v-model:value="formData.status">
          <Radio v-for="item in statusOptions" :key="item.value" :value="item.value">
            {{ item.label }}
          </Radio>
        </RadioGroup>
      </FormItem>
    </Form>
    <template #footer>
      <Button @click="drawerApi.close()">取消</Button>
      <Button type="primary" :loading="loading" @click="handleSubmit">确定</Button>
    </template>
  </Drawer>
</template>
