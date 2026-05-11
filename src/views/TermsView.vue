<script setup lang="ts">
import PortalLogo from '@/components/PortalLogo.vue'
import PortalFooter from '@/components/PortalFooter.vue'
</script>

<template>
  <div class="policy-page">
    <div class="container">
      <PortalLogo height="28px" />
      <div class="card">
        <h1>Terms of Use</h1>
        <div class="section">
          <h2>Acceptance of Terms</h2>
          <p>By accessing and using this clinical assessment platform, you agree to be bound by these Terms of Use and all applicable laws and regulations.</p>
        </div>
        <div class="section">
          <h2>Purpose</h2>
          <p>This platform is designed to collect structured clinical information to support healthcare provider decision-making. It does not independently diagnose, treat, or recommend a course of action.</p>
        </div>
        <div class="section">
          <h2>User Responsibilities</h2>
          <p>You are responsible for providing accurate and honest responses. The assessment link is personal and should not be shared with others.</p>
        </div>
        <div class="section">
          <h2>Limitations</h2>
          <p>This tool is intended to support, not replace, clinical judgment. Your healthcare provider will review your responses as part of their clinical evaluation process.</p>
        </div>
        <div class="section">
          <h2>Intellectual Property</h2>
          <p>All content, design, and functionality of this platform are the property of Neoptio Health Inc. and are protected by applicable intellectual property laws.</p>
        </div>
        <div class="section">
          <h2>Contact</h2>
          <p>For questions about these terms, please contact your healthcare provider or reach out to us at legal@neoptio.com.</p>
        </div>
      </div>
    </div>
    <PortalFooter max-width="600px" />
  </div>
</template>

<style scoped>
.policy-page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 1rem 0.5rem;
}
.container { max-width: 600px; width: 100%; }
.container :deep(.portal-logo) { margin-bottom: 1rem; }
.card {
  background: white;
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 1.5rem;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}
h1 { font-size: 1.25rem; font-weight: 600; color: #0f172a; margin-bottom: 1.5rem; }
.section { margin-bottom: 1.5rem; }
.section:last-child { margin-bottom: 0; }
.section h2 { font-size: 0.875rem; font-weight: 600; color: #0f172a; margin-bottom: 0.5rem; }
.section p { font-size: 0.8125rem; color: #475569; line-height: 1.65; }
@media (max-width: 640px) {
  .card { border-radius: 0; border-left: none; border-right: none; }
}
</style>
