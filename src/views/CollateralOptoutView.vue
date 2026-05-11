<script setup lang="ts">
import { portalService } from '@/services/portalService'
const branding = portalService.getBranding()
</script>

<template>
  <div class="optout-page">
    <div class="card">
      <h1>Request Processed</h1>
      <p>Your request has been received.</p>
      <p class="footer-text">© 2026 {{ branding.companyName }} All Rights Reserved.</p>
    </div>
  </div>
</template>

<style scoped>
.optout-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
}
.card {
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 2rem;
  max-width: 480px;
  text-align: center;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}
.card h1 { font-size: 1.25rem; color: #0f172a; margin-bottom: 1rem; }
.card p { font-size: 0.9375rem; line-height: 1.6; color: #475569; }
.footer-text { font-size: 0.8125rem; color: #94a3b8; margin-top: 1.5rem; }
</style>
