<script setup lang="ts">
import type { Requirement } from '#/api/business/requirement';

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
  Select,
  SelectOption,
  Textarea,
} from 'ant-design-vue';

import { createRequirement, updateRequirement } from '#/api/business/requirement';

const [Drawer, drawerApi] = useVbenDrawer({
  onOpenChange: async (isOpen) => {
    if (isOpen) {
      const data = drawerApi.getData<Partial<Requirement>>();
      if (data?.id) {
        isEdit.value = true;
        formData.value = { ...data };
      } else {
        isEdit.value = false;
        formData.value = {
          requirementName: '',
          requirementDesc: '',
          projectId: undefined,
          priority: 2,
          progress: 0,
          status: 0,
          startDate: '',
          endDate: '',
        };
      }
    }
  },
});

defineOptions({ name: 'RequirementForm' });

const isEdit = ref(false);
const loading = ref(false);

const formData = ref<Partial<Requirement>>({
  requirementName: '',
  requirementDesc: '',
  projectId: undefined,
  priority: 2,
  progress: 0,
  status: 0,
  startDate: '',
  endDate: '',
});

const statusOptions = [
  { label: '待处理', value: 0 },
  { label: '进行中', value: 1 },
  { label: '已完成', value: 2 },
];

const priorityOptions = [
  { label: '高', value: 1 },
  { label: '中', value: 2 },
  { label: '低', value: 3 },
];

const projects = ref<{ id: number; projectName: string }[]>([]);

const title = computed(() => (isEdit.value ? '编辑需求' : '新增需求'));

const handleSubmit = async () => {
  loading.value = true;
  try {
    if (isEdit.value && formData.value.id) {
      await updateRequirement(formData.value.id, formData.value);
      message.success('更新成功');
    } else {
      await createRequirement(formData.value);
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
      <FormItem label="需求名称" required>
        <Input v-model:value="formData.requirementName" placeholder="请输入需求名称" />
      </FormItem>
      <FormItem label="所属项目">
        <Select v-model:value="formData.projectId" placeholder="请选择项目" allow-clear>
          <SelectOption v-for="item in projects" :key="item.id" :value="item.id">
            {{ item.projectName }}
          </SelectOption>
        </Select>
      </FormItem>
      <FormItem label="需求描述">
        <Textarea v-model:value="formData.requirementDesc" placeholder="请输入需求描述" :rows="3" />
      </FormItem>
      <FormItem label="优先级">
        <RadioGroup v-model:value="formData.priority">
          <Radio v-for="item in priorityOptions" :key="item.value" :value="item.value">
            {{ item.label }}
          </Radio>
        </RadioGroup>
      </FormItem>
      <FormItem label="进度">
        <InputNumber v-model:value="formData.progress" :min="0" :max="100" />
      </FormItem>
      <FormItem label="开始日期">
        <DatePicker v-model:value="formData.startDate" style="width: 100%" />
      </FormItem>
      <FormItem label="结束日期">
        <DatePicker v-model:value="formData.endDate" style="width: 100%" />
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
