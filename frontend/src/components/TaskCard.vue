<template>
  <div class="glass-card task-card q-pa-lg" :class="`border-${task.priority}`" @click="$emit('edit', task)">
    <!-- Top row: status badge + priority + actions -->
    <div class="row items-center q-mb-sm no-wrap">
      <span :class="`priority-badge priority-${task.priority}`">{{ task.priority }}</span>
      <q-space />
      <div class="row q-gutter-xs" @click.stop>
        <q-btn-dropdown
          flat dense round
          size="sm"
          icon="swap_horiz"
          color="grey"
          :title="`Status: ${task.status}`"
        >
          <q-list dark dense style="background: #16162A; border: 1px solid rgba(255,255,255,0.1); border-radius: 10px;">
            <q-item
              v-for="s in statuses"
              :key="s.value"
              clickable
              v-close-popup
              @click="$emit('status-change', task.id, s.value)"
              :class="{ 'active-status': task.status === s.value }"
            >
              <q-item-section avatar><q-icon :name="s.icon" size="14px" /></q-item-section>
              <q-item-section>{{ s.label }}</q-item-section>
            </q-item>
          </q-list>
        </q-btn-dropdown>
        <q-btn flat dense round size="sm" icon="edit" color="grey" @click.stop="$emit('edit', task)" title="Edit" />
        <q-btn flat dense round size="sm" icon="delete_outline" color="grey" @click.stop="$emit('delete', task)" title="Delete" />
      </div>
    </div>

    <!-- Title -->
    <div class="task-title" :class="{ 'task-done': task.status === 'done' }">{{ task.title }}</div>

    <!-- Description -->
    <div v-if="task.description" class="task-desc q-mt-xs">{{ task.description }}</div>

    <!-- Tags -->
    <div v-if="task.tags && task.tags.length" class="row q-gutter-xs q-mt-sm">
      <span v-for="tag in task.tags" :key="tag" class="tag-chip mono">{{ tag }}</span>
    </div>

    <!-- Footer: status + due date -->
    <div class="row items-center q-mt-md">
      <span :class="`status-badge status-${task.status}`">
        <q-icon :name="statusIcon" size="12px" class="q-mr-xs" />{{ statusLabel }}
      </span>
      <q-space />
      <span v-if="task.due_date" class="due-date" :class="{ overdue: isOverdue }">
        <q-icon name="event" size="13px" class="q-mr-xs" />{{ formatDate(task.due_date) }}
      </span>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({ task: { type: Object, required: true } });
defineEmits(['edit', 'delete', 'status-change']);

const statuses = [
  { value: 'todo', label: 'To Do', icon: 'radio_button_unchecked' },
  { value: 'in_progress', label: 'In Progress', icon: 'pending' },
  { value: 'done', label: 'Done', icon: 'check_circle' },
];

const statusMap = {
  todo: { label: 'To Do', icon: 'radio_button_unchecked' },
  in_progress: { label: 'In Progress', icon: 'pending' },
  done: { label: 'Done', icon: 'check_circle' },
};

const statusLabel = computed(() => statusMap[props.task.status]?.label || props.task.status);
const statusIcon = computed(() => statusMap[props.task.status]?.icon || 'help');

const isOverdue = computed(() => {
  if (!props.task.due_date || props.task.status === 'done') return false;
  return new Date(props.task.due_date) < new Date();
});

const formatDate = (dateStr) => {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};
</script>

<style scoped>
.border-low    { border-left: 3px solid #43D9AD !important; }
.border-medium { border-left: 3px solid #FFB547 !important; }
.border-high   { border-left: 3px solid #FF6584 !important; }

.task-title {
  font-size: 15px;
  font-weight: 600;
  color: #E8E8F0;
  line-height: 1.4;
  word-break: break-word;
}
.task-done { text-decoration: line-through; opacity: 0.5; }
.task-desc {
  font-size: 13px;
  color: #777;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.priority-badge {
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.8px;
  padding: 2px 8px;
  border-radius: 4px;
}
.priority-low    { color: #43D9AD; background: rgba(67,217,173,0.12); }
.priority-medium { color: #FFB547; background: rgba(255,181,71,0.12); }
.priority-high   { color: #FF6584; background: rgba(255,101,132,0.12); }

.status-badge {
  font-size: 11px;
  padding: 3px 8px;
  border-radius: 5px;
  display: flex;
  align-items: center;
  font-weight: 500;
}
.status-todo        { color: #888; background: rgba(136,136,136,0.1); }
.status-in_progress { color: #6C63FF; background: rgba(108,99,255,0.1); }
.status-done        { color: #43D9AD; background: rgba(67,217,173,0.1); }

.tag-chip {
  font-size: 11px;
  padding: 2px 8px;
  background: rgba(108,99,255,0.12);
  color: #9B8BFF;
  border-radius: 4px;
  border: 1px solid rgba(108,99,255,0.2);
}
.due-date { font-size: 12px; color: #666; display: flex; align-items: center; }
.overdue  { color: #FF6584 !important; }
.active-status { background: rgba(108,99,255,0.1); }
</style>
