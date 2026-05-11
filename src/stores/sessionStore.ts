import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import type { SessionInfo, Branding } from '@/types'
import { portalService } from '@/services/portalService'

export const useSessionStore = defineStore('session', () => {
  const token = ref<string>('')
  const language = ref<string>('en-CA')
  const sessionInfo = ref<SessionInfo | null>(null)
  const isVerified = ref(false)
  const consentGiven = ref(false)
  const branding = ref<Branding>(portalService.getBranding())
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  const isActive = computed(() => sessionInfo.value?.status === 'active')
  const isCollateral = computed(() => sessionInfo.value?.isCollateral ?? false)
  const otherAssessmentsCount = computed(() => sessionInfo.value?.otherAssessmentsCount ?? 0)

  async function loadSession(t: string) {
    token.value = t
    isLoading.value = true
    error.value = null
    try {
      sessionInfo.value = await portalService.getSessionInfo(t)
      language.value = sessionInfo.value.language
      isVerified.value = sessionInfo.value.isVerified
    } catch (e: any) {
      error.value = e.message || 'Failed to load session'
    } finally {
      isLoading.value = false
    }
  }

  function setLanguage(lang: string) {
    language.value = lang
  }

  function setVerified() {
    isVerified.value = true
  }

  function setConsent(given: boolean) {
    consentGiven.value = given
  }

  return {
    token,
    language,
    sessionInfo,
    isVerified,
    consentGiven,
    branding,
    isLoading,
    error,
    isActive,
    isCollateral,
    otherAssessmentsCount,
    loadSession,
    setLanguage,
    setVerified,
    setConsent,
  }
})
