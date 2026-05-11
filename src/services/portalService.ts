import type {
  SessionInfo,
  Question,
  ProgressState,
  Branding,
  WelcomeTexts,
  BreakInfo,
  SavedInfo,
  Language,
  QueueInfo,
} from '@/types'
import api from './api'

const STUB_BRANDING: Branding = {
  logoUrl: '/Neoptio-Logo.svg',
  productName: 'Insight',
  companyName: 'Neoptio Health Inc.',
  crisisHotline: '988',
  crisisHotlineName: 'Suicide & Crisis Lifeline',
  crisisText: 'HOME to 741741',
  crisisTextName: 'Crisis Text Line',
}

const STUB_WELCOME: WelcomeTexts = {
  title: 'Your Clinical Questionnaire',
  introParagraph1: 'Your healthcare provider has invited you to complete this clinical questionnaire as part of your care.',
  introParagraph2: 'Your responses help your clinician better understand what you\'re experiencing so they can make more informed clinical decisions.',
  privacyHeader: 'Privacy & Confidentiality',
  privacyStatement: 'Your responses are Private and Confidential.',
  readPrivacyNotice: 'Read full privacy notice',
  privacyDetails1: 'Your responses are treated as protected health information. They are collected securely and shared only with your authorized healthcare provider(s), in accordance with applicable privacy legislation.',
  privacyDetails2: 'This questionnaire does not produce a diagnosis or treatment recommendation. Your responses are reviewed by your clinician as part of their clinical evaluation and decision-making process.',
  beforeBeginHeader: 'Before You Begin',
  beforeBeginItems: [
    'This questionnaire takes approximately 10–40 minutes to complete',
    'You may save your progress and return within 14 days using the same secure link',
    'Short breaks are offered along the way',
    'There are no right or wrong answers — please respond based on your recent experiences',
    'If a question feels unclear, choose the response that best reflects how you\'ve been feeling',
  ],
  needHelpHeader: 'Need Help?',
  technicalSupport: 'Technical Support: If you experience difficulties with this questionnaire, please contact your healthcare provider\'s office.',
  crisisSupport: 'Crisis Support: If you are experiencing a mental health emergency, call 988 (Suicide & Crisis Lifeline) or text HOME to 741741 (Crisis Text Line) for immediate support.',
  consentCheckbox: 'I have read the privacy notice and agree that my responses will be shared with my healthcare provider.',
  beginButton: 'Begin Questionnaire',
}

const STUB_LANGUAGES: Language[] = [
  { code: 'en-CA', name: 'English (Canada)' },
  { code: 'fr-CA', name: 'Français (Canada)' },
  { code: 'en-US', name: 'English (United States)' },
  { code: 'es', name: 'Español' },
]

function mapApiQuestionToQuestion(data: any): Question {
  return {
    id: data.id,
    text: data.text,
    type: mapResponseType(data.responseType),
    options: (data.options || []).map((o: any, i: number) => ({
      id: `${data.id}-${i}`,
      text: o.label || o.value,
      value: o.value,
    })),
    sectionName: data.progress?.module || '',
    required: true,
  }
}

function mapResponseType(rt: string): Question['type'] {
  switch (rt) {
    case 'enumeration': return 'single_choice'
    case 'conversation': return 'text'
    case 'integer': return 'scale'
    case 'statement': return 'single_choice'
    default: return 'single_choice'
  }
}

function mapProgress(data: any): ProgressState {
  const p = data.progress || {}
  const current = p.current || 0
  const total = p.total || 1
  return {
    percentage: Math.round((current / total) * 100),
    sectionName: p.module || '',
    questionsAnswered: current,
    totalQuestions: total,
    estimatedMinutesRemaining: Math.max(1, Math.round((total - current) * 0.3)),
  }
}

export const portalService = {
  getBranding(): Branding {
    return STUB_BRANDING
  },

  getLanguages(): Language[] {
    return STUB_LANGUAGES
  },

  getWelcomeTexts(): WelcomeTexts {
    return STUB_WELCOME
  },

  async getSessionInfo(token: string): Promise<SessionInfo> {
    const { data } = await api.get(`/screening/${token}/session`)
    return {
      token,
      patientName: '',
      patientEmail: '',
      language: 'en-CA',
      isCollateral: false,
      isOtpRequired: false,
      isVerified: true,
      consentRequired: false,
      consentGiven: false,
      expiresAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
      status: data.status === 'assigned' || data.status === 'in_progress' ? 'active'
        : data.status === 'completed' ? 'completed'
        : 'active',
      otherAssessmentsCount: 0,
      nextToken: data.next_token ?? null,
      chainComplete: data.chain_complete ?? false,
      queueToken: data.queue_token ?? null,
      queuePosition: data.queue_position ?? null,
      queueTotal: data.queue_total ?? null,
    }
  },

  async getQueueInfo(queueToken: string): Promise<QueueInfo> {
    const { data } = await api.get(`/screening/queue/${queueToken}`)
    return {
      queueId: data.queue_id,
      queueToken: data.queue_token,
      status: data.status,
      total: data.total ?? 0,
      position: data.position ?? null,
      currentSessionToken: data.current_session_token ?? null,
      chainComplete: data.chain_complete ?? false,
      items: (data.items ?? []).map((item: any) => ({
        position: item.position,
        assessmentCode: item.assessment_code,
        sessionId: item.session_id,
        sessionToken: item.session_token,
        status: item.status,
        source: item.source,
      })),
    }
  },

  async requestOtp(_token: string) {
    return {
      sentTo: '',
      expiresAt: null,
      resendAvailableAt: null,
      attemptsRemaining: 0,
      isLocked: false,
      lockedUntil: null,
    }
  },

  async verifyOtp(_token: string, _code: string) {
    return { success: true }
  },

  async setLanguage(_token: string, _language: string): Promise<void> {},

  async beginAssessment(token: string): Promise<{
    question: Question
    progress: ProgressState
    isComplete: boolean
    nextToken: string | null
    chainComplete: boolean
    queueToken: string | null
  }> {
    const { data } = await api.post(`/screening/${token}/begin`)
    if (data.complete) {
      return {
        question: { id: '', text: 'Assessment complete', type: 'single_choice', options: [], sectionName: 'Complete', required: false },
        progress: { percentage: 100, sectionName: 'Complete', questionsAnswered: 0, totalQuestions: 0, estimatedMinutesRemaining: 0 },
        isComplete: true,
        nextToken: data.next_token ?? null,
        chainComplete: data.chain_complete ?? false,
        queueToken: data.queue_token ?? null,
      }
    }
    return {
      question: mapApiQuestionToQuestion(data),
      progress: mapProgress(data),
      isComplete: false,
      nextToken: null,
      chainComplete: false,
      queueToken: data.queue_token ?? null,
    }
  },

  async loadQuestion(token: string, _questionIndex?: number): Promise<{ question: Question; progress: ProgressState }> {
    const { data } = await api.get(`/screening/${token}/question`)
    if (data.complete) {
      return {
        question: { id: '', text: 'Assessment complete', type: 'single_choice', options: [], sectionName: 'Complete', required: false },
        progress: { percentage: 100, sectionName: 'Complete', questionsAnswered: 0, totalQuestions: 0, estimatedMinutesRemaining: 0 },
      }
    }
    return {
      question: mapApiQuestionToQuestion(data),
      progress: mapProgress(data),
    }
  },

  async submitAnswer(token: string, questionId: string, answer: string | number): Promise<{
    question: Question
    progress: ProgressState
    isComplete: boolean
    breakOffered: boolean
    // When ``isComplete`` is true the backend has already auto-finalized
    // the session, so we forward the chain/queue hints it returned.
    // ``nextToken`` is the screening-session token of the very next
    // assessment in the same queue (or in a legacy non-queue chain),
    // ``queueToken`` is the patient's stable shareable URL token, and
    // ``chainComplete`` flips to true once the entire queue is drained.
    nextToken: string | null
    chainComplete: boolean
    queueToken: string | null
  }> {
    const { data } = await api.post(`/screening/${token}/answer`, {
      node_id: questionId,
      response_value: String(answer),
    })

    if (data.complete) {
      return {
        question: { id: '', text: 'Assessment complete', type: 'single_choice', options: [], sectionName: 'Complete', required: false },
        progress: { percentage: 100, sectionName: 'Complete', questionsAnswered: 0, totalQuestions: 0, estimatedMinutesRemaining: 0 },
        isComplete: true,
        breakOffered: false,
        nextToken: data.next_token ?? null,
        chainComplete: data.chain_complete ?? false,
        queueToken: data.queue_token ?? null,
      }
    }

    return {
      question: mapApiQuestionToQuestion(data),
      progress: mapProgress(data),
      isComplete: false,
      breakOffered: false,
      nextToken: null,
      chainComplete: false,
      queueToken: null,
    }
  },

  async completeAssessment(token: string): Promise<{
    nextToken: string | null
    chainComplete: boolean
    queueToken: string | null
  }> {
    const { data } = await api.post(`/screening/${token}/complete`)
    return {
      nextToken: data.next_token ?? null,
      chainComplete: data.chain_complete ?? false,
      queueToken: data.queue_token ?? null,
    }
  },

  async saveAndExit(token: string): Promise<SavedInfo> {
    const { data } = await api.post(`/screening/${token}/save`)
    return {
      sectionName: '',
      questionsCompleted: data.answered_count || 0,
      totalQuestions: 0,
      estimatedRemaining: 0,
      expiryDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toLocaleDateString(),
      resumeLink: `/a/${token}/assessment`,
      emailSent: false,
      patientEmail: '',
    }
  },

  getBreakInfo(): BreakInfo {
    return {
      title: 'Time for a Break?',
      message: 'You\'ve been working through the questionnaire for a while. Would you like to take a short break?',
      progressPct: 50,
      questionsAnswered: 0,
      totalQuestions: 0,
      estimatedRemaining: 10,
      footer: 'If you take a break: We\'ll send you an email with a link to resume later. Your progress is saved and you can return any time within 14 days.',
    }
  },
}
