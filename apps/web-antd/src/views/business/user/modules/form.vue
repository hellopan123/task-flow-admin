<script setup lang="ts">
import type { TkUserFormData } from '#/api/business/user';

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
} from 'ant-design-vue';

import { createTkUser, updateTkUser } from '#/api/business/user';

defineOptions({ name: 'TkUserForm' });

const emit = defineEmits<{ success: [] }>();
const isEdit = ref(false);
const [Drawer, drawerApi] = useVbenDrawer({
  onOpenChange: async (isOpen) => {
    if (isOpen) {
      const data = drawerApi.getData<TkUserFormData>();
      if (data?.id) {
        isEdit.value = true;
        formData.value = { ...data, password: '' };
      } else {
        isEdit.value = false;
        formData.value = {
          phone: '',
          password: '',
          nickname: '',
          email: '',
          gender: 0,
          position: '',
        };
      }
    }
  },
});

const loading = ref(false);

const formData = ref<TkUserFormData>({
  phone: '',
  password: '',
  nickname: '',
  email: '',
  gender: 0,
  position: '',
});

const genderOptions = [
  { label: '未知', value: 0 },
  { label: '男', value: 1 },
  { label: '女', value: 2 },
];

const title = computed(() => (isEdit.value ? '编辑用户' : '新增用户'));

const handleSubmit = async () => {
  if (!formData.value.phone) {
    message.error('请输入手机号');
    return;
  }
  if (!isEdit.value && !formData.value.password) {
    message.error('请输入密码');
    return;
  }

  loading.value = true;
  try {
    if (isEdit.value) {
      await updateTkUser(formData.value);
      message.success('更新成功');
    } else {
      await createTkUser(formData.value);
      message.success('创建成功');
    }
    drawerApi.close();
    emit('success');
  } finally {
    loading.value = false;
  }
};
</script>

<template>
  <Drawer :title="title" class="w-[500px]">
    <Form :label-col="{ span: 5 }" :wrapper-col="{ span: 19 }">
      <FormItem label="手机号" required>
        <Input
          v-model:value="formData.phone"
          placeholder="请输入手机号"
          :maxlength="11"
        />
      </FormItem>
      <FormItem label="密码" required v-if="!isEdit">
        <InputPassword
          v-model:value="formData.password"
          placeholder="请输入密码（6-20位）"
          :maxlength="20"
        />
      </FormItem>
      <FormItem label="昵称">
        <Input v-model:value="formData.nickname" placeholder="请输入昵称" />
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
      <FormItem label="职位">
        <Input v-model:value="formData.position" placeholder="请输入职位" />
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
