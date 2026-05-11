import { ref, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useSessionStore } from '@/stores/sessionStore'
import { portalService } from '@/services/portalService'
import type { OtpState } from '@/types'

export function useOtp() {
  const router = useRouter()
  const session = useSessionStore()

  const digits = ref<string[]>(['', '', '', '', '', ''])
  const state = ref<'verify' | 'locked' | 'expired' | 'success'>('verify')
  const otpInfo = ref<OtpState | null>(null)
  const isVerifying = ref(false)
  const statusMessage = ref<{ type: 'info' | 'error' | 'warning' | 'success'; title: string; text: string } | null>(null)
  const expiryDisplay = ref('10:00')
  const resendSeconds = ref(60)
  const canResend = ref(false)
  const lockedUntilDisplay = ref('')

  let expiryTimer: ReturnType<typeof setInterval> | null = null
  let resendTimer: ReturnType<typeof setInterval> | null = null

  function clearTimers() {
    if (expiryTimer) clearInterval(expiryTimer)
    if (resendTimer) clearInterval(resendTimer)
  }

  function startExpiryTimer() {
    if (!otpInfo.value?.expiresAt) return
    const expiresAt = new Date(otpInfo.value.expiresAt).getTime()
    expiryTimer = setInterval(() => {
      const remaining = Math.max(0, Math.floor((expiresAt - Date.now()) / 1000))
      if (remaining <= 0) {
        state.value = 'expired'
        clearTimers()
        return
      }
      const mins = Math.floor(remaining / 60)
      const secs = remaining % 60
      expiryDisplay.value = `${mins}:${secs.toString().padStart(2, '0')}`
    }, 1000)
  }

  function startResendTimer() {
    if (!otpInfo.value?.resendAvailableAt) return
    canResend.value = false
    const availableAt = new Date(otpInfo.value.resendAvailableAt).getTime()
    resendTimer = setInterval(() => {
      const remaining = Math.max(0, Math.floor((availableAt - Date.now()) / 1000))
      resendSeconds.value = remaining
      if (remaining <= 0) {
        canResend.value = true
        if (resendTimer) clearInterval(resendTimer)
      }
    }, 1000)
  }

  async function requestOtp(isResend = false) {
    try {
      otpInfo.value = await portalService.requestOtp(session.token)
      startExpiryTimer()
      startResendTimer()
      if (isResend) {
        statusMessage.value = { type: 'success', title: 'Code Sent', text: 'A new verification code has been sent to your email.' }
        digits.value = ['', '', '', '', '', '']
      } else {
        statusMessage.value = null
      }
      state.value = 'verify'
    } catch {
      statusMessage.value = { type: 'error', title: 'Error', text: 'Failed to send verification code.' }
    }
  }

  async function verify() {
    const code = digits.value.join('')
    if (code.length !== 6) return

    isVerifying.value = true
    statusMessage.value = null

    try {
      const result = await portalService.verifyOtp(session.token, code)
      if (result.success) {
        state.value = 'success'
        session.setVerified()
        setTimeout(() => {
          router.push(`/a/${session.token}/welcome`)
        }, 1500)
      } else {
        statusMessage.value = { type: 'error', title: 'Incorrect Code', text: 'The code you entered is incorrect. Please try again.' }
        digits.value.forEach((_, i) => { digits.value[i] = '' })
      }
    } catch {
      statusMessage.value = { type: 'error', title: 'Error', text: 'Verification failed. Please try again.' }
    } finally {
      isVerifying.value = false
    }
  }

  onUnmounted(() => {
    clearTimers()
  })

  return {
    digits,
    state,
    otpInfo,
    isVerifying,
    statusMessage,
    expiryDisplay,
    resendSeconds,
    canResend,
    lockedUntilDisplay,
    requestOtp,
    verify,
  }
}
