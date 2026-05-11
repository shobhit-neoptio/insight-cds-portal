<script setup lang="ts">
defineProps<{
  text: string
  selected: boolean
}>()

const emit = defineEmits<{ select: [] }>()
</script>

<template>
  <button
    class="option-btn"
    :class="{ selected }"
    @click="emit('select')"
  >
    <span class="option-indicator"></span>
    <span class="option-text">{{ text }}</span>
  </button>
</template>

<style scoped>
.option-btn {
  width: 100%;
  padding: 1rem 1.25rem;
  border: 2px solid var(--border);
  border-radius: 8px;
  background: var(--bg-white);
  font-size: 1rem;
  font-weight: 500;
  color: var(--text-primary);
  cursor: pointer;
  transition: all 0.15s ease;
  text-align: left;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-family: 'IBM Plex Sans', sans-serif;
}
.option-btn:hover {
  border-color: var(--accent);
  background: #f0f7ff;
}
.option-btn:active {
  transform: scale(0.98);
}
.option-btn.selected {
  border-color: var(--accent);
  background: #eff6ff;
  color: var(--accent);
}
.option-indicator {
  width: 20px;
  height: 20px;
  border: 2px solid var(--border);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.option-btn.selected .option-indicator {
  border-color: var(--accent);
  background: var(--accent);
}
.option-btn.selected .option-indicator::after {
  content: '';
  width: 8px;
  height: 8px;
  background: white;
  border-radius: 50%;
}
@media (max-width: 480px) {
  .option-btn {
    padding: 0.875rem 1rem;
    font-size: 0.9375rem;
  }
}
</style>
