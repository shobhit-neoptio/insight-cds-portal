<script setup lang="ts">
import PortalLogo from '@/components/PortalLogo.vue'
import PortalFooter from '@/components/PortalFooter.vue'
</script>

<template>
  <div class="policy-page">
    <div class="container">
      <PortalLogo height="28px" />
      <div class="card">
        <h1>Privacy Policy</h1>
        <div class="section">
          <h2>Information We Collect</h2>
          <p>We collect responses you provide during clinical assessments, along with minimal technical data needed to deliver the service (such as your browser type and session identifiers).</p>
        </div>
        <div class="section">
          <h2>How We Use Your Information</h2>
          <p>Your assessment responses are shared only with your authorized healthcare provider(s). We do not sell, share, or use your health information for marketing or advertising purposes.</p>
        </div>
        <div class="section">
          <h2>Data Security</h2>
          <p>We use industry-standard encryption and security measures to protect your information during transmission and storage. Access is restricted to authorized personnel only.</p>
        </div>
        <div class="section">
          <h2>Data Retention</h2>
          <p>Assessment data is retained in accordance with applicable healthcare regulations and your provider's data retention policies.</p>
        </div>
        <div class="section">
          <h2>Your Rights</h2>
          <p>You have the right to request access to, correction of, or deletion of your personal health information, subject to applicable laws and regulations.</p>
        </div>
        <div class="section">
          <h2>Contact</h2>
          <p>For privacy-related inquiries, please contact your healthcare provider or reach out to us at privacy@neoptio.com.</p>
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
