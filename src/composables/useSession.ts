import { useRoute, useRouter } from 'vue-router'
import { useSessionStore } from '@/stores/sessionStore'
import { portalService } from '@/services/portalService'

export function useSession() {
  const route = useRoute()
  const router = useRouter()
  const store = useSessionStore()

  const token = (route.params.token as string) || ''

  async function init() {
    if (token && !store.sessionInfo) {
      await store.loadSession(token)
    }
  }

  async function setLanguage(lang: string) {
    store.setLanguage(lang)
    await portalService.setLanguage(token, lang)
    router.push(`/a/${token}/welcome`)
  }

  async function beginAssessment() {
    await portalService.beginAssessment(token)
    router.push(`/a/${token}/assessment`)
  }

  return {
    token,
    store,
    init,
    setLanguage,
    beginAssessment,
  }
}
