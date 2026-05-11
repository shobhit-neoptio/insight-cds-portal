<script setup lang="ts">
import { ref } from 'vue'
import PortalLogo from '@/components/PortalLogo.vue'
import SuccessIcon from '@/components/SuccessIcon.vue'
import CrisisBox from '@/components/CrisisBox.vue'
import PortalFooter from '@/components/PortalFooter.vue'

const isCollateral = ref(false)
</script>

<template>
  <div class="complete-page">
    <div class="container">
      <PortalLogo />
      <div class="card">
        <SuccessIcon />
        <h1>Thank You</h1>
        <template v-if="isCollateral">
          <p>Your responses have been submitted successfully. Thank you for taking the time to provide this information.</p>
          <div class="next-steps">
            <h2>What Happens Next?</h2>
            <ul>
              <li>Your observations have been securely submitted</li>
              <li>A healthcare provider will review this information</li>
              <li>Your input helps support the care process</li>
            </ul>
          </div>
          <div class="privacy-notice">
            <div class="privacy-title">Privacy Reminder</div>
            <div class="privacy-content">
              <p>Your responses have been securely submitted. For your privacy, we recommend:</p>
              <ul>
                <li>Close this browser tab when done</li>
                <li>Clear your browser history if using a shared device</li>
                <li>Do not share this link with others</li>
              </ul>
            </div>
          </div>
        </template>
        <template v-else>
          <p>Your assessment has been submitted successfully. Your healthcare provider will review your responses.</p>
          <div class="next-steps">
            <h2>What Happens Next?</h2>
            <ul>
              <li>Your responses are now with your provider</li>
              <li>They will review and discuss with you</li>
              <li>You may be contacted for a follow-up</li>
            </ul>
          </div>
          <div class="privacy-notice">
            <div class="privacy-title">Privacy Reminder</div>
            <div class="privacy-content">
              <p>Your health information has been securely submitted. For your privacy, we recommend:</p>
              <ul>
                <li>Close this browser tab when done</li>
                <li>Clear your browser history if using a shared device</li>
                <li>Do not share the assessment link with others</li>
              </ul>
            </div>
          </div>
        </template>
        <CrisisBox />
      </div>
    </div>
    <PortalFooter :is-collateral="isCollateral" />
  </div>
</template>

<style scoped>
.complete-page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 1rem;
}
.container {
  max-width: 400px;
  text-align: center;
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
}
.container :deep(.portal-logo) { margin-bottom: 2rem; }
.card {
  background: white;
  border-radius: 12px;
  padding: 2rem;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}
h1 { font-size: 1.25rem; margin-bottom: 0.75rem; color: #0f172a; }
.card p { color: #64748b; font-size: 0.9375rem; line-height: 1.6; }
.next-steps {
  background: #f1f5f9; border-radius: 8px;
  padding: 1rem; margin-top: 1.5rem; text-align: left;
}
.next-steps h2 { font-size: 0.8125rem; font-weight: 600; color: var(--primary); margin-bottom: 0.5rem; }
.next-steps ul { list-style: none; font-size: 0.8125rem; color: #64748b; padding: 0; }
.next-steps li { padding: 0.25rem 0; }
.next-steps li::before { content: '✓'; color: #10b981; margin-right: 0.5rem; }
.privacy-notice {
  background: #eff6ff; border: 1px solid #bfdbfe;
  border-radius: 8px; padding: 1rem; margin-top: 1rem; text-align: left;
}
.privacy-title { font-weight: 600; color: #1e40af; font-size: 0.8125rem; margin-bottom: 0.5rem; }
.privacy-content { font-size: 0.8125rem; color: #1e3a8a; line-height: 1.5; }
.privacy-content ul { margin-left: 1rem; margin-top: 0.5rem; }
</style>
