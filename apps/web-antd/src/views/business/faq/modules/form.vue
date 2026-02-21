<script setup lang="ts">
import type { FaqForm } from '#/api/business/faq';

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

import { createFaq, updateFaq } from '#/api/business/faq';

const [Drawer, drawerApi] = useVbenDrawer({
  onOpenChange: async (isOpen) => {
    if (isOpen) {
      const data = drawerApi.getData<FaqForm>();
      if (data?.id) {
        isEdit.value = true;
        formData.value = { ...data };
      } else {
        isEdit.value = false;
        formData.value = {
          question: '',
          answer: '',
          sort: 0,
          status: 1,
        };
      }
    }
  },
});

defineOptions({ name: 'FaqForm' });

const isEdit = ref(false);
const loading = ref(false);

const formData = ref<FaqForm>({
  question: '',
  answer: '',
  sort: 0,
  status: 1,
});

const statusOptions = [
  { label: '启用', value: 1 },
  { label: '禁用', value: 0 },
];

const title = computed(() => (isEdit.value ? '编辑FAQ' : '新增FAQ'));

const handleSubmit = async () => {
  loading.value = true;
  try {
    if (isEdit.value && formData.value.id) {
      await updateFaq(formData.value.id, formData.value);
      message.success('更新成功');
    } else {
      await createFaq(formData.value);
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
      <FormItem label="问题" required>
        <Input v-model:value="formData.question" placeholder="请输入问题" />
      </FormItem>
      <FormItem label="答案" required>
        <Textarea v-model:value="formData.answer" placeholder="请输入答案" :rows="4" />
      </FormItem>
      <FormItem label="排序">
        <InputNumber v-model:value="formData.sort" :min="0" />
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
