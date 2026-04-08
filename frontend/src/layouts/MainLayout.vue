<template>
  <q-layout view="lHh Lpr lFf" class="bg-dark-page">
    <!-- Header -->
    <q-header elevated class="header-bar">
      <q-toolbar style="min-height: 64px; padding: 0 24px;">
        <!-- Logo -->
        <div class="row items-center q-mr-auto">
          <div class="logo-icon q-mr-sm">✦</div>
          <span class="logo-text gradient-text">TaskFlow</span>
        </div>

        <!-- Stats chips (desktop) -->
        <div class="row q-gutter-sm q-mr-lg gt-sm">
          <q-chip
            v-for="stat in statsChips"
            :key="stat.label"
            dense
            :class="`status-${stat.key}`"
            style="font-family: 'DM Mono', monospace; font-size: 11px; border-radius: 6px;"
          >
            {{ stat.count }} {{ stat.label }}
          </q-chip>
        </div>

        <!-- User menu -->
        <q-btn flat round class="q-ml-sm">
          <q-avatar size="36px" style="background: rgba(108,99,255,0.2); border: 1px solid rgba(108,99,255,0.4); font-size: 18px;">
            {{ authStore.user?.avatar || '🧑' }}
          </q-avatar>
          <q-menu dark anchor="bottom right" self="top right" style="background: #16162A; border: 1px solid rgba(255,255,255,0.1); border-radius: 12px; min-width: 180px;">
            <q-list dense>
              <q-item class="q-pa-md">
                <q-item-section>
                  <div style="font-weight: 600; color: #E8E8F0;">{{ authStore.user?.name }}</div>
                  <div style="font-size: 12px; color: #666; font-family: 'DM Mono', monospace;">{{ authStore.user?.email }}</div>
                </q-item-section>
              </q-item>
              <q-separator dark />
              <q-item clickable v-ripple @click="handleLogout" class="q-pa-md">
                <q-item-section avatar><q-icon name="logout" size="18px" color="negative" /></q-item-section>
                <q-item-section style="color: #FF5252;">Sign Out</q-item-section>
              </q-item>
            </q-list>
          </q-menu>
        </q-btn>
      </q-toolbar>
    </q-header>

    <!-- Page content -->
    <q-page-container>
      <router-view />
    </q-page-container>
  </q-layout>
</template>

<script setup>
import { computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from 'src/stores/auth';
import { useTasksStore } from 'src/stores/tasks';
import { useQuasar } from 'quasar';

const router = useRouter();
const authStore = useAuthStore();
const tasksStore = useTasksStore();
const $q = useQuasar();

const statsChips = computed(() => [
  { key: 'todo', label: 'To Do', count: tasksStore.stats.todo },
  { key: 'in_progress', label: 'In Progress', count: tasksStore.stats.in_progress },
  { key: 'done', label: 'Done', count: tasksStore.stats.done },
]);

const handleLogout = () => {
  $q.dialog({
    dark: true,
    title: 'Sign Out',
    message: 'Are you sure you want to sign out?',
    cancel: { flat: true, label: 'Cancel', color: 'white' },
    ok: { label: 'Sign Out', color: 'negative', flat: true },
    style: 'background: #16162A; border: 1px solid rgba(255,255,255,0.1);',
  }).onOk(() => {
    authStore.logout();
    router.push('/login');
    $q.notify({ message: 'Signed out successfully', color: 'positive', icon: 'check_circle' });
  });
};

onMounted(() => {
  if (authStore.isAuthenticated && !authStore.user) {
    authStore.fetchMe();
  }
});
</script>

<style scoped>
.header-bar {
  background: rgba(10, 10, 20, 0.85);
  backdrop-filter: blur(20px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
}
.logo-icon {
  font-size: 22px;
  color: #6C63FF;
  filter: drop-shadow(0 0 8px rgba(108, 99, 255, 0.8));
}
.logo-text {
  font-size: 20px;
  font-weight: 700;
  letter-spacing: -0.5px;
}
</style>
