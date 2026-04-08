import { createRouter, createWebHashHistory } from 'vue-router';
import { useAuthStore } from 'src/stores/auth';

const routes = [
  {
    path: '/',
    component: () => import('src/layouts/MainLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      { path: '', redirect: '/tasks' },
      { path: 'tasks', component: () => import('src/pages/TasksPage.vue'), name: 'tasks' },
    ],
  },
  {
    path: '/login',
    component: () => import('src/pages/LoginPage.vue'),
    name: 'login',
    meta: { guest: true },
  },
  {
    path: '/register',
    component: () => import('src/pages/RegisterPage.vue'),
    name: 'register',
    meta: { guest: true },
  },
  {
    path: '/:catchAll(.*)*',
    redirect: '/',
  },
];

const router = createRouter({
  history: createWebHashHistory(),
  routes,
});

router.beforeEach(async (to) => {
  const authStore = useAuthStore();

  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    return { name: 'login' };
  }
  if (to.meta.guest && authStore.isAuthenticated) {
    return { name: 'tasks' };
  }
});

export default router;
