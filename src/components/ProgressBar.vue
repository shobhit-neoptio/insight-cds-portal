<script setup lang="ts">
defineProps<{
  percentage: number
  sectionName: string
  timeEstimate?: string
}>()
</script>

<template>
  <section class="progress-section">
    <div class="progress-content">
      <div class="progress-text">
        <div class="progress-left">
          <span class="progress-pct">{{ percentage }}%</span>
          <span class="progress-section-name">{{ sectionName }}</span>
        </div>
        <span v-if="timeEstimate" class="progress-time">{{ timeEstimate }}</span>
      </div>
      <div class="progress-bar">
        <div class="progress-fill" :style="{ width: percentage + '%' }"></div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.progress-section {
  background: var(--bg-white);
  border-bottom: 1px solid var(--border);
  padding: 0.75rem 1rem;
}
.progress-content {
  max-width: 600px;
  margin: 0 auto;
}
.progress-text {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.75rem;
  color: var(--text-muted);
  margin-bottom: 0.5rem;
  gap: 0.5rem;
}
.progress-left {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}
.progress-pct {
  font-weight: 600;
  color: var(--accent);
  font-size: 0.875rem;
}
.progress-section-name {
  color: var(--text-secondary);
}
.progress-time {
  color: var(--text-muted);
  white-space: nowrap;
}
.progress-bar {
  height: 4px;
  background: var(--border);
  border-radius: 2px;
  overflow: hidden;
}
.progress-fill {
  height: 100%;
  background: var(--accent);
  border-radius: 2px;
  transition: width 0.3s ease;
}
@media (max-width: 480px) {
  .progress-text { font-size: 0.6875rem; }
  .progress-pct { font-size: 0.8125rem; }
  .progress-time { font-size: 0.6875rem; }
}
</style>
