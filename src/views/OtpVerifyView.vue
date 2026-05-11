<script setup lang="ts">
import { ref, computed, onMounted, nextTick } from 'vue'
import PortalLogo from '@/components/PortalLogo.vue'
import PortalFooter from '@/components/PortalFooter.vue'
import StatusBox from '@/components/StatusBox.vue'
import { useOtp } from '@/composables/useOtp'
import { useSessionStore } from '@/stores/sessionStore'
import { useRoute } from 'vue-router'

const route = useRoute()
const session = useSessionStore()
const token = route.params.token as string
const {
  digits, state, otpInfo, isVerifying,
  statusMessage, expiryDisplay, resendSeconds,
  canResend, requestOtp, verify,
} = useOtp()

const codeComplete = computed(() => digits.value.every(d => d !== ''))

const inputRefs = ref<HTMLInputElement[]>([])

function setRef(el: any, index: number) {
  if (el) inputRefs.value[index] = el
}

function handleInput(index: number, event: Event) {
  const target = event.target as HTMLInputElement
  const value = target.value.replace(/\D/g, '')
  digits.value[index] = value ? value[0] : ''
  if (value && index < 5) {
    nextTick(() => inputRefs.value[index + 1]?.focus())
  }
}

function handleKeydown(index: number, event: KeyboardEvent) {
  if (event.key === 'Backspace' && !digits.value[index] && index > 0) {
    inputRefs.value[index - 1]?.focus()
  }
  if (event.key === 'Enter' && codeComplete.value) {
    verify()
  }
}

function handlePaste(event: ClipboardEvent) {
  event.preventDefault()
  const pasted = event.clipboardData?.getData('text')?.replace(/\D/g, '') || ''
  if (pasted.length >= 6) {
    for (let i = 0; i < 6; i++) {
      digits.value[i] = pasted[i] || ''
    }
    inputRefs.value[5]?.focus()
  }
}

onMounted(async () => {
  if (!session.sessionInfo) {
    await session.loadSession(token)
  }
  await requestOtp()
})
</script>

<template>
  <div class="otp-page">
    <div class="container">
      <PortalLogo />
      <div class="card">
        <div v-if="state === 'verify'" class="state-verify">
          <div class="icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
              <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
            </svg>
          </div>
          <h1>Verify Your Identity</h1>
          <p class="subtitle">
            We sent a verification code to<br>
            <span class="sent-to">{{ otpInfo?.sentTo || 'your email' }}</span>
          </p>
          <StatusBox v-if="statusMessage" :type="statusMessage.type" :title="statusMessage.title" :text="statusMessage.text" />
          <div class="otp-container">
            <input
              v-for="(_, i) in 6"
              :key="i"
              :ref="(el) => setRef(el, i)"
              type="text"
              class="otp-input"
              maxlength="1"
              inputmode="numeric"
              :value="digits[i]"
              @input="handleInput(i, $event)"
              @keydown="handleKeydown(i, $event)"
              @paste="handlePaste"
              @focus="($event.target as HTMLInputElement).select()"
            >
          </div>
          <button class="btn btn-primary" :disabled="!codeComplete || isVerifying" @click="verify">
            <span v-if="isVerifying" class="spinner"></span>
            {{ isVerifying ? 'Verifying...' : 'Verify Code' }}
          </button>
          <button class="btn btn-secondary" :disabled="!canResend" @click="requestOtp(true)">Resend Code</button>
          <div v-if="!canResend" class="countdown">
            Resend available in <span class="countdown-time">{{ resendSeconds }}</span>s
          </div>
          <div class="expiry-timer">
            Code expires in <span>{{ expiryDisplay }}</span>
          </div>
          <details class="help-self-service">
            <summary>Link or code not working?</summary>
            <div class="help-details">
              <strong>Didn't receive the code?</strong><br>
              • Check your spam or junk folder<br>
              • Wait 60 seconds, then tap "Resend Code"<br>
              • Contact your healthcare provider's office for assistance
            </div>
          </details>
        </div>

        <div v-if="state === 'locked'" class="state-locked">
          <div class="icon danger">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
              <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
            </svg>
          </div>
          <h1>Too Many Attempts</h1>
          <p class="subtitle">For your security, verification has been temporarily locked.</p>
          <p class="subtitle">Please try again later or contact your healthcare provider.</p>
        </div>

        <div v-if="state === 'expired'" class="state-expired">
          <div class="icon warning">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="10"></circle>
              <polyline points="12 6 12 12 16 14"></polyline>
            </svg>
          </div>
          <h1>Code Expired</h1>
          <p class="subtitle">Your verification code has expired. Please request a new one.</p>
          <button class="btn btn-primary" @click="requestOtp(true)">Request New Code</button>
        </div>

        <div v-if="state === 'success'" class="state-success">
          <div class="icon success">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
          </div>
          <h1>Verified!</h1>
          <p class="subtitle">Redirecting you to your assessment...</p>
        </div>
      </div>
    </div>
    <PortalFooter>
      <template #default>
        <div>This verification helps protect your privacy.</div>
      </template>
    </PortalFooter>
  </div>
</template>

<style scoped>
.otp-page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 1rem;
}
.container {
  max-width: 400px;
  width: 100%;
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
}
.container :deep(.portal-logo) { margin-bottom: 1.5rem; }
.card {
  background: var(--bg-white);
  border-radius: 12px;
  padding: 2rem;
  box-shadow: var(--shadow-card);
}
.icon {
  width: 64px;
  height: 64px;
  border: 2px solid var(--accent);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 1.25rem;
  background: #eff6ff;
}
.icon svg { width: 32px; height: 32px; stroke: var(--accent); }
.icon.success { border-color: var(--success); background: #ecfdf5; }
.icon.success svg { stroke: var(--success); }
.icon.warning { border-color: var(--warning); background: #fffbeb; }
.icon.warning svg { stroke: var(--warning); }
.icon.danger { border-color: var(--error); background: #fef2f2; }
.icon.danger svg { stroke: var(--error); }
h1 { font-size: 1.25rem; text-align: center; margin-bottom: 0.5rem; color: var(--text-primary); }
.subtitle { text-align: center; color: var(--text-secondary); font-size: 0.9375rem; line-height: 1.5; margin-bottom: 1.5rem; }
.sent-to { font-weight: 500; color: var(--text-primary); }
.otp-container { display: flex; justify-content: center; gap: 8px; margin-bottom: 1.5rem; }
.otp-input {
  width: 48px; height: 56px; text-align: center; font-size: 1.5rem;
  font-family: 'IBM Plex Mono', monospace; font-weight: 600;
  border: 2px solid var(--border); border-radius: 8px;
  background: var(--bg-white); color: var(--text-primary);
  outline: none; transition: border-color 0.2s, box-shadow 0.2s;
}
.otp-input:focus { border-color: var(--accent); box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.15); }
.btn { width: 100%; padding: 0.875rem; border: none; border-radius: 8px; font-size: 1rem; font-weight: 600; cursor: pointer; transition: all 0.2s; font-family: 'IBM Plex Sans', sans-serif; }
.btn-primary { background: var(--accent); color: white; }
.btn-primary:hover:not(:disabled) { background: #2563eb; }
.btn-primary:disabled { background: var(--text-muted); cursor: not-allowed; }
.btn-secondary { background: transparent; color: var(--accent); border: 1px solid var(--border); margin-top: 0.75rem; }
.btn-secondary:hover:not(:disabled) { background: #f1f5f9; }
.btn-secondary:disabled { color: var(--text-muted); cursor: not-allowed; }
.countdown { text-align: center; font-size: 0.8125rem; color: var(--text-muted); margin-top: 1rem; }
.countdown-time { font-family: 'IBM Plex Mono', monospace; font-weight: 500; color: var(--text-secondary); }
.expiry-timer { text-align: center; font-size: 0.8125rem; color: var(--text-muted); margin-top: 0.75rem; }
.state-locked, .state-expired, .state-success { text-align: center; }
.spinner {
  width: 20px; height: 20px;
  border: 2px solid rgba(255,255,255,0.3); border-top-color: white;
  border-radius: 50%; animation: spin 0.8s linear infinite;
  display: inline-block; vertical-align: middle; margin-right: 0.5rem;
}
@keyframes spin { to { transform: rotate(360deg); } }
.help-self-service { margin-top: 1rem; }
.help-self-service summary { cursor: pointer; color: var(--accent); font-size: 0.875rem; }
.help-details {
  margin-top: 0.75rem; padding: 0.75rem;
  background: var(--bg); border-radius: 6px;
  font-size: 0.8125rem; color: var(--text-secondary); line-height: 1.6;
}
@media (max-width: 360px) {
  .otp-input { width: 42px; height: 50px; font-size: 1.25rem; }
}
</style>
