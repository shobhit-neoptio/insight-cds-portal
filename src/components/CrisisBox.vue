<script setup lang="ts">
import { portalService } from '@/services/portalService'

defineProps<{ title?: string }>()

const branding = portalService.getBranding()
</script>

<template>
  <div class="crisis-box">
    <div class="crisis-title">{{ title || 'Need Immediate Support?' }}</div>
    <div class="crisis-content">
      <strong>Call <a :href="`tel:${branding.crisisHotline}`">{{ branding.crisisHotline }}</a></strong> — {{ branding.crisisHotlineName }}<br>
      <strong>Text {{ branding.crisisText }}</strong> — {{ branding.crisisTextName }}
    </div>
  </div>
</template>

<style scoped>
.crisis-box {
  background: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: 8px;
  padding: 1rem;
  margin-top: 1.5rem;
  text-align: left;
}
.crisis-title {
  font-weight: 600;
  color: var(--danger);
  font-size: 0.8125rem;
  margin-bottom: 0.5rem;
}
.crisis-content {
  font-size: 0.8125rem;
  color: #991b1b;
  line-height: 1.5;
}
.crisis-content a {
  color: var(--danger);
  font-weight: 600;
  text-decoration: none;
}
.crisis-content a:hover {
  text-decoration: underline;
}
</style>
