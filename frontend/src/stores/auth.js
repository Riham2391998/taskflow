import { defineStore } from 'pinia';
import { api } from 'src/boot/axios';

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null,
    token: localStorage.getItem('taskflow_token') || null,
    loading: false,
    error: null,
  }),

  getters: {
    isAuthenticated: (state) => !!state.token,
    currentUser: (state) => state.user,
  },

  actions: {
    async register(payload) {
      this.loading = true;
      this.error = null;
      try {
        const { data } = await api.post('/auth/register', payload);
        this.token = data.data.token;
        this.user = data.data.user;
        localStorage.setItem('taskflow_token', this.token);
        return { success: true };
      } catch (err) {
        this.error = err.response?.data?.message || 'Registration failed.';
        return { success: false, message: this.error };
      } finally {
        this.loading = false;
      }
    },

    async login(payload) {
      this.loading = true;
      this.error = null;
      try {
        const { data } = await api.post('/auth/login', payload);
        this.token = data.data.token;
        this.user = data.data.user;
        localStorage.setItem('taskflow_token', this.token);
        return { success: true };
      } catch (err) {
        this.error = err.response?.data?.message || 'Login failed.';
        return { success: false, message: this.error };
      } finally {
        this.loading = false;
      }
    },

    async fetchMe() {
      if (!this.token) return;
      try {
        const { data } = await api.get('/auth/me');
        this.user = data.data;
      } catch {
        this.logout();
      }
    },

    logout() {
      this.user = null;
      this.token = null;
      localStorage.removeItem('taskflow_token');
    },
  },
});
