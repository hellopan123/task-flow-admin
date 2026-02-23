<script setup lang="ts">
import type { SysConfig } from '#/api/system/config';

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
  deleteConfig,
  getConfigByGroup,
  getConfigGroups,
  getConfigList,
  updateConfig,
} from '#/api/system/config';

import ConfigForm from './modules/ConfigForm.vue';
import { useVbenDrawer } from '@vben/common-ui';

defineOptions({ name: 'SystemConfig' });

const [ConfigFormDrawer, configFormDrawerApi] = useVbenDrawer({
  connectedComponent: ConfigForm,
  destroyOnClose: true,
});

const groups = ref<{name: string, value: string}[]>([]);
const groupsLoading = ref(false);
const selectedGroup = ref<string>('');
const searchKeyword = ref('');

const configList = ref<SysConfig[]>([]);
const configLoading = ref(false);

onMounted(() => {
  loadGroups();
});

watch(selectedGroup, () => {
  loadConfigList();
});

async function loadGroups() {
  groupsLoading.value = true;
  try {
    const res = await getConfigGroups();
    groups.value = res || [];
    if (groups.value.length > 0 && !selectedGroup.value) {
      selectedGroup.value = groups.value[0].value;
    }
  } finally {
    groupsLoading.value = false;
  }
}

async function loadConfigList() {
  if (!selectedGroup.value) {
    configList.value = [];
    return;
  }
  configLoading.value = true;
  try {
    const res = await getConfigList({
      page: 1,
      limit: 100,
      config_group: selectedGroup.value,
      config_name: searchKeyword.value,
    });
    configList.value = res.list || [];
  } finally {
    configLoading.value = false;
  }
}

function selectGroup(group: string) {
  selectedGroup.value = group;
}

function onCreateConfig() {
  configFormDrawerApi.setData({ config_group: selectedGroup.value }).open();
}

function onEditConfig(row: SysConfig) {
  configFormDrawerApi.setData(row).open();
}

function onDeleteConfig(row: SysConfig) {
  Modal.confirm({
    title: '确认删除',
    content: `确定要删除配置 "${row.config_name}" 吗？`,
    onOk: async () => {
      await deleteConfig(row.id);
      message.success('删除成功');
      loadConfigList();
    },
  });
}

function onConfigFormSuccess() {
  loadGroups();
  loadConfigList();
}

function getGroupLabel(group: string) {
  const item = groups.value.find((item) => item.value === group);
  return item?.name || group;
}
</script>

<template>
  <Page auto-content-height>
    <ConfigFormDrawer @success="onConfigFormSuccess" />
    <Row :gutter="16" class="h-full">
      <Col :span="6" class="h-full">
        <Card title="配置分组" class="h-full flex flex-col" :body-style="{ flex: 1, overflow: 'auto', padding: '12px' }">
          <List
            :loading="groupsLoading"
            :data-source="groups"
            :split="false"
            size="small"
          >
            <template #renderItem="{ item }">
              <ListItem
                :class="[
                  'cursor-pointer rounded px-3 py-2 mb-1 transition-colors',
                  selectedGroup === item.value
                    ? 'bg-primary/10 text-primary'
                    : 'hover:bg-gray-100 hover:text-gray-500',
                ]"
                @click="selectGroup(item.value)"
              >
                <div class="flex w-full items-center justify-between">
                  <span class="font-medium">{{ getGroupLabel(item.value) }}</span>
                  <span class="text-xs text-gray-400">{{ item.value }}</span>
                </div>
              </ListItem>
            </template>
          </List>
        </Card>
      </Col>
      <Col :span="18" class="h-full">
        <Card class="h-full flex flex-col" :body-style="{ flex: 1, overflow: 'auto', padding: '12px' }">
          <template #title>
            <span v-if="selectedGroup">
              {{ getGroupLabel(selectedGroup) }}
              <span class="text-gray-400 text-sm ml-2">{{ selectedGroup }}</span>
            </span>
            <span v-else>配置列表</span>
          </template>
          <template #extra>
            <Space>
              <Input
                v-model:value="searchKeyword"
                placeholder="搜索配置名称"
                allow-clear
                style="width: 200px"
                @pressEnter="loadConfigList"
              />
              <Button type="primary" @click="onCreateConfig">
                <Plus class="size-4" />
                新增配置
              </Button>
            </Space>
          </template>
          <div v-if="!selectedGroup" class="flex h-full items-center justify-center">
            <Empty description="请选择左侧配置分组" />
          </div>
          <div v-else>
            <List
              :loading="configLoading"
              :data-source="configList"
              size="small"
            >
              <template #renderItem="{ item, index }">
                <ListItem class="border-b py-3">
                  <div class="flex w-full items-center">
                    <div class="w-12 text-center text-gray-400">{{ index + 1 }}</div>
                    <div class="flex-1">
                      <div class="flex items-center gap-2">
                        <span class="font-medium">{{ item.config_name }}</span>
                        <Tag color="blue">{{ item.config_key }}</Tag>
                        <Tag>{{ item.config_type }}</Tag>
                      </div>
                      <div class="text-sm text-gray-500 mt-1 break-all">
                        {{ item.config_value?.length > 100 ? item.config_value.slice(0, 100) + '...' : item.config_value }}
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
                    <div class="w-28 text-right">
                      <Space>
                        <Button type="link" size="small" @click="onEditConfig(item)">编辑</Button>
                        <Button type="link" size="small" danger @click="onDeleteConfig(item)">删除</Button>
                      </Space>
                    </div>
                  </div>
                </ListItem>
              </template>
            </List>
            <Empty v-if="configList.length === 0 && !configLoading" description="暂无配置" />
          </div>
        </Card>
      </Col>
    </Row>
  </Page>
</template>
