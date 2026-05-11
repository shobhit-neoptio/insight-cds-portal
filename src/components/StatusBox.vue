<script setup lang="ts">
defineProps<{
  type: 'info' | 'error' | 'warning' | 'success'
  title: string
  text: string
}>()
</script>

<template>
  <div class="status-box" :class="type">
    <div class="status-title">{{ title }}</div>
    <div class="status-text">{{ text }}</div>
  </div>
</template>

<style scoped>
.status-box {
  padding: 0.875rem;
  border-radius: 8px;
  margin-bottom: 1.25rem;
}
.status-box.info {
  background: #eff6ff;
  border: 1px solid #bfdbfe;
  color: #1e40af;
}
.status-box.error {
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #991b1b;
}
.status-box.warning {
  background: #fffbeb;
  border: 1px solid #fed7aa;
  color: #92400e;
}
.status-box.success {
  background: #ecfdf5;
  border: 1px solid #a7f3d0;
  color: #065f46;
}
.status-title {
  font-weight: 600;
  font-size: 0.875rem;
  margin-bottom: 0.25rem;
}
.status-text {
  font-size: 0.8125rem;
  line-height: 1.5;
}
</style>
