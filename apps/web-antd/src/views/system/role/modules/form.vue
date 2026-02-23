<script setup lang="ts">
import type { SysRoleForm } from '#/api/system/role';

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
  Textarea,
} from 'ant-design-vue';

import { createRole, updateRole } from '#/api/system/role';

const [Drawer, drawerApi] = useVbenDrawer({
  onOpenChange: async (isOpen) => {
    if (isOpen) {
      const data = drawerApi.getData<SysRoleForm>();
      if (data?.id) {
        isEdit.value = true;
        formData.value = { ...data };
      } else {
        isEdit.value = false;
        formData.value = {
          role_name: '',
          role_code: '',
          sort: 0,
          status: 1,
          remark: '',
          menu_ids: [],
        };
      }
    }
  },
});

defineOptions({ name: 'RoleForm' });

const isEdit = ref(false);
const loading = ref(false);

const formData = ref<SysRoleForm>({
  role_name: '',
  role_code: '',
  sort: 0,
  status: 1,
  remark: '',
  menu_ids: [],
});

const statusOptions = [
  { label: '启用', value: 1 },
  { label: '禁用', value: 2 },
];

const title = computed(() => (isEdit.value ? '编辑角色' : '新增角色'));

const handleSubmit = async () => {
  loading.value = true;
  try {
    if (isEdit.value && formData.value.id) {
      await updateRole(formData.value.id, formData.value);
      message.success('更新成功');
    } else {
      await createRole(formData.value);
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
      <FormItem label="角色名称" required>
        <Input v-model:value="formData.role_name" placeholder="请输入角色名称" />
      </FormItem>
      <FormItem label="角色编码" required>
        <Input
          v-model:value="formData.role_code"
          :disabled="isEdit"
          placeholder="请输入角色编码"
        />
      </FormItem>
      <FormItem label="排序">
        <InputNumber v-model:value="formData.sort" :min="0" />
      </FormItem>
      <FormItem label="状态">
        <RadioGroup v-model:value="formData.status">
          <Radio
            v-for="item in statusOptions"
            :key="item.value"
            :value="item.value"
          >
            {{ item.label }}
          </Radio>
        </RadioGroup>
      </FormItem>
      <FormItem label="备注">
        <Textarea
          v-model:value="formData.remark"
          placeholder="请输入备注"
          :rows="3"
        />
      </FormItem>
    </Form>
    <template #footer>
      <Button @click="drawerApi.close()">取消</Button>
      <Button type="primary" :loading="loading" @click="handleSubmit">
        确定
      </Button>
    </template>
  </Drawer>
</template>
