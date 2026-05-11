<script setup lang="ts">
defineProps<{ phone?: string }>()
const emit = defineEmits<{ click: [] }>()
</script>

<template>
  <button
    class="help-float-btn"
    :aria-label="`Crisis support: Call ${phone || '988'}`"
    :title="`Crisis Support: Call ${phone || '988'}`"
    @click="emit('click')"
  >
    ?
  </button>
</template>

<style scoped>
.help-float-btn {
  position: fixed;
  bottom: 24px;
  right: 24px;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: #dc2626;
  color: white;
  border: none;
  box-shadow: 0 4px 12px rgba(220, 38, 38, 0.4);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  font-weight: 600;
  transition: all 0.2s ease;
  z-index: 1000;
  font-family: 'IBM Plex Sans', sans-serif;
}
.help-float-btn:hover {
  transform: scale(1.05);
  box-shadow: 0 6px 16px rgba(220, 38, 38, 0.5);
}
.help-float-btn:active {
  transform: scale(0.98);
}
@media (max-width: 640px) {
  .help-float-btn {
    width: 52px;
    height: 52px;
    bottom: 20px;
    right: 20px;
  }
}
</style>
