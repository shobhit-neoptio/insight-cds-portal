<script setup lang="ts">
import PortalLogo from '@/components/PortalLogo.vue'
import PortalFooter from '@/components/PortalFooter.vue'
</script>

<template>
  <div class="landing-page">
    <div class="container">
      <PortalLogo />
      <div class="card">
        <h1>Welcome</h1>
        <p>If you received an assessment link, please use the full URL provided to you.</p>
      </div>
    </div>
    <PortalFooter />
  </div>
</template>

<style scoped>
.landing-page {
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
.container :deep(.portal-logo) {
  margin-bottom: 2rem;
}
.card {
  background: white;
  border-radius: 12px;
  padding: 2rem;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}
.card h1 {
  font-size: 1.25rem;
  margin-bottom: 0.5rem;
  color: #0f172a;
}
.card p {
  color: #64748b;
  font-size: 0.9375rem;
  line-height: 1.5;
}
</style>
