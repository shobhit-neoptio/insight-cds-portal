<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router'
import SuccessIcon from '@/components/SuccessIcon.vue'
import { portalService } from '@/services/portalService'

const route = useRoute()
const router = useRouter()
const token = route.params.token as string
const breakInfo = portalService.getBreakInfo()

function continueNow() {
  router.push(`/a/${token}/assessment`)
}

function takeBreak() {
  router.push(`/a/${token}/saved`)
}
</script>

<template>
  <div class="break-page">
    <div class="container">
      <div class="card">
        <SuccessIcon />
        <h1>{{ breakInfo.title }}</h1>
        <p class="message">{{ breakInfo.message }}</p>
        <div class="progress-box">
          <div class="progress-title">Your Progress</div>
          <div class="progress-stats">
            <div class="progress-stat">
              <span class="progress-stat-label">Completed:</span>
              <span class="progress-stat-value progress-pct">{{ breakInfo.progressPct }}%</span>
            </div>
            <div class="progress-stat">
              <span class="progress-stat-label">Questions answered:</span>
              <span class="progress-stat-value">{{ breakInfo.questionsAnswered }} of {{ breakInfo.totalQuestions }}</span>
            </div>
            <div class="progress-stat">
              <span class="progress-stat-label">Estimated time remaining:</span>
              <span class="progress-stat-value">{{ breakInfo.estimatedRemaining }} min</span>
            </div>
          </div>
        </div>
        <div class="actions">
          <button class="btn btn-primary" @click="continueNow">Continue Now</button>
          <button class="btn btn-secondary" @click="takeBreak">Take a Break</button>
        </div>
        <p class="note">{{ breakInfo.footer }}</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.break-page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 1rem;
}
.container { max-width: 540px; width: 100%; }
.card {
  background: white;
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 2.5rem 2rem;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
  text-align: center;
}
h1 { font-size: 1.5rem; font-weight: 600; margin-bottom: 0.75rem; color: var(--text-primary); }
.message { font-size: 1rem; color: var(--text-secondary); line-height: 1.6; margin-bottom: 2rem; }
.progress-box {
  background: #f8fafc; border: 1px solid var(--border);
  border-radius: 8px; padding: 1.25rem; margin-bottom: 2rem; text-align: left;
}
.progress-title {
  font-size: 0.75rem; font-weight: 600; color: var(--primary);
  text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 0.875rem;
}
.progress-stats { display: flex; flex-direction: column; gap: 0.625rem; }
.progress-stat { display: flex; justify-content: space-between; align-items: center; font-size: 0.875rem; }
.progress-stat-label { color: var(--text-secondary); }
.progress-stat-value { font-weight: 600; color: var(--text-primary); }
.progress-pct { color: var(--accent); font-size: 1rem; }
.actions { display: flex; flex-direction: column; gap: 0.875rem; margin-bottom: 1.5rem; }
.btn {
  width: 100%; padding: 1rem 1.5rem; font-size: 1rem; font-weight: 500;
  border-radius: 8px; cursor: pointer; transition: all 0.15s ease; border: none;
  font-family: 'IBM Plex Sans', sans-serif;
}
.btn-primary { background: var(--accent); color: white; }
.btn-primary:hover { background: #2563eb; }
.btn-secondary { background: var(--bg); color: var(--text-secondary); border: 1px solid var(--border); }
.btn-secondary:hover { background: #f1f5f9; }
.note { font-size: 0.8125rem; color: var(--text-muted); line-height: 1.5; }
@media (max-width: 640px) {
  .card { border-radius: 0; border-left: none; border-right: none; padding: 2rem 1rem; }
  h1 { font-size: 1.25rem; }
  .message { font-size: 0.9375rem; }
}
</style>
