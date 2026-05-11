<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import PortalLogo from '@/components/PortalLogo.vue'
import SuccessIcon from '@/components/SuccessIcon.vue'
import CrisisBox from '@/components/CrisisBox.vue'
import CrisisFloat from '@/components/CrisisFloat.vue'
import api from '@/services/api'

const route = useRoute()
const token = route.params.token as string

const savedInfo = ref({
  sectionName: 'Assessment',
  questionsCompleted: 0,
  totalQuestions: 0,
  estimatedRemaining: 20,
  expiryDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toLocaleDateString(),
  resumeLink: `/a/${token}/welcome`,
})

onMounted(async () => {
  try {
    const { data } = await api.get(`/screening/${token}/session`)
    savedInfo.value.sectionName = data.assessment_code || 'Assessment'
    savedInfo.value.questionsCompleted = data.answered_count ?? 0
    savedInfo.value.totalQuestions = data.total_count ?? 0
  } catch {
    // keep defaults
  }
})
</script>

<template>
  <div class="saved-page">
    <div class="container">
      <PortalLogo />
      <div class="card">
        <SuccessIcon size="56px" />
        <h1>Assessment Progress Saved</h1>
        <p class="message">Your progress has been saved. You may resume this assessment at any time within 14 days using the link provided.</p>
        <div class="info-section">
          <h3>Assessment Progress</h3>
          <ul>
            <li><strong>Completed:</strong> {{ savedInfo.sectionName }}<br><small>{{ savedInfo.questionsCompleted }} of {{ savedInfo.totalQuestions }} questions</small></li>
            <li><strong>Remaining:</strong> Approximately {{ savedInfo.estimatedRemaining }} minutes</li>
            <li><strong>Valid Until:</strong> {{ savedInfo.expiryDate }}</li>
          </ul>
        </div>
        <router-link :to="savedInfo.resumeLink" class="btn-resume">Resume Assessment</router-link>
        <p class="help-text">Or use the link sent to your email to continue later</p>
        <CrisisBox />
      </div>
    </div>
    <CrisisFloat @click="() => {}" />
  </div>
</template>

<style scoped>
.saved-page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 1rem;
}
.container { max-width: 480px; width: 100%; }
.container :deep(.portal-logo) { margin-bottom: 2rem; }
.card {
  background: white; border: 1px solid var(--border);
  border-radius: 8px; padding: 2rem;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1); text-align: center;
}
h1 { font-size: 1.25rem; font-weight: 600; margin-bottom: 0.75rem; color: #0f172a; }
.message { font-size: 0.875rem; color: #64748b; line-height: 1.6; margin-bottom: 1.5rem; }
.email-notice {
  background: #f1f5f9; border: 1px solid var(--border);
  border-radius: 4px; padding: 0.875rem;
  font-size: 0.8125rem; color: var(--primary); margin-bottom: 1.5rem;
}
.email-notice strong { color: #0f172a; font-weight: 600; }
.info-section {
  background: #f8fafc; border: 1px solid var(--border);
  border-radius: 4px; padding: 1rem; margin-bottom: 1.5rem; text-align: left;
}
.info-section h3 {
  font-size: 0.75rem; font-weight: 600; color: var(--primary);
  text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 0.75rem;
}
.info-section ul { list-style: none; margin: 0; padding: 0; }
.info-section li {
  padding: 0.5rem 0; color: #475569;
  font-size: 0.8125rem; line-height: 1.5;
  border-bottom: 1px solid var(--border);
}
.info-section li:last-child { border-bottom: none; }
.info-section strong { color: #0f172a; font-weight: 500; }
.info-section small { color: var(--text-muted); font-size: 0.75rem; }
.btn-resume {
  display: inline-block; background: var(--accent); color: white;
  padding: 0.75rem 1.5rem; font-size: 0.9375rem; font-weight: 500;
  border-radius: 6px; text-decoration: none; transition: all 0.15s ease;
}
.btn-resume:hover { background: #2563eb; text-decoration: none; }
.help-text { font-size: 0.75rem; color: var(--text-muted); margin-top: 1rem; }
@media (max-width: 640px) {
  .card { border-radius: 0; border-left: none; border-right: none; }
}
</style>
