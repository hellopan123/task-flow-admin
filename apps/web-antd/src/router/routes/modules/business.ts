import type { RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  {
    meta: {
      icon: 'lucide:briefcase',
      order: 2,
      title: '业务管理',
    },
    name: 'Business',
    path: '/business',
    children: [
      {
        name: 'BusinessUser',
        path: 'user',
        component: () => import('#/views/business/user/index.vue'),
        meta: {
          icon: 'lucide:user',
          title: '应用用户',
        },
      },
      {
        name: 'BusinessGroup',
        path: 'group',
        component: () => import('#/views/business/group/index.vue'),
        meta: {
          icon: 'lucide:folder',
          title: '任务分组',
        },
      },
      {
        name: 'BusinessProject',
        path: 'project',
        component: () => import('#/views/business/project/index.vue'),
        meta: {
          icon: 'lucide:kanban',
          title: '项目管理',
        },
      },
      {
        name: 'BusinessRequirement',
        path: 'requirement',
        component: () => import('#/views/business/requirement/index.vue'),
        meta: {
          icon: 'lucide:file-text',
          title: '需求管理',
        },
      },
      {
        name: 'BusinessTask',
        path: 'task',
        component: () => import('#/views/business/task/index.vue'),
        meta: {
          icon: 'lucide:check-square',
          title: '任务管理',
        },
      },
      {
        name: 'BusinessNotification',
        path: 'notification',
        component: () => import('#/views/business/notification/index.vue'),
        meta: {
          icon: 'lucide:bell',
          title: '消息通知',
        },
      },
      {
        name: 'BusinessFeedback',
        path: 'feedback',
        component: () => import('#/views/business/feedback/index.vue'),
        meta: {
          icon: 'lucide:message-square',
          title: '用户反馈',
        },
      },
      {
        name: 'BusinessFaq',
        path: 'faq',
        component: () => import('#/views/business/faq/index.vue'),
        meta: {
          icon: 'lucide:help-circle',
          title: '常见问题',
        },
      },
    ],
  },
];

export default routes;
