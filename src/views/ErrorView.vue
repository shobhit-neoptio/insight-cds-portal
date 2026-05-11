<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import PortalLogo from '@/components/PortalLogo.vue'
import CrisisBox from '@/components/CrisisBox.vue'
import PortalFooter from '@/components/PortalFooter.vue'

const route = useRoute()
const reason = computed(() => (route.query.reason as string) || 'unknown')

const errorConfig: Record<string, { title: string; message: string; iconType: string }> = {
  expired: { title: 'Link Expired', message: 'This assessment link has expired. Please contact your healthcare provider for a new link.', iconType: 'clock' },
  already_completed: { title: 'Already Completed', message: 'This assessment has already been submitted. Your healthcare provider will review your responses.', iconType: 'check' },
  revoked: { title: 'Link Cancelled', message: 'This assessment link has been cancelled by your healthcare provider. Please contact them if you need a new link.', iconType: 'cancelled' },
  invalid_token: { title: 'Invalid Link', message: 'This link is not valid. Please check the URL and try again, or contact your healthcare provider.', iconType: 'link-break' },
  invalid_or_expired: { title: 'Link Not Available', message: 'This link is invalid or has expired. Please contact your healthcare provider if you need a new link.', iconType: 'clock' },
  not_found: { title: 'Page Not Found', message: "The page you're looking for doesn't exist. Please check the URL.", iconType: 'search' },
  rate_limit: { title: 'Too Many Requests', message: "You've made too many requests. Please wait a minute and try again.", iconType: 'clock' },
  unknown: { title: 'Something Went Wrong', message: "We're sorry, but something went wrong. Please try again or contact your healthcare provider.", iconType: 'alert' },
}

const config = computed(() => errorConfig[reason.value] || errorConfig.unknown)
</script>

<template>
  <div class="error-page">
    <div class="container">
      <PortalLogo />
      <div class="card">
        <div class="icon" :class="{ success: reason === 'already_completed' }">
          <svg v-if="config.iconType === 'clock'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10"></circle>
            <polyline points="12 6 12 12 16 14"></polyline>
          </svg>
          <svg v-else-if="config.iconType === 'check'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="20 6 9 17 4 12"></polyline>
          </svg>
          <svg v-else-if="config.iconType === 'cancelled'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="4.93" y1="4.93" x2="19.07" y2="19.07"></line>
          </svg>
          <svg v-else-if="config.iconType === 'link-break'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path>
            <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>
            <line x1="4" y1="4" x2="20" y2="20"></line>
          </svg>
          <svg v-else-if="config.iconType === 'search'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="12" y1="8" x2="12" y2="12"></line>
            <line x1="12" y1="16" x2="12.01" y2="16"></line>
          </svg>
        </div>
        <h1>{{ config.title }}</h1>
        <p>{{ config.message }}</p>
        <CrisisBox title="Need Immediate Help?" />
      </div>
    </div>
    <PortalFooter />
  </div>
</template>

<style scoped>
.error-page {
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
.icon {
  width: 56px;
  height: 56px;
  border: 2px solid var(--primary);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 1rem;
}
.icon svg { width: 28px; height: 28px; stroke: var(--primary); }
.icon.success { border-color: #16a34a; }
.icon.success svg { stroke: #16a34a; }
h1 { font-size: 1.25rem; margin-bottom: 0.5rem; color: #0f172a; }
.card p { color: #64748b; font-size: 0.9375rem; line-height: 1.5; }
</style>
