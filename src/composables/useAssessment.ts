import { useRouter } from 'vue-router'
import { useAssessmentStore } from '@/stores/assessmentStore'
import { useSessionStore } from '@/stores/sessionStore'
import { portalService } from '@/services/portalService'

function describeError(err: unknown): string {
  // Surface the most useful message we can — backend detail, axios status,
  // or generic JS error. The patient sees this string verbatim, so keep it
  // short. Engineers get the full object via `console.error`.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const e = err as any
  const apiDetail = e?.response?.data?.detail
  if (typeof apiDetail === 'string' && apiDetail) return apiDetail
  const status = e?.response?.status
  if (status) return `Server returned ${status}.`
  if (e?.code === 'ERR_NETWORK') {
    return "We can't reach the assessment service right now. Please check your connection and try again."
  }
  if (e instanceof Error && e.message) return e.message
  return 'Something went wrong while loading this assessment.'
}

export function useAssessment() {
  const router = useRouter()
  const store = useAssessmentStore()
  const session = useSessionStore()

  async function loadInitialQuestion() {
    store.setLoading(true)
    store.setLoadError(null)
    try {
      const result = await portalService.beginAssessment(session.token)
      // Patient revisited a token whose session is already closed. For
      // queue-aware sessions we always bounce through the queue
      // resolver so the patient never sees a session-specific URL;
      // for legacy single-session chains we either jump to the next
      // open follow-up or land on the chain-complete page.
      if (result.isComplete) {
        if (result.queueToken) {
          router.replace(`/q/${result.queueToken}`)
          return
        }
        if (result.nextToken) {
          router.replace(`/a/${result.nextToken}/assessment`)
          return
        }
        if (result.chainComplete) {
          router.replace(`/a/${session.token}/complete`)
          return
        }
      }
      store.setQuestion(result.question)
      store.setProgress(result.progress)
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error('[portal] beginAssessment failed', err)
      store.setLoadError(describeError(err))
    } finally {
      store.setLoading(false)
    }
  }

  async function submitAndNext() {
    if (!store.currentQuestion || store.selectedAnswer === null) return

    store.recordAnswer(store.currentQuestion.id, store.selectedAnswer)
    store.setLoading(true)

    try {
      const result = await portalService.submitAnswer(
        session.token,
        store.currentQuestion.id,
        store.selectedAnswer,
      )

      store.setProgress(result.progress)

      if (result.isComplete) {
        // The backend already auto-finalized this session on the last
        // answer and handed us the chain/queue hints. Decide where to
        // send the patient without making them click "Submit Responses".
        if (result.queueToken && result.nextToken) {
          // Mid-queue: silently swap to the next assessment behind a
          // brief "Checkpoint reached" card. The patient never sees a
          // session-complete prompt because the queue isn't done yet.
          await transitionInQueue(result.nextToken)
          return
        }
        if (result.queueToken && result.chainComplete) {
          // Queue fully drained — final destination is the queue
          // completion page (which is also reachable by revisiting
          // /q/<queueToken>).
          store.setLoading(false)
          await router.replace(`/q/${result.queueToken}/complete`)
          return
        }
        // Legacy single-session flow (no queue): keep the explicit
        // "Submit Responses" gate so existing patients don't lose the
        // confirmation step.
        store.setComplete(true)
        store.setLoading(false)
        return
      }

      if (result.breakOffered) {
        store.setLoading(false)
        router.push(`/a/${session.token}/break`)
        return
      }

      store.setQuestion(result.question)
      store.incrementIndex()
    } finally {
      store.setLoading(false)
    }
  }

  async function transitionInQueue(nextToken: string) {
    // Snapshot the just-completed session's queue position BEFORE we
    // overwrite ``session.sessionInfo`` with the next session, so the
    // checkpoint card can show "Section X of N complete".
    const completedPosition = session.sessionInfo?.queuePosition ?? null
    const total = session.sessionInfo?.queueTotal ?? null
    const message =
      completedPosition && total
        ? `Section ${completedPosition} of ${total} complete`
        : null

    store.setCheckpoint(true, message)
    store.setLoading(false)
    store.setComplete(false)

    // Keep the checkpoint card visible for at least ``minDisplayMs``
    // so the transition reads as deliberate progress rather than a
    // glitchy reload — but never block longer than that beyond the
    // actual loading time.
    const minDisplayMs = 800
    const startedAt = performance.now()

    try {
      await session.loadSession(nextToken)
      await router.replace(`/a/${nextToken}/assessment`)
      await loadInitialQuestion()
    } finally {
      const elapsed = performance.now() - startedAt
      if (elapsed < minDisplayMs) {
        await new Promise((resolve) =>
          setTimeout(resolve, minDisplayMs - elapsed),
        )
      }
      store.setCheckpoint(false)
    }
  }

  async function goBack() {
    if (!store.canGoBack) return
    store.decrementIndex()
    store.setLoading(true)
    try {
      const { question, progress } = await portalService.loadQuestion(session.token, store.questionIndex)
      store.setQuestion(question)
      store.setProgress(progress)
    } finally {
      store.setLoading(false)
    }
  }

  async function submitFinal() {
    const result = await portalService.completeAssessment(session.token)
    // Queue flow: the patient's URL is the stable ``/q/<queueToken>``,
    // so we always bounce them through the queue resolver after each
    // assessment. The resolver will redirect into the next pending
    // session — or to the queue-complete page if the queue is fully
    // drained — without exposing any session-specific URL.
    if (result.queueToken) {
      // Reset assessment-store state for the next session in the queue.
      store.setComplete(false)
      store.setQuestion({
        id: '',
        text: '',
        type: 'single_choice',
        options: [],
        sectionName: '',
        required: false,
      })
      await router.replace(`/q/${result.queueToken}`)
      return
    }
    // Legacy single-session chain (no queue): if the next-token field
    // is set, walk into it directly so the patient stays in flow.
    if (result.nextToken) {
      store.setComplete(false)
      store.setQuestion({
        id: '',
        text: '',
        type: 'single_choice',
        options: [],
        sectionName: '',
        required: false,
      })
      await session.loadSession(result.nextToken)
      // Vue Router reuses the AssessmentView component instance when
      // only the route param changes, so onMounted does NOT fire again.
      // Update the URL with replace() and explicitly fetch the first
      // question of the new chained assessment ourselves.
      await router.replace(`/a/${result.nextToken}/assessment`)
      await loadInitialQuestion()
      return
    }
    router.push(`/a/${session.token}/complete`)
  }

  async function saveAndExit() {
    await portalService.saveAndExit(session.token)
    router.push(`/a/${session.token}/saved`)
  }

  return {
    store,
    loadInitialQuestion,
    submitAndNext,
    goBack,
    submitFinal,
    saveAndExit,
  }
}
