<script setup lang="ts">
import type { Project } from '#/api/business/project';

import { computed, ref } from 'vue';

import { useVbenDrawer } from '@vben/common-ui';

import {
  Button,
  DatePicker,
  Form,
  FormItem,
  Input,
  InputNumber,
  message,
  Radio,
  RadioGroup,
  Textarea,
} from 'ant-design-vue';

import { createProject, updateProject } from '#/api/business/project';

const [Drawer, drawerApi] = useVbenDrawer({
  onOpenChange: async (isOpen) => {
    if (isOpen) {
      const data = drawerApi.getData<Partial<Project>>();
      if (data?.id) {
        isEdit.value = true;
        formData.value = { ...data };
      } else {
        isEdit.value = false;
        formData.value = {
          project_name: '', 
          project_code: '',
          description: '',
          start_date: '',
          end_date: '',
          progress: 0,
          status: 1,
        };
      }
    }
  },
});

defineOptions({ name: 'ProjectForm' });

const isEdit = ref(false);
const loading = ref(false);

const formData = ref<Partial<Project>>({
  project_name: '',
  project_code: '',
  description: '',
  start_date: '',
  end_date: '',
  progress: 0,
  status: 1,
});

const statusOptions = [
  { label: '已暂停', value: 0 },
  { label: '进行中', value: 1 },
  { label: '已完成', value: 2 },
];

const title = computed(() => (isEdit.value ? '编辑项目' : '新增项目'));

const handleSubmit = async () => {
  loading.value = true;
  try {
    if (isEdit.value && formData.value.id) {
      await updateProject(formData.value.id, formData.value);
      message.success('更新成功');
    } else {
      await createProject(formData.value);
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
      <FormItem label="项目名称" required>
        <Input v-model:value="formData.project_name" placeholder="请输入项目名称" />
      </FormItem>
      <FormItem label="项目代码" required>
        <Input v-model:value="formData.project_code" placeholder="请输入项目代码" />
      </FormItem>
      <FormItem label="项目描述">
        <Textarea v-model:value="formData.description" placeholder="请输入项目描述" :rows="3" />
      </FormItem>
      <FormItem label="开始日期">
        <DatePicker v-model:value="formData.start_date" style="width: 100%" />
      </FormItem>
      <FormItem label="结束日期">
        <DatePicker v-model:value="formData.end_date" style="width: 100%" />
      </FormItem>
      <FormItem label="进度">
        <InputNumber v-model:value="formData.progress" :min="0" :max="100" />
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
