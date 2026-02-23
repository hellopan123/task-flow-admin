<script setup lang="ts">
import type { SysConfig } from '#/api/system/config';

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
  Textarea,
} from 'ant-design-vue';

import { createConfig, updateConfig } from '#/api/system/config';

const [Drawer, drawerApi] = useVbenDrawer({
  onOpenChange: async (isOpen) => {
    if (isOpen) {
      const data = drawerApi.getData<Partial<SysConfig>>();
      if (data?.id) {
        isEdit.value = true;
        formData.value = { ...data };
      } else {
        isEdit.value = false;
        formData.value = {
          config_group: data?.config_group || 'basic',
          config_key: '',
          config_value: '',
          config_name: '',
          config_type: 'string',
          sort: 0,
          status: 1,
          remark: '',
        };
      }
    }
  },
});

defineOptions({ name: 'ConfigForm' });

const isEdit = ref(false);
const loading = ref(false);

const formData = ref<Partial<SysConfig>>({
  config_group: 'basic',
  config_key: '',
  config_value: '',
  config_name: '',
  config_type: 'string',
  sort: 0,
  status: 1,
  remark: '',
});

const groupOptions = [
  { label: '基础配置', value: 'basic' },
  { label: '短信配置', value: 'sms' },
  { label: '任务配置', value: 'task' },
  { label: '上传配置', value: 'upload' },
  { label: '微信配置', value: 'wechat' },
  { label: '需求配置', value: 'requirement' },
  { label: '导入配置', value: 'import' },
];

const typeOptions = [
  { label: '字符串', value: 'string' },
  { label: '数字', value: 'number' },
  { label: '布尔值', value: 'boolean' },
  { label: 'JSON', value: 'json' },
  { label: '数组', value: 'array' },
];

const statusOptions = [
  { label: '启用', value: 1 },
  { label: '禁用', value: 0 },
];

const title = computed(() => (isEdit.value ? '编辑配置' : '新增配置'));

const handleSubmit = async () => {
  if (!formData.value.config_group) {
    message.error('请选择配置分组');
    return;
  }
  if (!formData.value.config_key) {
    message.error('请输入配置键');
    return;
  }
  if (!formData.value.config_name) {
    message.error('请输入配置名称');
    return;
  }

  loading.value = true;
  try {
    if (isEdit.value && formData.value.id) {
      await updateConfig(formData.value.id, formData.value);
      message.success('更新成功');
    } else {
      await createConfig(formData.value);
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
    <Form :label-col="{ span: 5 }" :wrapper-col="{ span: 19 }">
      <FormItem label="配置分组" required>
        <Select
          v-model:value="formData.config_group"
          :options="groupOptions"
          :disabled="isEdit"
          placeholder="请选择配置分组"
        />
      </FormItem>
      <FormItem label="配置键" required>
        <Input
          v-model:value="formData.config_key"
          :disabled="isEdit"
          placeholder="请输入配置键（英文）"
        />
      </FormItem>
      <FormItem label="配置名称" required>
        <Input v-model:value="formData.config_name" placeholder="请输入配置名称" />
      </FormItem>
      <FormItem label="配置类型">
        <Select
          v-model:value="formData.config_type"
          :options="typeOptions"
          placeholder="请选择配置类型"
        />
      </FormItem>
      <FormItem label="配置值">
        <Textarea
          v-model:value="formData.config_value"
          placeholder="请输入配置值"
          :rows="4"
        />
      </FormItem>
      <FormItem label="排序">
        <InputNumber
          v-model:value="formData.sort"
          :min="0"
          :max="9999"
          class="w-full"
          placeholder="请输入排序"
        />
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
          :rows="2"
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
