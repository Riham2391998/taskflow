<template>
  <q-page class="auth-bg flex flex-center" style="min-height: 100vh;">
    <div class="blob blob-1" />
    <div class="blob blob-2" />

    <div style="width: 100%; max-width: 440px; padding: 24px; position: relative; z-index: 1;">
      <div class="text-center q-mb-xl">
        <div style="font-size: 40px; margin-bottom: 8px; filter: drop-shadow(0 0 12px rgba(108,99,255,0.8));">✦</div>
        <h1 class="gradient-text" style="font-size: 32px; font-weight: 700; margin: 0 0 8px;">TaskFlow</h1>
        <p style="color: #666; margin: 0; font-size: 14px;">Create your account — it's free</p>
      </div>

      <div class="glass-card q-pa-xl">
        <div style="font-size: 20px; font-weight: 600; margin-bottom: 24px; color: #E8E8F0;">Get started</div>

        <q-form @submit.prevent="handleRegister">
          <!-- Avatar picker -->
          <div class="q-mb-lg">
            <label class="field-label">Pick your avatar</label>
            <div class="row q-gutter-sm">
              <div
                v-for="emoji in avatars"
                :key="emoji"
                class="avatar-option"
                :class="{ selected: form.avatar === emoji }"
                @click="form.avatar = emoji"
              >{{ emoji }}</div>
            </div>
          </div>

          <div class="q-mb-md">
            <label class="field-label">Full name</label>
            <q-input v-model="form.name" dark outlined dense placeholder="John Doe"
              :rules="[val => !!val || 'Name required']" color="primary" class="custom-input" />
          </div>

          <div class="q-mb-md">
            <label class="field-label">Email</label>
            <q-input v-model="form.email" type="email" dark outlined dense placeholder="you@example.com"
              :rules="[val => !!val || 'Email required', val => /.+@.+/.test(val) || 'Valid email required']"
              color="primary" class="custom-input" />
          </div>

          <div class="q-mb-xl">
            <label class="field-label">Password</label>
            <q-input
              v-model="form.password"
              :type="showPwd ? 'text' : 'password'"
              dark outlined dense placeholder="At least 6 characters"
              :rules="[val => !!val || 'Password required', val => val.length >= 6 || 'Min 6 characters']"
              color="primary" class="custom-input"
            >
              <template #append>
                <q-icon :name="showPwd ? 'visibility_off' : 'visibility'" class="cursor-pointer" size="18px" color="grey" @click="showPwd = !showPwd" />
              </template>
            </q-input>
          </div>

          <transition name="fade">
            <div v-if="authStore.error" class="error-banner q-mb-md">
              <q-icon name="error_outline" size="16px" class="q-mr-xs" />
              {{ authStore.error }}
            </div>
          </transition>

          <q-btn
            type="submit"
            label="Create Account"
            :loading="authStore.loading"
            unelevated
            class="full-width register-btn"
            style="height: 48px; border-radius: 10px; font-weight: 600; font-size: 15px;"
          >
            <template #loading><q-spinner-dots color="white" size="24px" /></template>
          </q-btn>
        </q-form>

        <div class="text-center q-mt-lg" style="color: #666; font-size: 14px;">
          Already have an account?
          <router-link to="/login" style="color: #6C63FF; text-decoration: none; font-weight: 600;">Sign in →</router-link>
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
const showPwd = ref(false);

const avatars = ['🧑', '👩', '🧔', '👨‍💻', '👩‍💻', '🦊', '🐼', '🚀', '⚡', '🔥'];
const form = ref({ name: '', email: '', password: '', avatar: '🧑' });

const handleRegister = async () => {
  const result = await authStore.register(form.value);
  if (result.success) {
    $q.notify({ message: 'Account created! Welcome to TaskFlow 🎉', color: 'positive', icon: 'check_circle' });
    router.push('/tasks');
  }
};
</script>

<style scoped>
.blob { position: fixed; border-radius: 50%; filter: blur(80px); pointer-events: none; }
.blob-1 { width: 400px; height: 400px; background: rgba(108,99,255,0.12); top: -100px; right: -100px; }
.blob-2 { width: 300px; height: 300px; background: rgba(67,217,173,0.08); bottom: -50px; left: -50px; }
.field-label { display: block; font-size: 13px; font-weight: 500; color: #999; margin-bottom: 8px; text-transform: uppercase; letter-spacing: 0.5px; }
.custom-input :deep(.q-field__control) { border-radius: 10px; border-color: rgba(255,255,255,0.1) !important; }
.avatar-option { width: 40px; height: 40px; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 20px; cursor: pointer; background: rgba(255,255,255,0.04); border: 2px solid transparent; transition: all 0.2s; }
.avatar-option:hover { background: rgba(108,99,255,0.1); border-color: rgba(108,99,255,0.3); }
.avatar-option.selected { background: rgba(108,99,255,0.15); border-color: #6C63FF; box-shadow: 0 0 12px rgba(108,99,255,0.3); }
.register-btn { background: linear-gradient(135deg, #43D9AD, #6C63FF) !important; color: white !important; box-shadow: 0 4px 20px rgba(67,217,173,0.3); }
.error-banner { background: rgba(255,82,82,0.1); border: 1px solid rgba(255,82,82,0.3); border-radius: 8px; padding: 10px 14px; color: #FF5252; font-size: 13px; display: flex; align-items: center; }
</style>
