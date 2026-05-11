<script setup lang="ts">
defineProps<{ height?: string }>()
</script>

<template>
  <div class="portal-logo">
    <img :src="'/Neoptio-Logo.svg'" alt="Neoptio" :style="{ height: height || '32px' }">
  </div>
</template>

<style scoped>
.portal-logo {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.625rem;
}
.portal-logo img {
  width: auto;
}
</style>
