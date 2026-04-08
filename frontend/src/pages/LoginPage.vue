<template>
  <q-page class="auth-bg flex flex-center" style="min-height: 100vh;">
    <!-- Decorative blobs -->
    <div class="blob blob-1" />
    <div class="blob blob-2" />

    <div style="width: 100%; max-width: 420px; padding: 24px; position: relative; z-index: 1;">
      <!-- Logo -->
      <div class="text-center q-mb-xl">
        <div style="font-size: 40px; margin-bottom: 8px; filter: drop-shadow(0 0 12px rgba(108,99,255,0.8));">✦</div>
        <h1 class="gradient-text" style="font-size: 32px; font-weight: 700; margin: 0 0 8px;">TaskFlow</h1>
        <p style="color: #666; margin: 0; font-size: 14px;">Your intelligent task manager</p>
      </div>

      <!-- Card -->
      <div class="glass-card q-pa-xl">
        <div style="font-size: 20px; font-weight: 600; margin-bottom: 24px; color: #E8E8F0;">Welcome back</div>

        <q-form @submit.prevent="handleLogin">
          <div class="q-mb-lg">
            <label class="field-label">Email</label>
            <q-input
              v-model="form.email"
              type="email"
              dark
              outlined
              dense
              placeholder="you@example.com"
              :rules="[val => !!val || 'Email required', val => /.+@.+/.test(val) || 'Valid email required']"
              color="primary"
              bg-color="transparent"
              class="custom-input"
            />
          </div>

          <div class="q-mb-xl">
            <label class="field-label">Password</label>
            <q-input
              v-model="form.password"
              :type="showPwd ? 'text' : 'password'"
              dark
              outlined
              dense
              placeholder="••••••••"
              :rules="[val => !!val || 'Password required']"
              color="primary"
              bg-color="transparent"
              class="custom-input"
            >
              <template #append>
                <q-icon
                  :name="showPwd ? 'visibility_off' : 'visibility'"
                  class="cursor-pointer"
                  size="18px"
                  color="grey"
                  @click="showPwd = !showPwd"
                />
              </template>
            </q-input>
          </div>

          <!-- Error message -->
          <transition name="fade">
            <div v-if="authStore.error" class="error-banner q-mb-md">
              <q-icon name="error_outline" size="16px" class="q-mr-xs" />
              {{ authStore.error }}
            </div>
          </transition>

          <q-btn
            type="submit"
            label="Sign In"
            :loading="authStore.loading"
            unelevated
            class="full-width login-btn"
            style="height: 48px; border-radius: 10px; font-weight: 600; font-size: 15px;"
          >
            <template #loading>
              <q-spinner-dots color="white" size="24px" />
            </template>
          </q-btn>
        </q-form>

        <div class="text-center q-mt-lg" style="color: #666; font-size: 14px;">
          Don't have an account?
          <router-link to="/register" style="color: #6C63FF; text-decoration: none; font-weight: 600;">
            Create one →
          </router-link>
        </div>
      </div>
    </div>
  </q-page>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from 'src/stores/auth';
import { useQuasar } from 'quasar';

const router = useRouter();
const authStore = useAuthStore();
const $q = useQuasar();

const form = ref({ email: '', password: '' });
const showPwd = ref(false);

const handleLogin = async () => {
  const result = await authStore.login(form.value);
  if (result.success) {
    $q.notify({ message: 'Welcome back! 👋', color: 'positive', icon: 'check_circle' });
    router.push('/tasks');
  }
};
</script>

<style scoped>
.blob {
  position: fixed;
  border-radius: 50%;
  filter: blur(80px);
  pointer-events: none;
}
.blob-1 {
  width: 400px; height: 400px;
  background: rgba(108,99,255,0.12);
  top: -100px; left: -100px;
}
.blob-2 {
  width: 300px; height: 300px;
  background: rgba(255,101,132,0.08);
  bottom: -50px; right: -50px;
}
.field-label {
  display: block;
  font-size: 13px;
  font-weight: 500;
  color: #999;
  margin-bottom: 8px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}
.custom-input :deep(.q-field__control) {
  border-radius: 10px;
  border-color: rgba(255,255,255,0.1) !important;
}
.login-btn {
  background: linear-gradient(135deg, #6C63FF, #9B8BFF) !important;
  color: white !important;
  box-shadow: 0 4px 20px rgba(108,99,255,0.4);
  transition: box-shadow 0.2s;
}
.login-btn:hover {
  box-shadow: 0 6px 28px rgba(108,99,255,0.6);
}
.error-banner {
  background: rgba(255,82,82,0.1);
  border: 1px solid rgba(255,82,82,0.3);
  border-radius: 8px;
  padding: 10px 14px;
  color: #FF5252;
  font-size: 13px;
  display: flex;
  align-items: center;
}
</style>
