<script setup lang="ts">
import { onMounted, computed } from 'vue'
import { useRoute } from 'vue-router'
import ProgressBar from '@/components/ProgressBar.vue'
import OptionButton from '@/components/OptionButton.vue'
import CrisisFloat from '@/components/CrisisFloat.vue'
import { useAssessment } from '@/composables/useAssessment'
import { useSessionStore } from '@/stores/sessionStore'
import { portalService } from '@/services/portalService'

const route = useRoute()
const session = useSessionStore()
const token = route.params.token as string
const branding = portalService.getBranding()

const { store, loadInitialQuestion, submitAndNext, goBack, submitFinal } =
  useAssessment()

const timeEstimate = computed(() =>
  store.progress.estimatedMinutesRemaining > 0
    ? `~${store.progress.estimatedMinutesRemaining} min remaining`
    : '',
)

const queueBanner = computed(() => {
  const info = session.sessionInfo
  if (!info?.queueToken || !info.queuePosition || !info.queueTotal) return null
  return {
    position: info.queuePosition,
    total: info.queueTotal,
  }
})

function selectOption(value: string | number) {
  store.selectAnswer(value)
}

function openHelpModal() {
  store.toggleHelpModal()
}

function closeHelpModal() {
  if (store.showHelpModal) store.toggleHelpModal()
}

function closeSafetyOverlay() {
  if (store.showSafetyOverlay) store.toggleSafetyOverlay()
}

onMounted(async () => {
  if (!session.sessionInfo) {
    await session.loadSession(token)
  }
  await loadInitialQuestion()
})
</script>

<template>
  <div class="assessment-shell">
    <!-- Header -->
    <header class="header">
      <div class="header-content">
        <img src="/Neoptio-Logo.svg" alt="Neoptio" class="header-logo">
      </div>
    </header>

    <!-- Queue progress banner — only when this session is part of a queue -->
    <div v-if="queueBanner" class="queue-banner" role="status">
      <span class="queue-banner-pill">{{ queueBanner.position }} of {{ queueBanner.total }}</span>
      <span class="queue-banner-text">
        Assessment {{ queueBanner.position }} in this set — once submitted, the next will load automatically.
      </span>
    </div>

    <!-- Progress -->
    <ProgressBar
      :percentage="store.progress.percentage"
      :section-name="store.progress.sectionName"
      :time-estimate="timeEstimate"
    />

    <!-- Main Layout -->
    <div class="assessment-layout">
      <main class="main">
        <div class="question-container">
          <!-- Checkpoint (queue auto-transition) — priority over loading
               so the patient sees a friendly "section complete" card
               instead of a spinner while we silently swap sessions. -->
          <div v-if="store.isCheckpoint" class="question-card">
            <div class="checkpoint-card">
              <div class="checkpoint-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
              </div>
              <div class="checkpoint-title">Checkpoint reached</div>
              <div v-if="store.checkpointMessage" class="checkpoint-meta">
                {{ store.checkpointMessage }}
              </div>
              <div class="checkpoint-text">
                Loading the next assessment…
              </div>
              <div class="checkpoint-spinner" aria-hidden="true"></div>
            </div>
          </div>

          <!-- Loading -->
          <div v-else-if="store.isLoading" class="question-card">
            <div class="loading">
              <div class="spinner"></div>
            </div>
          </div>

          <!-- Load failure -->
          <div v-else-if="store.loadError" class="question-card">
            <div class="load-error-card">
              <div class="load-error-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <circle cx="12" cy="12" r="10"></circle>
                  <line x1="12" y1="8" x2="12" y2="13"></line>
                  <line x1="12" y1="16" x2="12.01" y2="16"></line>
                </svg>
              </div>
              <div class="load-error-title">We couldn't start your assessment</div>
              <div class="load-error-text">{{ store.loadError }}</div>
              <div class="load-error-hint">
                If this keeps happening, please contact your clinician's office and share the link they sent you.
              </div>
              <button class="submit-btn" @click="loadInitialQuestion">Try again</button>
            </div>
          </div>

          <!-- Completion -->
          <div v-else-if="store.isComplete" class="question-card">
            <div class="complete-card">
              <div class="complete-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
              </div>
              <div class="complete-title">Questionnaire Complete</div>
              <div class="complete-text">
                Thank you for completing this assessment.<br>
                Please review and submit your responses.
              </div>
              <button class="submit-btn" @click="submitFinal">Submit Responses</button>
            </div>
          </div>

          <!-- Question -->
          <template v-else-if="store.currentQuestion">
            <div class="question-card">
              <div class="question-text">{{ store.currentQuestion.text }}</div>

              <!-- Text input for conversation questions -->
              <div v-if="store.currentQuestion.type === 'text'" class="text-input-wrapper">
                <textarea
                  class="text-input"
                  :value="(store.selectedAnswer as string) ?? ''"
                  placeholder="Type your response here..."
                  rows="4"
                  @input="selectOption(($event.target as HTMLTextAreaElement).value)"
                ></textarea>
              </div>

              <!-- Number input for integer/scale questions -->
              <div v-else-if="store.currentQuestion.type === 'scale'" class="text-input-wrapper">
                <input
                  type="number"
                  class="number-input"
                  :value="store.selectedAnswer ?? ''"
                  placeholder="Enter a number"
                  @input="selectOption(($event.target as HTMLInputElement).value)"
                >
              </div>

              <!-- Option buttons for enumeration/statement -->
              <div v-else class="options">
                <OptionButton
                  v-for="opt in store.currentQuestion.options"
                  :key="opt.id"
                  :text="opt.text"
                  :selected="store.selectedAnswer === opt.value"
                  @select="selectOption(opt.value)"
                />
              </div>
            </div>

            <!-- Navigation -->
            <div class="nav-buttons">
              <button
                class="nav-btn back"
                :disabled="!store.canGoBack"
                @click="goBack"
              >
                Back
              </button>
              <button
                class="nav-btn next"
                :disabled="!store.hasSelectedAnswer"
                @click="submitAndNext"
              >
                Next
              </button>
            </div>
          </template>
        </div>
      </main>
    </div>

    <!-- Safety Protocol Overlay -->
    <div
      v-if="store.showSafetyOverlay"
      class="safety-protocol-overlay visible"
      role="dialog"
      aria-modal="true"
    >
      <div class="safety-protocol-backdrop" @click="closeSafetyOverlay"></div>
      <div class="safety-protocol-panel">
        <div class="safety-protocol-title">We noticed you may be having some difficult thoughts.</div>
        <div class="safety-protocol-body">If you are in crisis right now, please reach out for help:</div>
        <div class="safety-protocol-links safety-protocol-body">
          Crisis Services Canada: <a href="tel:+18334564566">1-833-456-4566</a> (24/7)<br>
          Emergency Services: <a href="tel:911">911</a><br>
          Crisis Text Line: Text <strong>HOME</strong> to <a href="sms:686868">686868</a>
        </div>
        <div class="safety-protocol-body">Your clinician has been notified and will follow up with you.</div>
        <div class="safety-protocol-body">You can continue the assessment when you're ready, or close this window at any time.</div>
        <div class="safety-protocol-actions">
          <button class="safety-protocol-continue" @click="closeSafetyOverlay">Continue assessment</button>
          <button class="safety-protocol-close" @click="closeSafetyOverlay">Close</button>
        </div>
      </div>
    </div>

    <!-- Footer -->
    <footer class="footer">
      <div class="footer-crisis">
        Crisis Support: Call <a :href="`tel:${branding.crisisHotline}`">{{ branding.crisisHotline }}</a> or text <strong>{{ branding.crisisText }}</strong>
      </div>
      <div>This tool is intended to support, not replace, clinical judgment.</div>
      <div>Your responses will be reviewed by your healthcare provider.</div>
      <div class="footer-links">
        © 2026 {{ branding.companyName }} All Rights Reserved.
        <span class="footer-divider">|</span>
        <router-link to="/privacy">Privacy</router-link>
        <span class="footer-divider">|</span>
        <router-link to="/terms">Terms</router-link>
      </div>
    </footer>

    <!-- Help Float -->
    <CrisisFloat @click="openHelpModal" />

    <!-- Help Modal -->
    <div v-if="store.showHelpModal" class="help-modal active" @click.self="closeHelpModal">
      <div class="help-modal-content">
        <div class="help-modal-header">
          <div class="help-modal-title">Need Help?</div>
          <button class="help-modal-close" @click="closeHelpModal" aria-label="Close">&times;</button>
        </div>
        <div class="help-section">
          <div class="help-section-title">Crisis Support</div>
          <div class="help-crisis-box">
            <p><strong>If you are experiencing a mental health emergency:</strong></p>
            <p>
              <strong>Call:</strong> <a :href="`tel:${branding.crisisHotline}`">{{ branding.crisisHotline }}</a><br>
              <small>{{ branding.crisisHotlineName }} (24/7)</small>
            </p>
            <p>
              <strong>Text:</strong> <strong>{{ branding.crisisText }}</strong><br>
              <small>{{ branding.crisisTextName }} (24/7)</small>
            </p>
          </div>
        </div>
        <div class="help-section">
          <div class="help-section-title">Technical Support</div>
          <p class="help-tech-support">
            If you're having trouble with this questionnaire or need assistance, please contact your healthcare provider's office directly.
          </p>
        </div>
        <div class="help-section">
          <div class="help-section-title">Session &amp; Resume</div>
          <p class="help-tech-support">
            Your answers are saved as you go. For your privacy, if there is no activity for about 30 minutes, the session may end.
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.assessment-shell {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--bg);
}

/* Header */
.header {
  background: var(--bg-white);
  border-bottom: 1px solid var(--border);
  padding: 0.75rem 1rem;
  position: sticky;
  top: 0;
  z-index: 100;
}
.header-content {
  max-width: 600px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.625rem;
}
.header-logo {
  height: 28px;
  width: auto;
}

/* Queue progress banner */
.queue-banner {
  display: flex;
  align-items: center;
  gap: 0.625rem;
  padding: 0.5rem 1rem;
  background: rgba(59, 130, 246, 0.08);
  border-bottom: 1px solid rgba(59, 130, 246, 0.16);
  color: #1d4ed8;
  font-size: 0.8125rem;
  line-height: 1.35;
}
.queue-banner-pill {
  display: inline-flex;
  align-items: center;
  font-size: 0.6875rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  padding: 0.1875rem 0.5rem;
  border-radius: 999px;
  background: #2563eb;
  color: #fff;
  flex: 0 0 auto;
}
.queue-banner-text {
  flex: 1;
  min-width: 0;
}

/* Main Layout */
.assessment-layout {
  flex: 1;
  display: flex;
  width: 100%;
  max-width: 1100px;
  margin: 0 auto;
  align-items: flex-start;
}
.main {
  flex: 1;
  padding: 1.5rem 1rem;
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.question-container {
  max-width: 600px;
  margin: 0 auto;
  width: 100%;
  flex: 1;
  display: flex;
  flex-direction: column;
}

/* Question Card */
.question-card {
  background: var(--bg-white);
  border-radius: 12px;
  box-shadow: var(--shadow-card);
  padding: 1.5rem;
  margin-bottom: 1rem;
  flex: 1;
  display: flex;
  flex-direction: column;
}
.question-text {
  font-size: 1.125rem;
  font-weight: 500;
  color: var(--text-primary);
  line-height: 1.5;
  margin-bottom: 1.5rem;
  flex: 1;
}
.options {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

/* Text / Number inputs */
.text-input-wrapper {
  margin-top: 0.5rem;
}
.text-input {
  width: 100%;
  padding: 0.875rem;
  border: 1px solid var(--border);
  border-radius: 8px;
  font-size: 1rem;
  font-family: 'IBM Plex Sans', sans-serif;
  color: var(--text-primary);
  background: var(--bg);
  resize: vertical;
  min-height: 100px;
  line-height: 1.5;
}
.text-input:focus {
  outline: none;
  border-color: var(--accent);
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}
.number-input {
  width: 100%;
  padding: 0.875rem;
  border: 1px solid var(--border);
  border-radius: 8px;
  font-size: 1.125rem;
  font-family: 'IBM Plex Sans', sans-serif;
  color: var(--text-primary);
  background: var(--bg);
}
.number-input:focus {
  outline: none;
  border-color: var(--accent);
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

/* Loading */
.loading {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 3rem;
}
.spinner {
  width: 32px;
  height: 32px;
  border: 3px solid var(--border);
  border-top-color: var(--accent);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}
@keyframes spin {
  to { transform: rotate(360deg); }
}

/* Checkpoint (queue auto-transition) */
.checkpoint-card {
  text-align: center;
  padding: 2.25rem 1.5rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  animation: checkpoint-fade-in 220ms ease-out both;
}
.checkpoint-icon {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: rgba(34, 197, 94, 0.12);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 0.5rem;
  animation: checkpoint-pop 320ms cubic-bezier(0.34, 1.56, 0.64, 1) both;
}
.checkpoint-icon svg {
  width: 28px;
  height: 28px;
  stroke: var(--success);
}
.checkpoint-title {
  font-size: 1.125rem;
  font-weight: 600;
  color: var(--text-primary);
  letter-spacing: 0.01em;
}
.checkpoint-meta {
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--success);
  background: rgba(34, 197, 94, 0.08);
  padding: 0.25rem 0.625rem;
  border-radius: 999px;
  margin-top: 0.25rem;
}
.checkpoint-text {
  color: var(--text-secondary);
  font-size: 0.9375rem;
  line-height: 1.45;
  margin-top: 0.25rem;
}
.checkpoint-spinner {
  width: 22px;
  height: 22px;
  border: 2px solid rgba(34, 197, 94, 0.2);
  border-top-color: var(--success);
  border-radius: 50%;
  animation: spin 0.85s linear infinite;
  margin-top: 1rem;
}
@keyframes checkpoint-fade-in {
  from { opacity: 0; transform: translateY(4px); }
  to { opacity: 1; transform: translateY(0); }
}
@keyframes checkpoint-pop {
  0% { transform: scale(0.6); opacity: 0; }
  60% { transform: scale(1.08); opacity: 1; }
  100% { transform: scale(1); opacity: 1; }
}

/* Completion */
.complete-card {
  text-align: center;
  padding: 2rem;
}
.complete-icon {
  width: 64px;
  height: 64px;
  border: 3px solid var(--success);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 1rem;
}
.complete-icon svg {
  width: 32px;
  height: 32px;
  stroke: var(--success);
}
.complete-title {
  font-size: 1.25rem;
  font-weight: 600;
  margin-bottom: 0.5rem;
}
.complete-text {
  color: var(--text-secondary);
  margin-bottom: 1.5rem;
}
.load-error-card {
  text-align: center;
  padding: 2rem;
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
  color: var(--text-secondary);
  font-size: 0.875rem;
  line-height: 1.5;
  margin: 0 auto 0.75rem;
  max-width: 28rem;
  word-break: break-word;
}
.load-error-hint {
  color: var(--text-muted);
  font-size: 0.75rem;
  line-height: 1.5;
  margin: 0 auto 1.25rem;
  max-width: 28rem;
}
.submit-btn {
  width: 100%;
  padding: 1rem;
  background: var(--success);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  font-family: 'IBM Plex Sans', sans-serif;
}
.submit-btn:hover {
  opacity: 0.9;
}

/* Navigation */
.nav-buttons {
  display: flex;
  gap: 0.75rem;
  margin-top: 1rem;
}
.nav-btn {
  flex: 1;
  padding: 0.875rem 1.5rem;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s ease;
  border: none;
  font-family: 'IBM Plex Sans', sans-serif;
}
.nav-btn.back {
  background: var(--bg);
  color: var(--text-secondary);
  border: 1px solid var(--border);
}
.nav-btn.back:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.nav-btn.next {
  background: var(--accent);
  color: white;
}
.nav-btn.next:disabled {
  background: var(--text-muted);
  cursor: not-allowed;
}
.nav-btn:hover:not(:disabled) {
  opacity: 0.9;
}

/* Safety Protocol Overlay */
.safety-protocol-overlay {
  display: none;
  position: fixed;
  inset: 0;
  z-index: 10040;
  align-items: center;
  justify-content: center;
  padding: 1rem;
}
.safety-protocol-overlay.visible {
  display: flex;
}
.safety-protocol-backdrop {
  position: absolute;
  inset: 0;
  background: rgba(15, 23, 42, 0.45);
}
.safety-protocol-panel {
  position: relative;
  z-index: 10041;
  max-width: 28rem;
  width: 100%;
  background: var(--bg-white);
  border-radius: 12px;
  box-shadow: 0 20px 50px rgba(0,0,0,0.2);
  padding: 1.35rem 1.25rem;
  max-height: calc(100vh - 2rem);
  overflow-y: auto;
  border: 1px solid var(--border);
}
.safety-protocol-title {
  font-weight: 600;
  font-size: 1.05rem;
  margin: 0 0 0.75rem;
  color: var(--text-primary);
  line-height: 1.4;
}
.safety-protocol-body {
  font-size: 0.9rem;
  color: var(--text-secondary);
  line-height: 1.55;
  margin-bottom: 1rem;
}
.safety-protocol-links a {
  color: var(--accent);
  font-weight: 600;
  text-decoration: underline;
  text-underline-offset: 2px;
}
.safety-protocol-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 1rem;
}
.safety-protocol-actions button {
  flex: 1;
  min-width: 8rem;
  padding: 0.65rem 1rem;
  border-radius: 8px;
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
  border: 1px solid var(--border);
  font-family: 'IBM Plex Sans', sans-serif;
}
.safety-protocol-continue {
  background: var(--accent);
  color: white;
  border-color: transparent !important;
}
.safety-protocol-close {
  background: var(--bg-white);
  color: var(--text-primary);
}

/* Help Modal */
.help-modal {
  display: none;
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  z-index: 10060;
  align-items: center;
  justify-content: center;
  padding: 1rem;
}
.help-modal.active {
  display: flex;
}
.help-modal-content {
  background: white;
  border-radius: 12px;
  max-width: 480px;
  width: 100%;
  padding: 1.5rem;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
  position: relative;
}
.help-modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
  padding-bottom: 0.75rem;
  border-bottom: 1px solid var(--border);
}
.help-modal-title {
  font-size: 1.125rem;
  font-weight: 600;
  color: #0f172a;
}
.help-modal-close {
  width: 32px;
  height: 32px;
  border: none;
  background: none;
  cursor: pointer;
  color: var(--text-muted);
  font-size: 1.5rem;
  line-height: 1;
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
}
.help-modal-close:hover {
  background: var(--bg);
}
.help-section {
  margin-bottom: 1.5rem;
}
.help-section:last-child {
  margin-bottom: 0;
}
.help-section-title {
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--primary);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin-bottom: 0.5rem;
}
.help-crisis-box {
  background: #fef2f2;
  border: 2px solid #dc2626;
  border-radius: 8px;
  padding: 1rem;
}
.help-crisis-box p {
  margin: 0 0 0.75rem 0;
  color: #991b1b;
  font-size: 0.875rem;
  line-height: 1.5;
}
.help-crisis-box p:last-child {
  margin-bottom: 0;
}
.help-crisis-box strong {
  color: #7f1d1d;
  font-weight: 600;
}
.help-crisis-box a {
  color: #dc2626;
  font-weight: 700;
  text-decoration: none;
  font-size: 1.125rem;
}
.help-crisis-box a:hover {
  text-decoration: underline;
}
.help-crisis-box small {
  color: #991b1b;
}
.help-tech-support {
  font-size: 0.875rem;
  color: var(--text-secondary);
  line-height: 1.5;
}

/* Footer */
.footer {
  padding: 0.75rem 1rem;
  text-align: center;
  font-size: 0.6875rem;
  color: var(--text-muted);
  border-top: 1px solid var(--border);
  background: var(--bg-white);
  line-height: 1.6;
}
.footer-crisis {
  margin-bottom: 0.5rem;
  padding: 0.5rem 0;
  font-size: 0.75rem;
  color: #dc2626;
  font-weight: 500;
}
.footer-crisis a {
  color: #dc2626;
  text-decoration: none;
  font-weight: 600;
}
.footer-crisis a:hover {
  text-decoration: underline;
}
.footer-links {
  margin-top: 0.25rem;
}
.footer-links a {
  color: var(--text-muted);
  text-decoration: none;
}
.footer-links a:hover {
  color: var(--accent);
  text-decoration: underline;
}
.footer-divider {
  margin: 0 0.375rem;
  color: var(--border);
}

/* Responsive */
@media (max-width: 640px) {
  .main {
    padding: 1rem 0.5rem;
  }
  .question-card {
    border-radius: 8px;
    padding: 1.25rem;
  }
  .question-text {
    font-size: 1rem;
  }
  .help-modal-content {
    margin: auto 1rem;
  }
}

@media (max-width: 480px) {
  .question-text {
    font-size: 1rem;
  }
  .nav-btn {
    padding: 0.75rem 1rem;
    font-size: 0.9375rem;
  }
}
</style>
