<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import PortalLogo from '@/components/PortalLogo.vue'
import CrisisFloat from '@/components/CrisisFloat.vue'
import { portalService } from '@/services/portalService'
import { useSessionStore } from '@/stores/sessionStore'

const route = useRoute()
const router = useRouter()
const session = useSessionStore()
const token = route.params.token as string

const branding = portalService.getBranding()
const welcome = portalService.getWelcomeTexts()
const consentRequired = ref(false)
const consentChecked = ref(false)
const beginError = ref<string | null>(null)
const isBeginning = ref(false)

onMounted(async () => {
  if (!session.sessionInfo) {
    await session.loadSession(token)
  }
  // The clinician shares one stable link. If this session is already
  // closed but another assessment in the same task chain is still open
  // (auto-queued follow-up), advance straight into it. If the whole
  // chain is done, route to the completion page. Either way the patient
  // never sees a stale welcome screen.
  const info = session.sessionInfo
  if (info?.nextToken) {
    router.replace(`/a/${info.nextToken}/assessment`)
    return
  }
  if (info?.chainComplete) {
    router.replace(`/a/${token}/complete`)
    return
  }
  consentRequired.value = info?.consentRequired ?? false
})

function describeBeginError(err: unknown): string {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const e = err as any
  const apiDetail = e?.response?.data?.detail
  if (typeof apiDetail === 'string' && apiDetail) return apiDetail
  const status = e?.response?.status
  if (status) return `Server returned ${status}.`
  if (e?.code === 'ERR_NETWORK') {
    return "We can't reach the assessment service right now. Please check your connection and try again."
  }
  if (e instanceof Error && e.message) return e.message
  return 'Something went wrong while starting your assessment.'
}

async function begin() {
  if (isBeginning.value) return
  isBeginning.value = true
  beginError.value = null
  try {
    await portalService.beginAssessment(token)
    router.push(`/a/${token}/assessment`)
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('[portal] beginAssessment failed', err)
    beginError.value = describeBeginError(err)
  } finally {
    isBeginning.value = false
  }
}
</script>

<template>
  <div class="welcome-page">
    <div class="container">
      <PortalLogo height="28px" />
      <div class="card">
        <div class="card-header">
          <h1>{{ welcome.title }}</h1>
        </div>
        <div class="intro-text">
          <p>{{ welcome.introParagraph1 }}</p>
          <p>{{ welcome.introParagraph2 }}</p>
        </div>
        <div class="section">
          <div class="section-header">{{ welcome.privacyHeader }}</div>
          <div class="privacy-summary">
            <div class="privacy-statement">{{ welcome.privacyStatement }}</div>
            <details>
              <summary>{{ welcome.readPrivacyNotice }}</summary>
              <div class="privacy-details">
                <p>{{ welcome.privacyDetails1 }}</p>
                <p>{{ welcome.privacyDetails2 }}</p>
              </div>
            </details>
          </div>
        </div>
        <div class="section">
          <div class="section-header">{{ welcome.beforeBeginHeader }}</div>
          <div class="section-content">
            <ul class="info-list">
              <li v-for="(item, i) in welcome.beforeBeginItems" :key="i">{{ item }}</li>
            </ul>
          </div>
        </div>
        <div class="section">
          <div class="section-header">{{ welcome.needHelpHeader }}</div>
          <div class="section-content">
            <p>{{ welcome.technicalSupport }}</p>
            <p>{{ welcome.crisisSupport }}</p>
          </div>
        </div>
        <div v-if="consentRequired" class="section consent-section">
          <label class="consent-checkbox">
            <input type="checkbox" v-model="consentChecked">
            <span>{{ welcome.consentCheckbox }}</span>
          </label>
        </div>
        <p v-if="beginError" class="begin-error" role="alert">
          {{ beginError }}
        </p>
        <button
          class="btn-begin"
          :disabled="(consentRequired && !consentChecked) || isBeginning"
          @click="begin"
        >
          {{ isBeginning ? 'Starting…' : welcome.beginButton }}
        </button>
      </div>
    </div>
    <footer class="welcome-footer">
      <div class="footer-product">{{ branding.productName }} — Clinical Decision Support</div>
      <div class="footer-company">by {{ branding.companyName }}</div>
      <div class="footer-disclaimer">
        This questionnaire collects structured clinical information to support clinician review.
        It does not independently diagnose, treat, or recommend a course of action.
      </div>
      <div class="footer-tool">This tool is intended to support, not replace, clinical judgment.</div>
      <div class="footer-reviewed">Your responses will be reviewed by your healthcare provider.</div>
      <div class="footer-crisis">Crisis Support: Call {{ branding.crisisHotline }} or text {{ branding.crisisText }}</div>
      <div class="footer-copyright">© 2026 {{ branding.companyName }} All Rights Reserved. | Privacy | Terms</div>
    </footer>
    <CrisisFloat :phone="branding.crisisHotline" @click="() => {}" />
  </div>
</template>

<style scoped>
.welcome-page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 1rem 0.5rem;
  color: var(--primary);
}
.container {
  max-width: 600px;
  width: 100%;
}
.container :deep(.portal-logo) {
  margin-bottom: 1rem;
}
.card {
  background: white;
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 1.25rem;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
  margin-bottom: 0.75rem;
}
.card-header {
  text-align: center;
  margin-bottom: 1rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid var(--border);
}
.card-header h1 {
  font-size: 1.25rem;
  font-weight: 600;
  color: #0f172a;
  line-height: 1.3;
}
.intro-text {
  font-size: 0.875rem;
  color: #475569;
  line-height: 1.6;
  margin-bottom: 0.875rem;
}
.intro-text p { margin-bottom: 0.75rem; }
.intro-text p:last-child { margin-bottom: 0; }
.section { margin-bottom: 1.25rem; }
.section:last-of-type { margin-bottom: 0; }
.section-header {
  font-size: 0.8125rem;
  font-weight: 600;
  color: #0f172a;
  margin-bottom: 0.625rem;
  letter-spacing: 0.01em;
}
.section-content {
  font-size: 0.8125rem;
  color: #475569;
  line-height: 1.65;
}
.section-content p { margin-bottom: 0.75rem; }
.section-content p:last-child { margin-bottom: 0; }
.privacy-summary {
  background: #f8fafc;
  border: 1px solid var(--border);
  border-radius: 4px;
  padding: 0.875rem 1rem;
}
.privacy-statement {
  font-size: 0.8125rem;
  color: #0f172a;
  font-weight: 500;
  margin-bottom: 0.5rem;
}
details { margin: 0; }
summary {
  cursor: pointer;
  color: var(--accent);
  font-size: 0.75rem;
  font-weight: 500;
  user-select: none;
  padding: 0;
  list-style: none;
}
summary::-webkit-details-marker { display: none; }
summary:hover { text-decoration: underline; }
.privacy-details {
  font-size: 0.75rem;
  color: #475569;
  line-height: 1.65;
  padding-top: 0.625rem;
  margin-top: 0.5rem;
  border-top: 1px solid #e2e8f0;
}
.privacy-details p { margin-bottom: 0.625rem; }
.privacy-details p:last-child { margin-bottom: 0; }
.info-list {
  list-style: none;
  margin: 0;
  padding: 0;
}
.info-list li {
  padding: 0.375rem 0;
  color: #475569;
  font-size: 0.8125rem;
  line-height: 1.5;
  display: flex;
  align-items: flex-start;
  gap: 0.5rem;
}
.info-list li::before {
  content: "•";
  color: var(--accent);
  font-weight: bold;
  flex-shrink: 0;
  margin-top: 0.125rem;
}
.consent-section { margin-bottom: 1rem; margin-top: 0.5rem; }
.consent-checkbox {
  display: flex;
  align-items: flex-start;
  gap: 0.5rem;
  cursor: pointer;
  font-size: 0.875rem;
  color: #475569;
  line-height: 1.5;
}
.consent-checkbox input[type="checkbox"] {
  margin-top: 0.25rem;
  flex-shrink: 0;
}
.btn-begin {
  width: 100%;
  background: var(--accent);
  color: white;
  border: none;
  padding: 0.875rem 1.5rem;
  font-size: 0.9375rem;
  font-weight: 500;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.15s ease;
  font-family: 'IBM Plex Sans', sans-serif;
  margin-top: 1.25rem;
}
.begin-error {
  margin-top: 1rem;
  margin-bottom: 0.25rem;
  padding: 0.625rem 0.75rem;
  font-size: 0.8125rem;
  color: #b91c1c;
  background: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: 6px;
  line-height: 1.5;
}
.btn-begin:hover { background: #2563eb; }
.btn-begin:active { transform: translateY(1px); }
.btn-begin:disabled { background: var(--text-muted); cursor: not-allowed; }
.welcome-footer {
  text-align: center;
  padding: 1rem 1rem 1.5rem;
  max-width: 600px;
  width: 100%;
}
.footer-product { font-size: 0.75rem; font-weight: 600; color: #0f172a; margin-bottom: 0.375rem; }
.footer-company { font-size: 0.6875rem; color: var(--text-muted); margin-bottom: 0.625rem; }
.footer-disclaimer, .footer-tool, .footer-reviewed, .footer-crisis, .footer-copyright {
  font-size: 0.625rem;
  color: var(--text-muted);
  line-height: 1.5;
}
@media (max-width: 640px) {
  .welcome-page { padding: 0; }
  .container :deep(.portal-logo) { margin-bottom: 0.75rem; padding: 0.75rem 0 0; }
  .container :deep(.portal-logo) img { height: 24px; }
  .card { border-radius: 0; border-left: none; border-right: none; padding: 1rem; }
  .card-header { margin-bottom: 0.875rem; padding-bottom: 0.875rem; }
  .card-header h1 { font-size: 1.125rem; }
  .intro-text { font-size: 0.8125rem; }
  .section { margin-bottom: 1rem; }
  .section-header { font-size: 0.75rem; margin-bottom: 0.5rem; }
  .section-content { font-size: 0.75rem; }
  .info-list li { font-size: 0.75rem; padding: 0.3125rem 0; }
  .btn-begin { padding: 0.8125rem 1.25rem; font-size: 0.875rem; margin-top: 1rem; }
  .welcome-footer { padding: 0.875rem 1rem 1.25rem; }
  .footer-product { font-size: 0.6875rem; }
  .footer-company { font-size: 0.625rem; }
  .footer-disclaimer, .footer-tool, .footer-reviewed, .footer-crisis, .footer-copyright { font-size: 0.5625rem; line-height: 1.4; }
}
</style>
