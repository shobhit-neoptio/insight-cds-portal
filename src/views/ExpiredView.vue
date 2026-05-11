<script setup lang="ts">
import { portalService } from '@/services/portalService'
const branding = portalService.getBranding()
</script>

<template>
  <div class="expired-page">
    <h1>This link has expired</h1>
    <p>Please contact your care provider for a new assessment link.</p>
    <p class="muted">If you need help right away, use the crisis resources below.</p>
    <div class="crisis">
      <strong>If you are in crisis:</strong><br>
      Call <a :href="`tel:${branding.crisisHotline}`">{{ branding.crisisHotline }}</a> (Suicide & Crisis Lifeline, 24/7)<br>
      Text {{ branding.crisisText }} ({{ branding.crisisTextName }})
    </div>
    <p class="muted copyright">© {{ branding.companyName }}</p>
  </div>
</template>

<style scoped>
.expired-page {
  max-width: 36rem;
  margin: 2rem auto;
  padding: 1rem;
  color: #1e293b;
  line-height: 1.5;
  font-family: 'IBM Plex Sans', system-ui, sans-serif;
}
h1 { font-size: 1.25rem; margin-bottom: 0.75rem; }
p { margin: 0.75rem 0; }
.muted { color: #64748b; font-size: 0.875rem; }
.copyright { margin-top: 1.5rem; }
.crisis {
  margin-top: 1.5rem;
  padding: 1rem;
  background: #fef2f2;
  border-radius: 8px;
  border: 1px solid #fecaca;
  font-size: 0.875rem;
}
.crisis a { color: #dc2626; font-weight: 600; }
</style>
