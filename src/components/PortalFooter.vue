<script setup lang="ts">
import { portalService } from '@/services/portalService'

defineProps<{
  isCollateral?: boolean
  maxWidth?: string
}>()

const branding = portalService.getBranding()
</script>

<template>
  <footer class="portal-footer" :style="{ maxWidth: maxWidth || '480px' }">
    <template v-if="isCollateral">
      <div>Thank you for providing information about someone you know.</div>
      <div>Your responses will be securely shared with their healthcare provider.</div>
    </template>
    <template v-else>
      <div>This tool is intended to support, not replace, clinical judgment.</div>
      <div>Your responses will be reviewed by your healthcare provider.</div>
    </template>
    <div class="footer-links">
      © 2026 {{ branding.companyName }} All Rights Reserved.
      <span class="footer-divider">|</span>
      <router-link to="/privacy">Privacy</router-link>
      <span class="footer-divider">|</span>
      <router-link to="/terms">Terms</router-link>
    </div>
  </footer>
</template>

<style scoped>
.portal-footer {
  padding: 1rem;
  text-align: center;
  font-size: 0.6875rem;
  color: var(--text-muted);
  line-height: 1.6;
  width: 100%;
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
</style>
