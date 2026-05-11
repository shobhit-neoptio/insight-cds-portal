<script setup lang="ts">
defineProps<{ size?: string }>()
</script>

<template>
  <div class="success-icon" :style="{ width: size || '64px', height: size || '64px' }">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
      <polyline points="20 6 9 17 4 12"></polyline>
    </svg>
  </div>
</template>

<style scoped>
.success-icon {
  border: 3px solid var(--success-dark, #16a34a);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 1.5rem;
}
.success-icon svg {
  width: 50%;
  height: 50%;
  stroke: var(--success-dark, #16a34a);
}
</style>
