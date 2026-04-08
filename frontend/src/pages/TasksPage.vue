<template>
  <q-page class="tasks-page">
    <!-- Page Header -->
    <div class="page-header">
      <div class="row items-end q-mb-lg">
        <div>
          <div class="greeting">{{ greeting }}, <span class="gradient-text">{{ authStore.user?.name?.split(' ')[0] || 'there' }}</span> 👋</div>
          <div class="subtext">{{ today }}</div>
        </div>
        <q-space />
        <q-btn
          unelevated
          label="New Task"
          icon="add"
          @click="openCreate"
          class="new-task-btn"
          style="border-radius: 10px; height: 42px; padding: 0 20px;"
        />
      </div>

      <!-- Stats row -->
      <div class="row q-col-gutter-md q-mb-xl">
        <div v-for="stat in statCards" :key="stat.key" class="col-12 col-sm-4">
          <div class="stat-card glass-card q-pa-lg" :class="`stat-${stat.key}`">
            <div class="stat-icon">{{ stat.icon }}</div>
            <div class="stat-number">{{ tasksStore.stats[stat.key] || 0 }}</div>
            <div class="stat-label">{{ stat.label }}</div>
          </div>
        </div>
      </div>

      <!-- Filters -->
      <div class="row q-col-gutter-sm items-center q-mb-md">
        <!-- Search -->
        <div class="col-12 col-sm-5">
          <q-input
            v-model="searchQuery"
            dark outlined dense clearable
            placeholder="Search tasks..."
            color="primary"
            debounce="400"
            @update:model-value="onSearch"
            style="border-radius: 10px;"
          >
            <template #prepend><q-icon name="search" size="18px" color="grey" /></template>
          </q-input>
        </div>

        <!-- Status filter -->
        <div class="col-6 col-sm-3">
          <q-select
            v-model="statusFilter"
            dark outlined dense clearable
            placeholder="All Statuses"
            :options="statusOptions" emit-value map-options
            color="primary"
            @update:model-value="onFilterChange"
          />
        </div>

        <!-- Priority filter -->
        <div class="col-6 col-sm-3">
          <q-select
            v-model="priorityFilter"
            dark outlined dense clearable
            placeholder="All Priorities"
            :options="priorityOptions" emit-value map-options
            color="primary"
            @update:model-value="onFilterChange"
          />
        </div>

        <!-- Clear filters -->
        <div class="col-12 col-sm-1 text-right" v-if="hasFilters">
          <q-btn flat round dense icon="filter_alt_off" color="grey" @click="clearFilters" title="Clear filters" />
        </div>
      </div>
    </div>

    <!-- Content -->
    <div class="q-px-lg q-pb-xl">
      <!-- Loading state -->
      <div v-if="tasksStore.loading" class="q-py-xl text-center">
        <q-spinner-dots color="primary" size="48px" />
        <div class="q-mt-md" style="color: #666; font-size: 14px;">Loading tasks...</div>
      </div>

      <!-- Error state -->
      <div v-else-if="tasksStore.error" class="error-state glass-card q-pa-xl text-center">
        <div style="font-size: 48px; margin-bottom: 16px;">⚠️</div>
        <div style="font-size: 16px; color: #FF5252; margin-bottom: 8px;">Failed to load tasks</div>
        <div style="font-size: 13px; color: #666; margin-bottom: 20px;">{{ tasksStore.error }}</div>
        <q-btn unelevated label="Retry" color="primary" @click="loadTasks" style="border-radius: 8px;" />
      </div>

      <!-- Empty state -->
      <div v-else-if="!tasksStore.tasks.length" class="empty-state q-py-xl text-center">
        <div style="font-size: 64px; margin-bottom: 16px;">{{ hasFilters ? '🔍' : '✨' }}</div>
        <div style="font-size: 18px; font-weight: 600; color: #E8E8F0; margin-bottom: 8px;">
          {{ hasFilters ? 'No tasks match your filters' : 'No tasks yet!' }}
        </div>
        <div style="font-size: 14px; color: #666; margin-bottom: 24px;">
          {{ hasFilters ? 'Try adjusting your filters or search query.' : 'Create your first task and get organized.' }}
        </div>
        <q-btn v-if="!hasFilters" unelevated label="Create First Task" icon="add" @click="openCreate"
          class="new-task-btn" style="border-radius: 10px;" />
        <q-btn v-else flat label="Clear Filters" color="primary" @click="clearFilters" style="border-radius: 10px;" />
      </div>

      <!-- Tasks grid -->
      <transition-group v-else name="slide-up" tag="div" class="tasks-grid">
        <TaskCard
          v-for="task in tasksStore.tasks"
          :key="task.id"
          :task="task"
          @edit="openEdit"
          @delete="confirmDelete"
          @status-change="handleStatusChange"
        />
      </transition-group>
    </div>

    <!-- Task Form Dialog -->
    <TaskFormDialog
      v-model="showDialog"
      :task="editingTask"
      @submit="handleSubmit"
    />

    <!-- FAB for mobile -->
    <q-page-sticky position="bottom-right" :offset="[24, 24]" class="lt-sm">
      <q-btn fab icon="add" @click="openCreate" style="background: linear-gradient(135deg, #6C63FF, #9B8BFF); box-shadow: 0 4px 20px rgba(108,99,255,0.5);" />
    </q-page-sticky>
  </q-page>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useQuasar } from 'quasar';
import { useAuthStore } from 'src/stores/auth';
import { useTasksStore } from 'src/stores/tasks';
import TaskCard from 'src/components/TaskCard.vue';
import TaskFormDialog from 'src/components/TaskFormDialog.vue';

const $q = useQuasar();
const authStore = useAuthStore();
const tasksStore = useTasksStore();

const showDialog = ref(false);
const editingTask = ref(null);
const searchQuery = ref('');
const statusFilter = ref('');
const priorityFilter = ref('');

const statCards = [
  { key: 'todo',        label: 'To Do',       icon: '📋' },
  { key: 'in_progress', label: 'In Progress',  icon: '⚡' },
  { key: 'done',        label: 'Completed',    icon: '✅' },
];

const statusOptions = [
  { label: 'To Do',       value: 'todo' },
  { label: 'In Progress', value: 'in_progress' },
  { label: 'Done',        value: 'done' },
];

const priorityOptions = [
  { label: '🟢 Low',    value: 'low' },
  { label: '🟡 Medium', value: 'medium' },
  { label: '🔴 High',   value: 'high' },
];

const hasFilters = computed(() => !!(searchQuery.value || statusFilter.value || priorityFilter.value));

const greeting = computed(() => {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
});

const today = computed(() =>
  new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
);

const loadTasks = () => tasksStore.fetchTasks();

const onSearch = (val) => {
  tasksStore.setFilter('search', val || '');
  tasksStore.fetchTasks();
};

const onFilterChange = () => {
  tasksStore.setFilter('status', statusFilter.value || '');
  tasksStore.setFilter('priority', priorityFilter.value || '');
  tasksStore.fetchTasks();
};

const clearFilters = () => {
  searchQuery.value = '';
  statusFilter.value = '';
  priorityFilter.value = '';
  tasksStore.clearFilters();
  tasksStore.fetchTasks();
};

const openCreate = () => {
  editingTask.value = null;
  showDialog.value = true;
};

const openEdit = (task) => {
  editingTask.value = { ...task };
  showDialog.value = true;
};

const handleSubmit = async (payload) => {
  let result;
  if (editingTask.value) {
    result = await tasksStore.updateTask(editingTask.value.id, payload);
  } else {
    result = await tasksStore.createTask(payload);
  }

  if (result.success) {
    $q.notify({
      message: editingTask.value ? 'Task updated! ✏️' : 'Task created! 🎉',
      color: 'positive', icon: 'check_circle',
    });
  } else {
    $q.notify({ message: result.message, color: 'negative', icon: 'error' });
    throw new Error(result.message);
  }
};

const handleStatusChange = async (id, status) => {
  const result = await tasksStore.updateStatus(id, status);
  if (result.success) {
    const labels = { todo: 'To Do', in_progress: 'In Progress', done: 'Done' };
    $q.notify({ message: `Status → ${labels[status]}`, color: 'info', timeout: 1500 });
  }
};

const confirmDelete = (task) => {
  $q.dialog({
    dark: true,
    title: 'Delete Task',
    message: `Delete "<strong>${task.title}</strong>"? This cannot be undone.`,
    html: true,
    cancel: { flat: true, label: 'Cancel', color: 'grey' },
    ok: { label: 'Delete', color: 'negative', flat: true },
    style: 'background: #16162A; border: 1px solid rgba(255,255,255,0.1); border-radius: 16px;',
  }).onOk(async () => {
    const result = await tasksStore.deleteTask(task.id);
    if (result.success) {
      $q.notify({ message: 'Task deleted', color: 'positive', icon: 'delete' });
    } else {
      $q.notify({ message: result.message, color: 'negative', icon: 'error' });
    }
  });
};

onMounted(loadTasks);
</script>

<style scoped>
.tasks-page { background: #0A0A14; min-height: 100vh; }
.page-header { padding: 32px 24px 0; }

.greeting { font-size: 24px; font-weight: 700; color: #E8E8F0; }
.subtext   { font-size: 13px; color: #555; margin-top: 4px; }

.new-task-btn {
  background: linear-gradient(135deg, #6C63FF, #9B8BFF) !important;
  color: white !important;
  font-weight: 600;
  box-shadow: 0 4px 16px rgba(108,99,255,0.4);
}

/* Stat cards */
.stat-card { position: relative; overflow: hidden; transition: transform 0.2s; cursor: default; }
.stat-card:hover { transform: translateY(-3px); }

.stat-todo        { border-top: 3px solid rgba(136,136,136,0.4); }
.stat-in_progress { border-top: 3px solid rgba(108,99,255,0.6); }
.stat-done        { border-top: 3px solid rgba(67,217,173,0.6); }

.stat-icon   { font-size: 28px; margin-bottom: 12px; }
.stat-number { font-size: 36px; font-weight: 700; color: #E8E8F0; line-height: 1; margin-bottom: 6px; }
.stat-label  { font-size: 13px; color: #666; font-weight: 500; text-transform: uppercase; letter-spacing: 0.5px; }

/* Tasks grid */
.tasks-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 16px;
}

.empty-state, .error-state {
  max-width: 400px;
  margin: 60px auto;
}

/* Transition */
.slide-up-enter-active { transition: all 0.3s ease; }
.slide-up-enter-from  { opacity: 0; transform: translateY(16px); }
.slide-up-leave-active { transition: all 0.2s ease; }
.slide-up-leave-to    { opacity: 0; transform: scale(0.95); }
</style>
