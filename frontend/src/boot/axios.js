import { boot } from 'quasar/wrappers';
import axios from 'axios';
import { useAuthStore } from 'src/stores/auth';

const api = axios.create({
  baseURL: '/api',
  timeout: 15000,
});

export default boot(({ app, router }) => {
  // Request interceptor — attach JWT token
  api.interceptors.request.use((config) => {
    const token = localStorage.getItem('taskflow_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  });

  // Response interceptor — handle 401
  api.interceptors.response.use(
    (res) => res,
    (err) => {
      if (err.response?.status === 401) {
        const authStore = useAuthStore();
        authStore.logout();
        router.push('/login');
      }
      return Promise.reject(err);
    }
  );

  app.config.globalProperties.$api = api;
});

export { api };
