<template>
  <q-dialog v-model="show" persistent @hide="resetForm">
    <q-card dark style="width: 540px; max-width: 95vw; background: #16162A; border: 1px solid rgba(255,255,255,0.1); border-radius: 20px;">
      <!-- Dialog header -->
      <div class="q-pa-lg" style="border-bottom: 1px solid rgba(255,255,255,0.06);">
        <div class="row items-center">
          <div>
            <div style="font-size: 18px; font-weight: 700; color: #E8E8F0;">
              {{ isEdit ? 'Edit Task' : 'New Task' }}
            </div>
            <div style="font-size: 13px; color: #666; margin-top: 2px;">
              {{ isEdit ? 'Update task details' : 'Add a new task to your board' }}
            </div>
          </div>
          <q-space />
          <q-btn flat round dense icon="close" color="grey" v-close-popup />
        </div>
      </div>

      <q-form @submit.prevent="handleSubmit" class="q-pa-lg">
        <!-- Title -->
        <div class="q-mb-md">
          <label class="field-label">Task Title *</label>
          <q-input
            v-model="form.title"
            dark outlined dense
            placeholder="What needs to be done?"
            :rules="[val => !!val || 'Title is required']"
            autofocus color="primary"
            class="custom-input"
          />
        </div>

        <!-- Description -->
        <div class="q-mb-md">
          <label class="field-label">Description</label>
          <q-input
            v-model="form.description"
            dark outlined dense type="textarea"
            rows="3" placeholder="Add more context..."
            color="primary" class="custom-input"
          />
        </div>

        <!-- Status + Priority -->
        <div class="row q-col-gutter-md q-mb-md">
          <div class="col-6">
            <label class="field-label">Status</label>
            <q-select
              v-model="form.status" dark outlined dense
              :options="statusOptions" emit-value map-options
              color="primary" class="custom-input"
            >
              <template #selected-item="scope">
                <span :class="`status-${scope.opt.value}`" style="padding: 2px 8px; border-radius: 5px; font-size: 13px; font-weight: 500;">
                  {{ scope.opt.label }}
                </span>
              </template>
            </q-select>
          </div>
          <div class="col-6">
            <label class="field-label">Priority</label>
            <q-select
              v-model="form.priority" dark outlined dense
              :options="priorityOptions" emit-value map-options
              color="primary" class="custom-input"
            >
              <template #selected-item="scope">
                <span :class="`priority-${scope.opt.value}`" style="padding: 2px 8px; border-radius: 5px; font-size: 13px; font-weight: 500;">
                  {{ scope.opt.label }}
                </span>
              </template>
            </q-select>
          </div>
        </div>

        <!-- Due Date -->
        <div class="q-mb-md">
          <label class="field-label">Due Date</label>
          <q-input
            v-model="form.due_date"
            dark outlined dense type="date"
            color="primary" class="custom-input"
            style="color-scheme: dark;"
          />
        </div>

        <!-- Tags -->
        <div class="q-mb-xl">
          <label class="field-label">Tags</label>
          <q-select
            v-model="form.tags" dark outlined dense
            use-input use-chips multiple
            hide-dropdown-icon
            input-debounce="0"
            placeholder="Type and press Enter"
            color="primary" class="custom-input"
            @new-value="addTag"
            :options="[]"
          >
            <template #no-option>
              <q-item><q-item-section class="text-grey">Type a tag and press Enter</q-item-section></q-item>
            </template>
          </q-select>
        </div>

        <!-- Error -->
        <transition name="fade">
          <div v-if="errorMsg" class="error-banner q-mb-md">
            <q-icon name="error_outline" size="16px" class="q-mr-xs" />{{ errorMsg }}
          </div>
        </transition>

        <!-- Actions -->
        <div class="row q-gutter-sm justify-end">
          <q-btn flat label="Cancel" color="grey" v-close-popup style="border-radius: 8px;" />
          <q-btn
            type="submit"
            :label="isEdit ? 'Save Changes' : 'Create Task'"
            :loading="loading"
            unelevated
            style="background: linear-gradient(135deg, #6C63FF, #9B8BFF); color: white; border-radius: 8px; min-width: 130px;"
          >
            <template #loading><q-spinner-dots color="white" size="20px" /></template>
          </q-btn>
        </div>
      </q-form>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { ref, computed, watch } from 'vue';

const props = defineProps({
  modelValue: Boolean,
  task: { type: Object, default: null },
});
const emit = defineEmits(['update:modelValue', 'submit']);

const show = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v),
});

const isEdit = computed(() => !!props.task);
const loading = ref(false);
const errorMsg = ref('');

const defaultForm = () => ({
  title: '', description: '', status: 'todo',
  priority: 'medium', due_date: '', tags: [],
});

const form = ref(defaultForm());

watch(() => props.task, (task) => {
  if (task) {
    form.value = {
      title: task.title || '',
      description: task.description || '',
      status: task.status || 'todo',
      priority: task.priority || 'medium',
      due_date: task.due_date ? task.due_date.split('T')[0] : '',
      tags: Array.isArray(task.tags) ? [...task.tags] : [],
    };
  } else {
    form.value = defaultForm();
  }
}, { immediate: true });

const statusOptions = [
  { label: 'To Do', value: 'todo' },
  { label: 'In Progress', value: 'in_progress' },
  { label: 'Done', value: 'done' },
];

const priorityOptions = [
  { label: 'Low', value: 'low' },
  { label: 'Medium', value: 'medium' },
  { label: 'High', value: 'high' },
];

const addTag = (val, done) => {
  if (val && val.trim()) done(val.trim(), 'add-unique');
};

const resetForm = () => {
  form.value = defaultForm();
  errorMsg.value = '';
};

const handleSubmit = async () => {
  loading.value = true;
  errorMsg.value = '';
  try {
    await emit('submit', { ...form.value });
    show.value = false;
  } catch (e) {
    errorMsg.value = e.message || 'Something went wrong.';
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped>
.field-label { display: block; font-size: 12px; font-weight: 600; color: #888; margin-bottom: 6px; text-transform: uppercase; letter-spacing: 0.6px; }
.custom-input :deep(.q-field__control) { border-radius: 10px; border-color: rgba(255,255,255,0.1) !important; }
.error-banner { background: rgba(255,82,82,0.1); border: 1px solid rgba(255,82,82,0.3); border-radius: 8px; padding: 10px 14px; color: #FF5252; font-size: 13px; display: flex; align-items: center; }
.priority-low    { color: #43D9AD; background: rgba(67,217,173,0.12); }
.priority-medium { color: #FFB547; background: rgba(255,181,71,0.12); }
.priority-high   { color: #FF6584; background: rgba(255,101,132,0.12); }
.status-todo        { color: #888; background: rgba(136,136,136,0.1); }
.status-in_progress { color: #6C63FF; background: rgba(108,99,255,0.1); }
.status-done        { color: #43D9AD; background: rgba(67,217,173,0.1); }
</style>
