<script setup lang="ts">
defineProps<{ maxWidth?: string; textAlign?: string }>()
</script>

<template>
  <div class="portal-card" :style="{ maxWidth: maxWidth || '400px', textAlign: textAlign || 'left' } as any">
    <slot />
  </div>
</template>

<style scoped>
.portal-card {
  background: var(--bg-white);
  border: 1px solid var(--border);
  border-radius: var(--radius-card);
  padding: 2rem;
  box-shadow: var(--shadow-card);
  width: 100%;
}

@media (max-width: 640px) {
  .portal-card {
    border-radius: 0;
    border-left: none;
    border-right: none;
    padding: 1.5rem 1rem;
  }
}
</style>
