<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { portalService } from '@/services/portalService'

const route = useRoute()
const router = useRouter()

const queueToken = route.params.token as string

const errorMessage = ref<string | null>(null)
const isLoading = ref(true)

function describeError(err: unknown): string {
  const e = err as { response?: { status?: number; data?: { detail?: string } }; message?: string }
  if (e?.response?.data?.detail) return String(e.response.data.detail)
  if (e?.response?.status === 404) {
    return 'This link could not be found. It may have been entered incorrectly, expired, or been cancelled by your clinician.'
  }
  if (e?.response?.status) return `Server error (HTTP ${e.response.status}). Please try again in a moment.`
  if (e?.message?.toLowerCase().includes('network')) {
    return 'We could not reach the assessment service. Check your internet connection and try again.'
  }
  return e?.message || 'Something went wrong while loading your assessment.'
}

async function resolveQueue() {
  isLoading.value = true
  errorMessage.value = null
  try {
    const info = await portalService.getQueueInfo(queueToken)
    if (info.currentSessionToken) {
      await router.replace(`/a/${info.currentSessionToken}/assessment`)
      return
    }
    if (info.chainComplete) {
      await router.replace(`/q/${queueToken}/complete`)
      return
    }
    errorMessage.value =
      'This assessment queue has no active items. Please contact your clinician.'
  } catch (err) {
    errorMessage.value = describeError(err)
  } finally {
    isLoading.value = false
  }
}

onMounted(() => {
  void resolveQueue()
})
</script>

<template>
  <div class="queue-landing">
    <div class="container">
      <div class="card">
        <div v-if="isLoading" class="loading">
          <div class="spinner" aria-hidden="true"></div>
          <p>Loading your assessment…</p>
        </div>

        <div v-else-if="errorMessage" class="load-error-card">
          <div class="load-error-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="12" y1="8" x2="12" y2="13"></line>
              <line x1="12" y1="16" x2="12.01" y2="16"></line>
            </svg>
          </div>
          <div class="load-error-title">We couldn't open your assessment</div>
          <div class="load-error-text">{{ errorMessage }}</div>
          <div class="load-error-hint">
            If this keeps happening, please contact your clinician's office and share the link they sent you.
          </div>
          <button class="submit-btn" @click="resolveQueue">Try again</button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.queue-landing {
  min-height: 100vh;
  background: var(--bg, #f8fafc);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem 1rem;
}
.container {
  width: 100%;
  max-width: 480px;
}
.card {
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(15, 23, 42, 0.06);
  padding: 2rem;
}
.loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
  padding: 2rem 0;
  color: var(--text-secondary, #475569);
  font-size: 0.875rem;
}
.spinner {
  width: 32px;
  height: 32px;
  border: 3px solid rgba(15, 23, 42, 0.1);
  border-top-color: #2563eb;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.load-error-card {
  text-align: center;
  padding: 0.5rem;
}
.load-error-icon {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: rgba(239, 68, 68, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 1rem;
}
.load-error-icon svg {
  width: 30px;
  height: 30px;
  stroke: #dc2626;
}
.load-error-title {
  font-size: 1.125rem;
  font-weight: 600;
  color: #0f172a;
  margin-bottom: 0.5rem;
}
.load-error-text {
  color: var(--text-secondary, #475569);
  font-size: 0.875rem;
  line-height: 1.5;
  margin: 0 auto 0.75rem;
  max-width: 28rem;
  word-break: break-word;
}
.load-error-hint {
  color: var(--text-muted, #64748b);
  font-size: 0.75rem;
  line-height: 1.5;
  margin: 0 auto 1.25rem;
  max-width: 28rem;
}
.submit-btn {
  background: #2563eb;
  color: #fff;
  border: none;
  border-radius: 8px;
  padding: 0.75rem 1.5rem;
  font-size: 0.9375rem;
  font-weight: 600;
  cursor: pointer;
  font-family: inherit;
}
.submit-btn:hover {
  background: #1d4ed8;
}
</style>
