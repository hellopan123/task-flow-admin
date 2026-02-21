import type { RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  {
    meta: {
      icon: 'lucide:settings',
      order: 1,
      title: '系统管理',
    },
    name: 'System',
    path: '/system',
    children: [
      {
        name: 'SystemUser',
        path: 'user',
        component: () => import('#/views/system/user/index.vue'),
        meta: {
          icon: 'lucide:user',
          title: '用户管理',
        },
      },
      {
        name: 'SystemRole',
        path: 'role',
        component: () => import('#/views/system/role/index.vue'),
        meta: {
          icon: 'lucide:users',
          title: '角色管理',
        },
      },
      {
        name: 'SystemMenu',
        path: 'menu',
        component: () => import('#/views/system/menu/index.vue'),
        meta: {
          icon: 'lucide:menu',
          title: '菜单管理',
        },
      },
      {
        name: 'SystemDept',
        path: 'dept',
        component: () => import('#/views/system/dept/index.vue'),
        meta: {
          icon: 'lucide:building',
          title: '部门管理',
        },
      },
      {
        name: 'SystemDict',
        path: 'dict',
        component: () => import('#/views/system/dict/index.vue'),
        meta: {
          icon: 'lucide:book',
          title: '字典管理',
        },
      },
      {
        name: 'SystemConfig',
        path: 'config',
        component: () => import('#/views/system/config/index.vue'),
        meta: {
          icon: 'lucide:wrench',
          title: '配置管理',
        },
      },
      {
        name: 'SystemLog',
        path: 'log',
        meta: {
          icon: 'lucide:file-text',
          title: '日志管理',
        },
        children: [
          {
            name: 'SystemLogOperation',
            path: 'operation',
            component: () => import('#/views/system/log/operation.vue'),
            meta: {
              icon: 'lucide:edit',
              title: '操作日志',
            },
          },
          {
            name: 'SystemLogLogin',
            path: 'login',
            component: () => import('#/views/system/log/login.vue'),
            meta: {
              icon: 'lucide:log-in',
              title: '登录日志',
            },
          },
        ],
      },
    ],
  },
];

export default routes;
