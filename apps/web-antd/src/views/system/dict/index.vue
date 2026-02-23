<script setup lang="ts">
import type { SysDict, SysDictItem } from '#/api/system/dict';

import { onMounted, ref, watch } from 'vue';

import { Page } from '@vben/common-ui';
import { Plus } from '@vben/icons';

import {
  Button,
  Card,
  Col,
  Empty,
  Input,
  List,
  ListItem,
  message,
  Modal,
  Row,
  Space,
  Tag,
} from 'ant-design-vue';

import {
  deleteDict,
  deleteDictItem,
  getDictList,
  getDictItemList,
} from '#/api/system/dict';

import DictForm from './modules/form.vue';
import DictItemForm from './modules/DictItemForm.vue';
import { useVbenDrawer } from '@vben/common-ui';

defineOptions({ name: 'SystemDict' });

const [DictFormDrawer, dictFormDrawerApi] = useVbenDrawer({
  connectedComponent: DictForm,
  destroyOnClose: true,
});

const [DictItemFormDrawer, dictItemFormDrawerApi] = useVbenDrawer({
  connectedComponent: DictItemForm,
  destroyOnClose: true,
});

const dictList = ref<SysDict[]>([]);
const dictLoading = ref(false);
const searchKeyword = ref('');
const selectedDict = ref<SysDict | null>(null);

const itemList = ref<SysDictItem[]>([]);
const itemLoading = ref(false);

onMounted(() => {
  loadDictList();
});

watch(searchKeyword, () => {
  loadDictList();
});

async function loadDictList() {
  dictLoading.value = true;
  try {
    const res = await getDictList({
      page: 1,
      limit: 100,
      dict_name: searchKeyword.value,
    });
    dictList.value = res.list || [];
    if (dictList.value.length > 0 && !selectedDict.value) {
      selectDict(dictList.value[0]);
    }
  } finally {
    dictLoading.value = false;
  }
}

async function selectDict(dict: SysDict) {
  selectedDict.value = dict;
  await loadItemList();
}

async function loadItemList() {
  if (!selectedDict.value) {
    itemList.value = [];
    return;
  }
  itemLoading.value = true;
  try {
    const res = await getDictItemList(selectedDict.value.id);
    itemList.value = res || [];
  } finally {
    itemLoading.value = false;
  }
}

function onCreateDict() {
  dictFormDrawerApi.setData({}).open();
}

function onEditDict(row: SysDict) {
  dictFormDrawerApi.setData(row).open();
}

function onDeleteDict(row: SysDict) {
  Modal.confirm({
    title: '确认删除',
    content: `确定要删除字典 "${row.dict_name}" 吗？删除后字典项也会被删除。`,
    onOk: async () => {
      await deleteDict(row.id);
      message.success('删除成功');
      if (selectedDict.value?.id === row.id) {
        selectedDict.value = null;
        itemList.value = [];
      }
      loadDictList();
    },
  });
}

function onCreateItem() {
  if (!selectedDict.value) {
    message.warning('请先选择字典');
    return;
  }
  dictItemFormDrawerApi.setData({ dict_id: selectedDict.value.id }).open();
}

function onEditItem(row: SysDictItem) {
  dictItemFormDrawerApi.setData({ ...row, dict_id: selectedDict.value?.id }).open();
}

function onDeleteItem(row: SysDictItem) {
  Modal.confirm({
    title: '确认删除',
    content: `确定要删除字典项 "${row.item_label}" 吗？`,
    onOk: async () => {
      await deleteDictItem(row.id);
      message.success('删除成功');
      loadItemList();
    },
  });
}

function onDictFormSuccess() {
  loadDictList();
}

function onItemFormSuccess() {
  loadItemList();
}
</script>

<template>
  <Page auto-content-height>
    <DictFormDrawer @success="onDictFormSuccess" />
    <DictItemFormDrawer @success="onItemFormSuccess" />
    <Row :gutter="16" class="h-full">
      <Col :span="6" class="h-full">
        <Card title="字典类型" class="h-full flex flex-col" :body-style="{ flex: 1, overflow: 'auto', padding: '12px' }">
          <template #extra>
            <Button type="primary" size="small" @click="onCreateDict">
              <Plus class="size-4" />
              新增
            </Button>
          </template>
          <div class="mb-3">
            <Input
              v-model:value="searchKeyword"
              placeholder="搜索字典名称"
              allow-clear
            />
          </div>
          <List
            :loading="dictLoading"
            :data-source="dictList"
            :split="false"
            size="small"
          >
            <template #renderItem="{ item }">
              <ListItem
                :class="[
                  'cursor-pointer rounded px-3 py-2 mb-1 transition-colors',
                  selectedDict?.id === item.id
                    ? 'bg-primary/10 text-primary'
                    : 'hover:bg-gray-100',
                ]"
                @click="selectDict(item)"
              >
                <div class="flex w-full items-center justify-between">
                  <div class="flex-1 truncate">
                    <div class="font-medium">{{ item.dict_name }}</div>
                    <div class="text-xs text-gray-400">{{ item.dict_code }}</div>
                  </div>
                  <Space>
                    <Tag :color="item.status === 1 ? 'success' : 'default'">
                      {{ item.status === 1 ? '启用' : '禁用' }}
                    </Tag>
                  </Space>
                </div>
              </ListItem>
            </template>
          </List>
          <div v-if="selectedDict" class="mt-2 flex justify-end gap-2 border-t pt-2">
            <Button size="small" @click="onEditDict(selectedDict)">编辑</Button>
            <Button size="small" danger @click="onDeleteDict(selectedDict)">删除</Button>
          </div>
        </Card>
      </Col>
      <Col :span="18" class="h-full">
        <Card class="h-full flex flex-col" :body-style="{ flex: 1, overflow: 'auto', padding: '12px' }">
          <template #title>
            <span v-if="selectedDict">
              {{ selectedDict.dict_name }} - 字典项
              <span class="text-gray-400 text-sm ml-2">{{ selectedDict.dict_code }}</span>
            </span>
            <span v-else>字典项</span>
          </template>
          <template #extra>
            <Button
              type="primary"
              size="small"
              :disabled="!selectedDict"
              @click="onCreateItem"
            >
              <Plus class="size-4" />
              新增字典项
            </Button>
          </template>
          <div v-if="!selectedDict" class="flex h-full items-center justify-center">
            <Empty description="请选择左侧字典类型" />
          </div>
          <div v-else>
            <List
              :loading="itemLoading"
              :data-source="itemList"
              size="small"
            >
              <template #renderItem="{ item, index }">
                <ListItem class="border-b py-3">
                  <div class="flex w-full items-center">
                    <div class="w-12 text-center text-gray-400">{{ index + 1 }}</div>
                    <div class="flex-1">
                      <div class="flex items-center gap-2">
                        <span class="font-medium">{{ item.item_label }}</span>
                        <Tag v-if="item.item_style" :color="item.item_style">
                          {{ item.item_value }}
                        </Tag>
                        <span v-else class="text-gray-500">{{ item.item_value }}</span>
                      </div>
                      <div v-if="item.remark" class="text-xs text-gray-400 mt-1">
                        {{ item.remark }}
                      </div>
                    </div>
                    <div class="w-20 text-center">
                      <Tag :color="item.status === 1 ? 'success' : 'default'">
                        {{ item.status === 1 ? '启用' : '禁用' }}
                      </Tag>
                    </div>
                    <div class="w-24 text-center text-gray-400">
                      排序: {{ item.sort }}
                    </div>
                    <div class="w-28 text-right">
                      <Space>
                        <Button type="link" size="small" @click="onEditItem(item)">编辑</Button>
                        <Button type="link" size="small" danger @click="onDeleteItem(item)">删除</Button>
                      </Space>
                    </div>
                  </div>
                </ListItem>
              </template>
            </List>
            <Empty v-if="itemList.length === 0 && !itemLoading" description="暂无字典项" />
          </div>
        </Card>
      </Col>
    </Row>
  </Page>
</template>
