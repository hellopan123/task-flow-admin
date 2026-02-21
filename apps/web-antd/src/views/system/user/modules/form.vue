<script setup lang="ts">
import type { SysUserForm } from '#/api/system/user';

import { computed, ref } from 'vue';

import { useVbenDrawer } from '@vben/common-ui';

import {
  Button,
  Form,
  FormItem,
  Input,
  InputPassword,
  message,
  Radio,
  RadioGroup,
  Select,
  SelectOption,
  Textarea,
} from 'ant-design-vue';

import { createUser, updateUser } from '#/api/system/user';

const [Drawer, drawerApi] = useVbenDrawer({
  onOpenChange: async (isOpen) => {
    if (isOpen) {
      const data = drawerApi.getData<SysUserForm>();
      if (data?.id) {
        isEdit.value = true;
        formData.value = { ...data, password: '' };
      } else {
        isEdit.value = false;
        formData.value = {
          username: '',
          password: '',
          nickname: '',
          email: '',
          phone: '',
          gender: 0,
          status: 1,
          remark: '',
          role_ids: [],
        };
      }
    }
  },
});

defineOptions({ name: 'UserForm' });

const isEdit = ref(false);
const loading = ref(false);

const formData = ref<SysUserForm>({
  username: '',
  password: '',
  nickname: '',
  email: '',
  phone: '',
  gender: 0,
  status: 1,
  remark: '',
  role_ids: [],
});

const statusOptions = [
  { label: '启用', value: 1 },
  { label: '禁用', value: 0 },
];

const genderOptions = [
  { label: '未知', value: 0 },
  { label: '男', value: 1 },
  { label: '女', value: 2 },
];

const roles = ref<{ id: number; role_name: string }[]>([
  { id: 1, role_name: '超级管理员' },
  { id: 2, role_name: '管理员' },
]);

const title = computed(() => (isEdit.value ? '编辑用户' : '新增用户'));

const handleSubmit = async () => {
  loading.value = true;
  try {
    if (isEdit.value && formData.value.id) {
      await updateUser(formData.value);
      message.success('更新成功');
    } else {
      await createUser(formData.value);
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
      <FormItem label="用户名" required>
        <Input
          v-model:value="formData.username"
          :disabled="isEdit"
          placeholder="请输入用户名"
        />
      </FormItem>
      <FormItem v-if="!isEdit" label="密码" required>
        <InputPassword
          v-model:value="formData.password"
          placeholder="请输入密码"
        />
      </FormItem>
      <FormItem label="昵称" required>
        <Input v-model:value="formData.nickname" placeholder="请输入昵称" />
      </FormItem>
      <FormItem label="手机号">
        <Input v-model:value="formData.phone" placeholder="请输入手机号" />
      </FormItem>
      <FormItem label="邮箱">
        <Input v-model:value="formData.email" placeholder="请输入邮箱" />
      </FormItem>
      <FormItem label="性别">
        <RadioGroup v-model:value="formData.gender">
          <Radio
            v-for="item in genderOptions"
            :key="item.value"
            :value="item.value"
          >
            {{ item.label }}
          </Radio>
        </RadioGroup>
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
      <FormItem label="角色">
        <Select
          v-model:value="formData.role_ids"
          mode="multiple"
          placeholder="请选择角色"
        >
          <SelectOption v-for="item in roles" :key="item.id" :value="item.id">
            {{ item.role_name }}
          </SelectOption>
        </Select>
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
