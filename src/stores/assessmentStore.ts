import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import type { Question, ProgressState, Answer } from '@/types'

export const useAssessmentStore = defineStore('assessment', () => {
  const currentQuestion = ref<Question | null>(null)
  const progress = ref<ProgressState>({
    percentage: 0,
    sectionName: 'Introduction',
    questionsAnswered: 0,
    totalQuestions: 0,
    estimatedMinutesRemaining: 30,
  })
  const answers = ref<Answer[]>([])
  const selectedAnswer = ref<string | number | null>(null)
  const isComplete = ref(false)
  const isLoading = ref(false)
  const loadError = ref<string | null>(null)
  const questionIndex = ref(0)
  const showSafetyOverlay = ref(false)
  const showHelpModal = ref(false)
  // Transient "checkpoint" state shown while we silently swap one
  // assessment for the next inside a queue. We render a friendly
  // "Section complete — loading the next assessment…" card during
  // this window instead of bouncing the patient through a "Submit
  // Responses" gate + queue resolver.
  const isCheckpoint = ref(false)
  const checkpointMessage = ref<string | null>(null)

  const hasSelectedAnswer = computed(() => selectedAnswer.value !== null && selectedAnswer.value !== '')
  const canGoBack = computed(() => questionIndex.value > 0)

  function setQuestion(q: Question) {
    currentQuestion.value = q
    selectedAnswer.value = null
  }

  function setProgress(p: ProgressState) {
    progress.value = p
  }

  function selectAnswer(value: string | number) {
    selectedAnswer.value = value
  }

  function recordAnswer(questionId: string, value: string | number) {
    answers.value.push({
      questionId,
      value,
      timestamp: new Date().toISOString(),
    })
  }

  function setComplete(val: boolean) {
    isComplete.value = val
  }

  function setLoading(val: boolean) {
    isLoading.value = val
  }

  function setLoadError(msg: string | null) {
    loadError.value = msg
  }

  function setCheckpoint(active: boolean, message?: string | null) {
    isCheckpoint.value = active
    checkpointMessage.value = active ? (message ?? null) : null
  }

  function incrementIndex() {
    questionIndex.value++
  }

  function decrementIndex() {
    if (questionIndex.value > 0) questionIndex.value--
  }

  function toggleSafetyOverlay() {
    showSafetyOverlay.value = !showSafetyOverlay.value
  }

  function toggleHelpModal() {
    showHelpModal.value = !showHelpModal.value
  }

  return {
    currentQuestion,
    progress,
    answers,
    selectedAnswer,
    isComplete,
    isLoading,
    loadError,
    questionIndex,
    showSafetyOverlay,
    showHelpModal,
    isCheckpoint,
    checkpointMessage,
    hasSelectedAnswer,
    canGoBack,
    setQuestion,
    setProgress,
    selectAnswer,
    recordAnswer,
    setComplete,
    setLoading,
    setLoadError,
    setCheckpoint,
    incrementIndex,
    decrementIndex,
    toggleSafetyOverlay,
    toggleHelpModal,
  }
})
