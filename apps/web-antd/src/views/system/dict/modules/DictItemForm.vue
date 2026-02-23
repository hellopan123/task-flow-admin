<script setup lang="ts">
import type { SysDict, SysDictItem } from '#/api/system/dict';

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

import { createDictItem, updateDictItem } from '#/api/system/dict';

const [Drawer, drawerApi] = useVbenDrawer({
  onOpenChange: async (isOpen) => {
    if (isOpen) {
      const data = drawerApi.getData<Partial<SysDictItem> & { dict_id: number }>();
      if (data?.id) {
        isEdit.value = true;
        formData.value = { ...data };
      } else {
        isEdit.value = false;
        formData.value = {
          dict_id: data?.dict_id || 0,
          item_label: '',
          item_value: '',
          item_style: '',
          sort: 0,
          status: 1,
          remark: '',
        };
      }
    }
  },
});

defineOptions({ name: 'DictItemForm' });

const isEdit = ref(false);
const loading = ref(false);

const formData = ref<Partial<SysDictItem>>({
  dict_id: 0,
  item_label: '',
  item_value: '',
  item_style: '',
  sort: 0,
  status: 1,
  remark: '',
});

const statusOptions = [
  { label: '启用', value: 1 },
  { label: '禁用', value: 0 },
];

const styleOptions = [
  { label: '默认', value: '' },
  { label: '成功(绿色)', value: 'success' },
  { label: '处理中(蓝色)', value: 'processing' },
  { label: '警告(橙色)', value: 'warning' },
  { label: '错误(红色)', value: 'error' },
  { label: '主要(蓝色)', value: 'primary' },
  { label: '粉色', value: 'magenta' },
  { label: '红色', value: 'red' },
  { label: '橙色', value: 'orange' },
  { label: '绿色', value: 'green' },
  { label: '青色', value: 'cyan' },
  { label: '蓝色', value: 'blue' },
  { label: '紫色', value: 'purple' },
];

const title = computed(() => (isEdit.value ? '编辑字典项' : '新增字典项'));

const handleSubmit = async () => {
  if (!formData.value.item_label) {
    message.error('请输入字典项标签');
    return;
  }
  if (!formData.value.item_value) {
    message.error('请输入字典项值');
    return;
  }

  loading.value = true;
  try {
    if (isEdit.value && formData.value.id) {
      await updateDictItem(formData.value.id, formData.value);
      message.success('更新成功');
    } else {
      await createDictItem(formData.value);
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
      <FormItem label="字典项标签" required>
        <Input v-model:value="formData.item_label" placeholder="请输入字典项标签" />
      </FormItem>
      <FormItem label="字典项值" required>
        <Input v-model:value="formData.item_value" placeholder="请输入字典项值" />
      </FormItem>
      <FormItem label="样式">
        <Select
          v-model:value="formData.item_style"
          :options="styleOptions"
          placeholder="请选择样式"
          allow-clear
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
