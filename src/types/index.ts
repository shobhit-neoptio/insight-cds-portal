export interface SessionInfo {
  token: string
  patientName: string
  patientEmail: string
  language: string
  isCollateral: boolean
  isOtpRequired: boolean
  isVerified: boolean
  consentRequired: boolean
  consentGiven: boolean
  expiresAt: string
  status: 'active' | 'completed' | 'expired' | 'revoked' | 'saved'
  otherAssessmentsCount: number
  // When the patient revisits a closed token URL but another follow-up
  // assessment in the same task chain is still open, the backend hands
  // us its token so we can redirect transparently. ``chainComplete`` is
  // true when the whole chain has been answered and there is nothing
  // else to do.
  nextToken: string | null
  chainComplete: boolean
  // Queue context — populated when this session belongs to a
  // clinician-curated assessment queue (the ``/q/<token>`` flow).
  queueToken: string | null
  queuePosition: number | null
  queueTotal: number | null
}

export interface QueueItem {
  position: number
  assessmentCode: string
  sessionId: string
  sessionToken: string
  status: string
  source: string
}

export interface QueueInfo {
  queueId: string
  queueToken: string
  status: string
  total: number
  position: number | null
  currentSessionToken: string | null
  chainComplete: boolean
  items: QueueItem[]
}

export interface Question {
  id: string
  text: string
  type: 'single_choice' | 'multi_choice' | 'text' | 'scale' | 'statement' | 'integer'
  options: QuestionOption[]
  sectionName: string
  moduleId?: string
  required: boolean
}

export interface QuestionOption {
  id: string
  text: string
  value: number | string
}

export interface Answer {
  questionId: string
  value: string | number | string[]
  timestamp: string
}

export interface ProgressState {
  percentage: number
  sectionName: string
  questionsAnswered: number
  totalQuestions: number
  estimatedMinutesRemaining: number
}

export interface OtpState {
  sentTo: string
  expiresAt: string | null
  resendAvailableAt: string | null
  attemptsRemaining: number
  isLocked: boolean
  lockedUntil: string | null
}

export interface Branding {
  logoUrl: string
  productName: string
  companyName: string
  crisisHotline: string
  crisisHotlineName: string
  crisisText: string
  crisisTextName: string
}

export interface WelcomeTexts {
  title: string
  introParagraph1: string
  introParagraph2: string
  privacyHeader: string
  privacyStatement: string
  readPrivacyNotice: string
  privacyDetails1: string
  privacyDetails2: string
  beforeBeginHeader: string
  beforeBeginItems: string[]
  needHelpHeader: string
  technicalSupport: string
  crisisSupport: string
  consentCheckbox: string
  beginButton: string
}

export interface BreakInfo {
  title: string
  message: string
  progressPct: number
  questionsAnswered: number
  totalQuestions: number
  estimatedRemaining: number
  footer: string
}

export interface SavedInfo {
  sectionName: string
  questionsCompleted: number
  totalQuestions: number
  estimatedRemaining: number
  expiryDate: string
  resumeLink: string | null
  emailSent: boolean
  patientEmail: string
}

export interface ErrorReason {
  type: 'expired' | 'already_completed' | 'revoked' | 'invalid_token' | 'invalid_or_expired' | 'not_found' | 'rate_limit' | 'unknown'
  message?: string
}

export type Language = {
  code: string
  name: string
}
