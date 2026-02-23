<script setup lang="ts">
import type { SysDict } from '#/api/system/dict';

import { computed, ref } from 'vue';

import { useVbenDrawer } from '@vben/common-ui';

import {
  Button,
  Form,
  FormItem,
  Input,
  message,
  Radio,
  RadioGroup,
  Textarea,
} from 'ant-design-vue';

import { createDict, updateDict } from '#/api/system/dict';

const [Drawer, drawerApi] = useVbenDrawer({
  onOpenChange: async (isOpen) => {
    if (isOpen) {
      const data = drawerApi.getData<Partial<SysDict>>();
      if (data?.id) {
        isEdit.value = true;
        formData.value = { ...data };
      } else {
        isEdit.value = false;
        formData.value = {
          dict_name: '',
          dict_code: '',
          description: '',
          status: 1,
          remark: '',
        };
      }
    }
  },
});

defineOptions({ name: 'DictForm' });

const isEdit = ref(false);
const loading = ref(false);

const formData = ref<Partial<SysDict>>({
  dict_name: '',
  dict_code: '',
  description: '',
  status: 1,
  remark: '',
});

const statusOptions = [
  { label: '启用', value: 1 },
  { label: '禁用', value: 0 },
];

const title = computed(() => (isEdit.value ? '编辑字典' : '新增字典'));

const handleSubmit = async () => {
  loading.value = true;
  try {
    if (isEdit.value && formData.value.id) {
      await updateDict(formData.value.id, formData.value);
      message.success('更新成功');
    } else {
      await createDict(formData.value);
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
      <FormItem label="字典名称" required>
        <Input v-model:value="formData.dict_name" placeholder="请输入字典名称" />
      </FormItem>
      <FormItem label="字典编码" required>
        <Input
          v-model:value="formData.dict_code"
          :disabled="isEdit"
          placeholder="请输入字典编码"
        />
      </FormItem>
      <FormItem label="描述">
        <Textarea
          v-model:value="formData.description"
          placeholder="请输入描述"
          :rows="3"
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
    </Form>
    <template #footer>
      <Button @click="drawerApi.close()">取消</Button>
      <Button type="primary" :loading="loading" @click="handleSubmit">
        确定
      </Button>
    </template>
  </Drawer>
</template>
