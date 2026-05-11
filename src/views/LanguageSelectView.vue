<script setup lang="ts">
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import PortalLogo from '@/components/PortalLogo.vue'
import { portalService } from '@/services/portalService'
import { useSessionStore } from '@/stores/sessionStore'

const route = useRoute()
const router = useRouter()
const session = useSessionStore()
const token = route.params.token as string

const languages = portalService.getLanguages()
const selectedLang = ref('en-CA')

function selectLanguage(code: string) {
  selectedLang.value = code
}

async function submit() {
  session.setLanguage(selectedLang.value)
  await portalService.setLanguage(token, selectedLang.value)
  router.push(`/a/${token}/welcome`)
}
</script>

<template>
  <div class="language-page">
    <div class="container">
      <PortalLogo />
      <div class="card">
        <div class="language-list">
          <label
            v-for="lang in languages"
            :key="lang.code"
            class="language-option"
            :class="{ selected: selectedLang === lang.code }"
          >
            <input
              type="radio"
              name="language"
              :value="lang.code"
              :checked="selectedLang === lang.code"
              @change="selectLanguage(lang.code)"
            >
            <span class="language-name">{{ lang.name }}</span>
          </label>
        </div>
        <button class="btn-continue" @click="submit">
          <span class="arrow">→</span>
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.language-page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 1rem;
}
.container {
  max-width: 420px;
  width: 100%;
}
.container :deep(.portal-logo) {
  margin-bottom: 2rem;
}
.card {
  background: white;
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 1.5rem;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}
.language-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin-bottom: 1rem;
}
.language-option {
  display: flex;
  align-items: center;
  padding: 1rem;
  border: 2px solid var(--border);
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.15s ease;
  background: white;
}
.language-option:hover {
  border-color: var(--accent);
  background: #f8fafc;
}
.language-option.selected {
  border-color: var(--accent);
  background: #eff6ff;
}
.language-option input[type="radio"] {
  width: 20px;
  height: 20px;
  margin-right: 14px;
  cursor: pointer;
  accent-color: var(--accent);
}
.language-name {
  font-size: 1rem;
  font-weight: 500;
  color: #0f172a;
  flex: 1;
}
.btn-continue {
  width: 64px;
  height: 64px;
  background: var(--accent);
  color: white;
  border: none;
  border-radius: 50%;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto;
  box-shadow: 0 2px 8px rgba(59, 130, 246, 0.3);
}
.btn-continue:hover {
  background: #2563eb;
  transform: scale(1.05);
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.4);
}
.btn-continue:active {
  transform: scale(0.98);
}
.arrow {
  font-size: 1.75rem;
  line-height: 1;
  font-weight: 300;
}
@media (max-width: 640px) {
  .container :deep(.portal-logo) { margin-bottom: 1.5rem; }
  .container :deep(.portal-logo) img { height: 28px; }
  .card { border-radius: 0; border-left: none; border-right: none; padding: 1.25rem; }
  .language-option { padding: 0.875rem; }
  .language-name { font-size: 0.9375rem; }
}
</style>
