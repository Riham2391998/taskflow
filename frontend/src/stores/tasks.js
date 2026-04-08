import { defineStore } from 'pinia';
import { api } from 'src/boot/axios';

export const useTasksStore = defineStore('tasks', {
  state: () => ({
    tasks: [],
    stats: { todo: 0, in_progress: 0, done: 0 },
    loading: false,
    error: null,
    filters: { status: '', priority: '', search: '' },
  }),

  getters: {
    filteredTasks: (state) => state.tasks,
    totalTasks: (state) => state.tasks.length,
  },

  actions: {
    async fetchTasks() {
      this.loading = true;
      this.error = null;
      try {
        const params = {};
        if (this.filters.status) params.status = this.filters.status;
        if (this.filters.priority) params.priority = this.filters.priority;
        if (this.filters.search) params.search = this.filters.search;

        const { data } = await api.get('/tasks', { params });
        this.tasks = data.data;
        this.stats = data.stats;
      } catch (err) {
        this.error = err.response?.data?.message || 'Failed to load tasks.';
      } finally {
        this.loading = false;
      }
    },

    async createTask(payload) {
      try {
        const { data } = await api.post('/tasks', payload);
        this.tasks.unshift(data.data);
        this.stats[data.data.status]++;
        return { success: true, data: data.data };
      } catch (err) {
        const message = err.response?.data?.message || 'Failed to create task.';
        return { success: false, message };
      }
    },

    async updateTask(id, payload) {
      try {
        const oldTask = this.tasks.find(t => t.id === id);
        const { data } = await api.put(`/tasks/${id}`, payload);
        const idx = this.tasks.findIndex(t => t.id === id);
        if (idx !== -1) this.tasks[idx] = data.data;

        // Update stats
        if (oldTask && oldTask.status !== data.data.status) {
          this.stats[oldTask.status] = Math.max(0, this.stats[oldTask.status] - 1);
          this.stats[data.data.status]++;
        }
        return { success: true, data: data.data };
      } catch (err) {
        return { success: false, message: err.response?.data?.message || 'Failed to update task.' };
      }
    },

    async updateStatus(id, status) {
      try {
        const oldTask = this.tasks.find(t => t.id === id);
        await api.patch(`/tasks/${id}/status`, { status });
        const idx = this.tasks.findIndex(t => t.id === id);
        if (idx !== -1) {
          const oldStatus = this.tasks[idx].status;
          this.tasks[idx].status = status;
          this.stats[oldStatus] = Math.max(0, this.stats[oldStatus] - 1);
          this.stats[status]++;
        }
        return { success: true };
      } catch (err) {
        return { success: false, message: err.response?.data?.message || 'Failed to update status.' };
      }
    },

    async deleteTask(id) {
      try {
        const task = this.tasks.find(t => t.id === id);
        await api.delete(`/tasks/${id}`);
        this.tasks = this.tasks.filter(t => t.id !== id);
        if (task) this.stats[task.status] = Math.max(0, this.stats[task.status] - 1);
        return { success: true };
      } catch (err) {
        return { success: false, message: err.response?.data?.message || 'Failed to delete task.' };
      }
    },

    setFilter(key, value) {
      this.filters[key] = value;
    },

    clearFilters() {
      this.filters = { status: '', priority: '', search: '' };
    },
  },
});
