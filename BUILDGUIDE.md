# Patient Portal — Build Guide

> **App:** `portal/`
> **Stack:** Vue 3.5 (Composition API), TypeScript 5, Vite 7, Tailwind CSS 4, Pinia, Vue Router 4, VueUse
> **Purpose:** Patient-facing assessment app. Patients (and collateral respondents) access via tokenized links to complete structured clinical interviews. Minimal chrome, maximum accessibility, mobile-first.

---

## 1. Directory Structure

```
portal/src/
├── views/                    # Page-level components (one per route)
│   ├── LandingView.vue
│   ├── LanguageSelectView.vue
│   ├── WelcomeView.vue
│   ├── AssessmentView.vue    # The main SPA-like assessment (largest view)
│   ├── BreakOfferView.vue
│   ├── SavedView.vue
│   ├── CompleteView.vue
│   ├── OtpVerifyView.vue
│   ├── ExpiredView.vue
│   ├── CollateralOptoutView.vue
│   ├── PrivacyView.vue
│   ├── TermsView.vue
│   └── ErrorView.vue
├── components/
│   ├── assessment/           # Assessment-specific components
│   │   ├── ProgressBar.vue
│   │   ├── QuestionCard.vue
│   │   ├── StatementContinue.vue
│   │   ├── ConversationInput.vue
│   │   ├── MultipleChoiceOptions.vue
│   │   ├── ModuleTree.vue
│   │   ├── DisorderChecklist.vue
│   │   ├── PriorAnswersPanel.vue
│   │   └── BreakTimer.vue
│   ├── layout/               # Shared layout elements
│   │   ├── PortalHeader.vue
│   │   ├── PortalFooter.vue
│   │   └── CrisisBox.vue
│   └── feedback/             # Feedback and status components
│       ├── SafetyOverlay.vue
│       ├── HelpModal.vue
│       ├── SessionExpiryBanner.vue
│       ├── OfflineBanner.vue
│       ├── SharedDeviceBanner.vue
│       ├── OtherAssessmentsBanner.vue
│       ├── FloatingHelpButton.vue
│       ├── OtpInput.vue
│       ├── LoadingSpinner.vue
│       ├── ConsentCheckbox.vue
│       └── InlineError.vue
├── composables/
│   ├── usePortalSession.ts
│   ├── useAssessmentFlow.ts
│   ├── useProgress.ts
│   ├── useOtp.ts
│   └── useBranding.ts
├── stores/
│   ├── sessionStore.ts
│   └── uiStore.ts
├── services/
│   ├── api.ts                # Shared HTTP client
│   └── portalService.ts      # Portal API calls
├── types/
│   ├── portal.ts
│   ├── assessment.ts
│   └── common.ts
├── router/
│   └── index.ts
├── styles/
│   └── main.css
├── App.vue
└── main.ts
```

---

## 2. Views

### `LandingView.vue`
- **Source:** `patient_portal/templates/landing.html`
- **Route:** `/`
- **UI:** Marketing-style landing page. Centered card with:
  - Organization logo (from branding).
  - "Welcome" heading.
  - Instructional text telling users to use their full assessment URL (they shouldn't be here without a token).
  - Footer with clinical disclaimer, Privacy link, Terms link.
- **Data:** `useBranding()` composable for logo/product name/company name.
- **No API calls** — this is a static page.

### `LanguageSelectView.vue`
- **Source:** `patient_portal/templates/language_select.html`
- **Route:** `/a/:token/language`
- **UI:** Language picker — radio button list of available languages:
  - English (Canada) — `en-CA`
  - Français (Canada) — `fr-CA`
  - English (US) — `en-US`
  - Español — `es`
  - (Chinese `zh-CN` commented out for Phase 2)
  - Circular "Continue →" submit button.
  - Selected radio gets `.selected` visual styling.
- **Interactions:** Select language → highlight. Submit → `portalService.setLanguage(token, language)` → navigate to welcome.
- **Data:** Token from route params. `suggestedLanguage` from API (browser language detection).

### `WelcomeView.vue`
- **Source:** `patient_portal/templates/welcome.html`
- **Route:** `/a/:token/welcome` (also `/a/:token` initially redirects here)
- **UI:** Pre-assessment welcome screen:
  - Logo.
  - Localized welcome copy (title, description, estimated duration) — all text from `welcomeTexts` API response.
  - Privacy summary with expandable `<details>` section for full privacy info.
  - "Before you begin" bullet list (tips for completing assessment).
  - Technical help + crisis help section.
  - Optional "Other assessments available" info banner (if `otherAssessmentsCount > 0`).
  - **"Begin Assessment"** button — large, prominent.
  - Optional explicit consent checkbox (when `explicitConsentRequired` is true): "I have read and agree to the privacy policy".
  - Footer disclaimers.
  - **Floating red crisis help button** (? icon → `tel:` link for crisis hotline).
  - `html lang` attribute set dynamically from selected language.
- **Interactions:** Begin → `portalService.beginAssessment(token)` → navigate to assessment. Consent checkbox must be checked if required.
- **Data:** `portalService.getSessionMeta(token)` → welcome texts, consent config, branding, crisis resources.

### `AssessmentView.vue`
- **Source:** `patient_portal/templates/assessment.html` (LARGEST template — large inline `<script>`)
- **Route:** `/a/:token/assessment`
- **UI:** This is the primary view. Mobile-first, SPA-like behavior within the portal:
  - **Header:** Organization logo.
  - **Banners (conditionally shown):**
    - **Offline banner:** "Connection lost… Your answers are saved. Retry" — shown when network drops.
    - **Session expiry banner:** Warning when session is about to expire (30-min inactivity timeout). `aria-live="polite"`.
    - **Other assessments banner:** Info about additional available assessments.
    - **Shared device banner:** 🔒 "Using a shared device?" with acknowledge/dismiss button. Stored in `sessionStorage`.
  - **Progress area:**
    - Percentage label (e.g., "42%").
    - Section name (Introduction / Initial Screening / Assessment) — localized.
    - Estimated time remaining ("~8 min remaining" or "Almost done!").
    - 4px progress bar fill.
  - **Module tree sidebar** (clinician mode only, behind feature flag):
    - Toggle "≡ Modules" button.
    - Sidebar with domain rows showing progress. Click to jump via `/api/answer/:token/jump`.
    - Scrim overlay on mobile.
  - **Question card area:**
    - Loading spinner while fetching question.
    - **Statement type:** Text display with single "Continue" button (no Back/Next).
    - **Conversation type:** Free-text `<textarea>` with optional Web Speech API microphone button (continuous recognition, `en-US`). Next enabled when non-empty.
    - **Choice type:** Full-width option buttons with radio-style indicators. Each option from API `question.options` (`value`/`label`).
  - **Prior answers panel** (clinician mode + prior data):
    - "Patient responses" collapsible panel.
    - Shows prior answers from patient assessment for clinician review.
    - "Skip — use patient answer" vs "Re-ask" options.
  - **Disorder checklist** (when `interviewConfigMode === 'disorder_checklist'`):
    - Per-criterion rows with Met / Not Met / Unclear radio buttons.
    - "Complete Checklist" submit button.
    - Prior patient answer pills.
  - **Navigation:** Back button (left) + Next button (right). Next shows "Saving…" while posting. Statement questions hide navigation row.
  - **Safety protocol overlay:** Full-screen modal (`role="dialog"`, `aria-modal="true"`) with crisis resources (hotline, text line) and "Continue assessment" / "Close" buttons. Triggered when API returns `safety_flag: true`.
  - **Help modal:** Triggered by floating "?" button. Contains: crisis box, technical help text, session idle timeout explanation. Closes on backdrop click or Escape.
  - **Footer:** Minimal.
  - **Floating "?" help button:** Fixed position, opens help modal.
- **Interactions:**
  - `loadQuestion()` → `GET /portal/session/:token/question`.
  - Submit answer → `POST /portal/session/:token/answer` → auto-loads next question.
  - Back → `POST /portal/session/:token/back`.
  - Jump (module tree) → `POST /portal/session/:token/jump`.
  - Offer break → auto-POST triggers server-driven break → navigate to BreakOfferView.
  - Complete → `POST /portal/session/:token/complete` → navigate to CompleteView.
  - Safety flag → show overlay immediately.
  - Session expiry → disable navigation, show critical banner.
  - Speech recognition → `webkitSpeechRecognition` API for voice-to-text in conversation mode.
- **Data:** `useAssessmentFlow(token)` composable orchestrates the full question/answer cycle. `useProgress(token)` tracks completion. `sessionStore` holds current question, answers, coverage.
- **Components used:** `ProgressBar`, `QuestionCard`, `StatementContinue`, `ConversationInput`, `MultipleChoiceOptions`, `ModuleTree`, `DisorderChecklist`, `PriorAnswersPanel`, `SafetyOverlay`, `HelpModal`, `SessionExpiryBanner`, `OfflineBanner`, `SharedDeviceBanner`, `OtherAssessmentsBanner`, `FloatingHelpButton`, `LoadingSpinner`.

### `BreakOfferView.vue`
- **Source:** `patient_portal/templates/break_offer.html`
- **Route:** `/a/:token/break`
- **UI:**
  - Success/checkmark icon.
  - Break title and message (localized — e.g., "Great progress!").
  - Progress summary box: percentage completed, questions answered out of total, estimated time remaining.
  - Two action buttons:
    - **"Continue now"** → `POST /portal/session/:token/decline-break` → back to assessment.
    - **"Take a break"** → `POST /portal/session/:token/accept-break` → navigate to SavedView.
  - Break footer note (localized).
- **Data:** `breakTitle`, `breakMessage`, `breakFooter`, `progressPct`, `questionsAnswered`, `totalQuestions`, `estimatedRemaining` — from route state or API.

### `SavedView.vue`
- **Source:** `patient_portal/templates/saved.html`
- **Route:** `/a/:token/saved`
- **UI:**
  - Logo, success icon.
  - "Your progress has been saved" heading.
  - Copy about 14-day resume window.
  - Optional "Email confirmation sent to [email]" line (if `emailSent` is true).
  - Progress summary: section name, questions completed out of total, estimated remaining time, expiry date.
  - **"Resume Assessment"** link/button → navigates back to `/a/:token`.
  - Crisis help box.
  - Floating crisis help button.
- **Data:** `emailSent`, `patientEmail`, `sectionName`, `questionsCompleted`, `totalQuestions`, `estimatedRemaining`, `expiryDate`, `resumeLink`.

### `CompleteView.vue`
- **Source:** `patient_portal/templates/complete.html`
- **Route:** `/a/:token/complete` or `/complete`
- **UI:**
  - Success icon.
  - Heading varies by respondent type:
    - Patient: "Thank you for completing your assessment."
    - Collateral: "Thank you for sharing your perspective."
  - "What happens next" section — explanation that clinician will review results.
  - Privacy reminder bullet list.
  - Crisis help box (hotline name + number, text line name + number).
  - Footer.
- **Data:** `crisis` resources, `isCollateral` flag.

### `OtpVerifyView.vue`
- **Source:** `patient_portal/templates/verify_otp.html`
- **Route:** `/verify/:token`
- **UI:**
  - Logo.
  - "Enter verification code" heading.
  - **6 individual digit input boxes** — auto-advance on input, paste support (handles full 6-digit paste), backspace moves to previous.
  - Verify button.
  - Resend link with cooldown timer ("Resend in 45s").
  - **State-dependent views:**
    - **Default:** Code input + verify button.
    - **Locked:** "Too many attempts" message with retry timer.
    - **Expired:** "Code expired" message with resend button.
    - **Success:** Green check + "Verified!" + auto-redirect to `/a/:token` (1.5s delay).
  - Help `<details>` section (where to find the code, etc.).
  - Footer.
- **Interactions:**
  - Auto-request OTP on page load → `POST /portal/verify/:token/request`.
  - Verify → `POST /portal/verify/:token/verify` with code.
  - Resend → `POST /portal/verify/:token/request` (with cooldown).
  - Shake animation on error.
- **Data:** `useOtp(token)` composable.
- **Components used:** `OtpInput`, `LoadingSpinner`.

### `ExpiredView.vue`
- **Source:** `patient_portal/templates/portal_expired.html`
- **Route:** `/expired`
- **UI:** Minimal centered layout:
  - "This link has expired" heading.
  - Contact your healthcare provider text.
  - Crisis numbers (Canada-focused).
  - Company name in footer copyright.
- **Data:** Branding only.

### `CollateralOptoutView.vue`
- **Source:** `patient_portal/templates/collateral_optout.html`
- **Route:** `/collateral/opt-out` (query param `?token=`)
- **UI:** Minimal centered card:
  - Title (e.g., "You've been opted out" or "Spam reported").
  - Message (varies based on opt-out vs spam-report result).
  - Company footer.
- **Interactions:** On mount, if query param `token` present, calls opt-out or spam-report API. Displays result.
- **Data:** Title and message from API response or route query.

### `PrivacyView.vue`
- **Source:** Inline HTML in `patient_portal/app.py` (`privacy_page` function)
- **Route:** `/privacy`
- **UI:** Full privacy policy page. Static content with styled headings, paragraphs, lists. Back link to `/`. Google Fonts (IBM Plex Sans).

### `TermsView.vue`
- **Source:** Inline HTML in `patient_portal/app.py` (`terms_page` function)
- **Route:** `/terms`
- **UI:** Full terms of service page. Static content. Same styling as Privacy. Back link to `/`.

### `ErrorView.vue`
- **Source:** `patient_portal/templates/error.html`
- **Route:** `/error` (also navigated to programmatically on errors)
- **UI:** Error display with reason-dependent content:
  - **`expired`:** "This assessment link has expired." Contact provider text.
  - **`already_completed`:** "This assessment has already been completed."
  - **`revoked`:** "This assessment invitation has been revoked."
  - **`invalid_token`:** "This link is invalid."
  - **`invalid_or_expired`:** "This link is invalid or has expired."
  - **`not_found`:** "Assessment not found."
  - **`rate_limit`:** "Too many requests. Please try again later."
  - **Default/catch-all:** "Something went wrong" with generic message.
  - Crisis help box on all variants.
- **Data:** `reason` from route query param or navigation state.

---

## 3. Components

### 3.1 Assessment Components (`components/assessment/`)

| Component | Props | Events | Description |
|-----------|-------|--------|-------------|
| `ProgressBar.vue` | `percent: number`, `sectionName: string`, `estimatedMinutes?: number` | — | Horizontal progress bar (4px fill), percentage label, section name (localized), time estimate ("~8 min remaining" or "Almost done!" when > 90%). |
| `QuestionCard.vue` | `question: Question`, `loading: boolean` | — | Wrapper card for the current question. Shows loading spinner while fetching. Renders question text. Delegates to answer-type sub-components via slots or dynamic component. |
| `StatementContinue.vue` | `text: string` | `@continue` | Statement display with single "Continue" button. No Back/Next row. Used for informational screens within the assessment flow. |
| `ConversationInput.vue` | `modelValue: string`, `language: string` | `@update:modelValue`, `@submit` | Textarea for free-text answers. Optional microphone button using Web Speech API (`webkitSpeechRecognition`, continuous recognition). Mic icon toggles recording state. Language param sets recognition language. Next button enabled when non-empty. |
| `MultipleChoiceOptions.vue` | `options: Option[]`, `modelValue?: string` | `@update:modelValue` | Full-width option buttons with radio-style circle indicators. Single selection. Selected option highlighted. Options from API `question.options` array. |
| `ModuleTree.vue` | `modules: Module[]`, `currentModule?: string`, `open: boolean` | `@jump(moduleId)`, `@toggle` | Slide-in sidebar (mobile: overlay with scrim, desktop: fixed sidebar). Toggle button "≡ Modules". Module rows showing name + progress. Click to jump to module. |
| `DisorderChecklist.vue` | `criteria: Criterion[]`, `priorAnswers?: PriorAnswer[]` | `@complete(results)` | Per-criterion rows with Met / Not Met / Unclear radio buttons. Prior patient answer pills shown beside each criterion. "Complete Checklist" submit button. Used in `disorder_checklist` interview mode. |
| `PriorAnswersPanel.vue` | `answers: PriorAnswer[]`, `open: boolean` | `@toggle`, `@skip`, `@reask` | Collapsible panel showing prior patient answers for clinician review. Each answer: question text + patient response. "Skip — use patient answer" and "Re-ask" action buttons. Toggles on Enter/Space for keyboard accessibility. |
| `BreakTimer.vue` | `estimatedMinutes: number` | — | Shows estimated remaining time. Used in break offer context. |

### 3.2 Layout Components (`components/layout/`)

| Component | Props | Events | Description |
|-----------|-------|--------|-------------|
| `PortalHeader.vue` | `logoUrl?: string` | — | Minimal header: organization logo (centered or left-aligned). No navigation — patients don't navigate, they flow. |
| `PortalFooter.vue` | `companyName: string`, `showDisclaimer: boolean` | — | Footer with clinical disclaimer text, Privacy link, Terms link, copyright with company name. |
| `CrisisBox.vue` | `crisis: CrisisResources` | — | Crisis help section: hotline name + number (linked as `tel:`), text line name + number. Used in welcome, complete, saved, error, help modal. Color-accented box. |

### 3.3 Feedback Components (`components/feedback/`)

| Component | Props | Events | Description |
|-----------|-------|--------|-------------|
| `SafetyOverlay.vue` | `open: boolean`, `crisis: CrisisResources` | `@continue`, `@close` | Full-screen modal overlay (`role="dialog"`, `aria-modal="true"`). Crisis resources prominently displayed. Two buttons: "Continue assessment" → `@continue` (resumes flow), "Close" → `@close` (navigates to `/`). Highest z-index. Cannot be dismissed by backdrop click. |
| `HelpModal.vue` | `open: boolean`, `crisis: CrisisResources`, `sessionText?: string` | `@close` | Modal with crisis box, technical help text, session idle timeout explanation. Closes on backdrop click, Escape key, or close button. |
| `SessionExpiryBanner.vue` | `expiresAt: string`, `lastActivity: string` | `@refresh` | Warning banner when session approaches 30-minute inactivity timeout. `aria-live="polite"`. Counts down. "Refresh" action to extend. |
| `OfflineBanner.vue` | `online: boolean` | `@retry` | "Connection lost… Your answers are saved. Retry" banner. Shown when `navigator.onLine` is false or API calls fail. Uses `useOnline()` from VueUse. |
| `SharedDeviceBanner.vue` | — | `@dismiss` | 🔒 "Using a shared or public device?" info banner with privacy tips and acknowledge button. Dismiss stored in `sessionStorage` so it doesn't re-appear in same tab. |
| `OtherAssessmentsBanner.vue` | `count: number` | — | Info banner: "You have [N] other assessment(s) available." Shown when patient has multiple pending assessments. |
| `FloatingHelpButton.vue` | — | `@click` | Fixed-position "?" button (bottom-right). Opens help modal. Also serves as crisis hotline quick-dial on mobile (`tel:` link). Red accent color. |
| `OtpInput.vue` | `length: number`, `modelValue: string` | `@update:modelValue`, `@complete` | N individual digit input boxes (default 6). Auto-advance on input. Paste support (handles full code paste). Backspace moves to previous box. Shake animation on error. Enter key triggers verify. |
| `LoadingSpinner.vue` | `size?: 'sm' \| 'md' \| 'lg'` | — | CSS spinner for loading states. |
| `ConsentCheckbox.vue` | `modelValue: boolean`, `label: string` | `@update:modelValue` | Checkbox with label text. Used on welcome page when explicit consent is required. Blocks "Begin" button until checked. |
| `InlineError.vue` | `reason: string` | `@retry` | Replaces question card on error. Shows icon + error message + "Try Again" button. Reason-specific messages for `expired`, `already_completed`, `invalid_token`, `connection`, `default`. |

---

## 4. Composables

### `usePortalSession(token: string)`
```typescript
returns {
  session: Ref<PortalSession | null>
  meta: Ref<SessionMeta | null>
  status: Ref<SessionStatus>
  isLoading: Ref<boolean>
  error: Ref<string | null>
  language: Ref<string>
  isCollateral: Ref<boolean>
  isExpired: ComputedRef<boolean>
  load(): Promise<void>            // GET /portal/session/:token
  loadMeta(): Promise<void>        // GET /portal/session/:token/meta
  setLanguage(lang: string): Promise<void>
  begin(): Promise<void>           // POST begin assessment
}
```
Orchestrates session lifecycle. Checks session status on load — redirects to appropriate view (expired → `/expired`, completed → `/complete`, OTP required → `/verify/:token`).

### `useAssessmentFlow(token: string)`
```typescript
returns {
  question: Ref<Question | null>
  isLoading: Ref<boolean>
  error: Ref<string | null>
  safetyFlag: Ref<boolean>
  isSubmitting: Ref<boolean>
  isComplete: Ref<boolean>
  interviewMode: Ref<string>

  loadQuestion(): Promise<void>          // GET /portal/session/:token/question
  submitAnswer(answer: string | string[]): Promise<void>  // POST /portal/session/:token/answer
  goBack(): Promise<void>               // POST /portal/session/:token/back
  jumpToModule(moduleId: string): Promise<void>  // POST jump
  complete(): Promise<void>             // POST /portal/session/:token/complete
  getModuleTree(): Promise<Module[]>    // GET /portal/session/:token/module-tree
  getPriorAnswers(): Promise<PriorAnswer[]>
}
```
Core assessment orchestration. Handles question loading, answer submission, navigation, safety flag detection, break offers, and completion. Auto-advances to next question after answer.

### `useProgress(token: string)`
```typescript
returns {
  percent: ComputedRef<number>
  sectionName: ComputedRef<string>
  estimatedMinutes: ComputedRef<number>
  questionsAnswered: Ref<number>
  totalQuestions: Ref<number>
  refresh(): Promise<void>    // GET /portal/session/:token/progress
}
```
Polls or refreshes progress data. Computes section name from progress percentage (introduction < 10%, initial_screening < 30%, assessment >= 30%).

### `useOtp(token: string)`
```typescript
returns {
  status: Ref<'idle' | 'pending' | 'locked' | 'expired' | 'success'>
  isVerifying: Ref<boolean>
  error: Ref<string | null>
  cooldownSeconds: Ref<number>
  lockSeconds: Ref<number>

  request(): Promise<void>    // POST /portal/verify/:token/request
  verify(code: string): Promise<void>  // POST /portal/verify/:token/verify
  resend(): Promise<void>
}
```
OTP flow management. Auto-requests on mount. Handles cooldown timer for resend, lock timer for too many attempts, expiry state.

### `useBranding()`
```typescript
returns {
  logoUrl: ComputedRef<string>
  productName: ComputedRef<string>
  companyName: ComputedRef<string>
  faviconUrl: ComputedRef<string | undefined>
}
```
Reads branding from session meta or environment config. Defaults to Neoptio logo. Updates `<link rel="icon">` dynamically if custom favicon provided.

---

## 5. Stores (Pinia)

### `useSessionStore`
```typescript
// stores/sessionStore.ts
state: {
  token: string | null
  session: PortalSession | null
  meta: SessionMeta | null
  language: string
  isCollateral: boolean
  welcomeShown: boolean
  otpVerified: boolean
  consentGiven: boolean
  currentQuestion: Question | null
  progress: { percent: number; questionsAnswered: number; totalQuestions: number; section: string; estimatedMinutes: number }
  safetyFlag: boolean
}
actions: {
  setToken(token)
  setSession(session)
  setMeta(meta)
  setLanguage(lang)
  setWelcomeShown()
  setOtpVerified()
  setConsentGiven()
  setQuestion(q)
  updateProgress(progress)
  setSafetyFlag(flag)
  clear()
}
persist: { paths: ['token', 'language', 'welcomeShown', 'otpVerified', 'consentGiven'] }
```

### `useUiStore`
```typescript
// stores/uiStore.ts
state: {
  helpModalOpen: boolean
  safetyOverlayOpen: boolean
  moduleTreeOpen: boolean
  sharedDeviceDismissed: boolean  // sessionStorage only
  online: boolean
}
actions: {
  toggleHelp()
  showSafetyOverlay()
  hideSafetyOverlay()
  toggleModuleTree()
  dismissSharedDevice()
  setOnline(status)
}
// No persistence (or sessionStorage for sharedDeviceDismissed)
```

---

## 6. Services

### `services/api.ts` (shared HTTP client)
```typescript
// Configured axios instance
// - baseURL from VITE_PORTAL_API_BASE_URL
// - No Authorization header (portal uses token-based session, not JWT)
// - Error interceptor → navigates to /error with reason
// - Retry logic for transient failures
```

### `services/portalService.ts`

| Function | Method | Endpoint | Description |
|----------|--------|----------|-------------|
| `getSession(token)` | GET | `/portal/session/:token` | Get session status and basic info |
| `getSessionMeta(token)` | GET | `/portal/session/:token/meta` | Get session metadata (branding, welcome texts, crisis, consent config, language) |
| `setLanguage(token, lang)` | POST | `/portal/session/:token/set-language` | Set interface language |
| `beginAssessment(token)` | POST | `/portal/session/:token/begin` | Begin assessment (marks welcome shown, optional consent) |
| `getQuestion(token)` | GET | `/portal/session/:token/question` | Get current question |
| `submitAnswer(token, answer)` | POST | `/portal/session/:token/answer` | Submit answer, returns next question or break offer or completion |
| `goBack(token)` | POST | `/portal/session/:token/back` | Go to previous question |
| `jumpToModule(token, moduleId)` | POST | `/portal/session/:token/jump` | Jump to specific module (clinician mode) |
| `complete(token)` | POST | `/portal/session/:token/complete` | Complete assessment |
| `getProgress(token)` | GET | `/portal/session/:token/progress` | Get completion progress |
| `getModuleTree(token)` | GET | `/portal/session/:token/module-tree` | Get module tree (clinician mode) |
| `getPriorAnswers(token)` | GET | `/portal/session/:token/prior-answers` | Get prior patient answers (clinician mode) |
| `getChecklist(token)` | GET | `/portal/session/:token/checklist` | Get disorder checklist (clinician mode) |
| `saveAndExit(token)` | POST | `/portal/session/:token/save-and-exit` | Save progress and exit |
| `declineBreak(token)` | POST | `/portal/session/:token/decline-break` | Decline break offer, continue assessment |
| `acceptBreak(token)` | POST | `/portal/session/:token/accept-break` | Accept break, save progress |
| `requestOtp(token)` | POST | `/portal/verify/:token/request` | Request OTP code |
| `verifyOtp(token, code)` | POST | `/portal/verify/:token/verify` | Verify OTP code |
| `getOtpStatus(token)` | GET | `/portal/verify/:token/status` | Get OTP status (pending, locked, expired) |
| `optOut(token)` | POST | `/portal/collateral/opt-out` | Collateral opt-out |
| `reportSpam(token)` | POST | `/portal/collateral/spam-report` | Collateral spam report |

---

## 7. Types

### `types/common.ts`
```typescript
export type UUID = string
export interface ApiError { code: string; message: string; details?: Record<string, unknown> }
```

### `types/portal.ts`
```typescript
export type SessionStatus = 'pending' | 'in_progress' | 'completed' | 'expired' | 'revoked'

export interface PortalSession {
  id: UUID
  token: string
  status: SessionStatus
  interfaceLanguage?: string
  profileLanguage?: string
  safetyFlag: boolean
  expiresAt: string
  startedAt?: string
  completedAt?: string
  lastActivity?: string
}

export interface SessionMeta {
  language: string
  suggestedLanguage: string
  welcomeTexts: WelcomeTexts
  branding: Branding
  crisis: CrisisResources
  explicitConsentRequired: boolean
  otpRequired: boolean
  isCollateral: boolean
  otherAssessmentsCount: number
  interviewConfigMode?: string  // 'standard' | 'disorder_checklist'
  estimatedDuration?: number
}

export interface WelcomeTexts {
  title: string
  description: string
  privacySummary: string
  privacyDetail: string
  beforeYouBegin: string[]
  beginButton: string
}

export interface Branding {
  logoUrl: string
  productName: string
  companyName: string
  faviconUrl?: string
}

export interface CrisisResources {
  hotline: string
  hotlineName: string
  text: string
  textName: string
}

export interface UiStrings {
  next: string
  back: string
  saving: string
  loading: string
  enterResponse: string
  enterANumber: string
  almostDone: string
  minutesRemaining: string
  connectionLost: string
  retry: string
  sessionExpiring: string
  [key: string]: string
}

export interface BreakOffer {
  breakTitle: string
  breakMessage: string
  breakFooter: string
  progressPct: number
  questionsAnswered: number
  totalQuestions: number
  estimatedRemaining: number
}

export interface SavedState {
  emailSent: boolean
  patientEmail?: string
  sectionName: string
  questionsCompleted: number
  totalQuestions: number
  estimatedRemaining: number
  expiryDate: string
  resumeLink: string
}

export interface OtpState {
  status: 'idle' | 'pending' | 'locked' | 'expired' | 'success'
  cooldownSeconds: number
  lockSeconds: number
}
```

### `types/assessment.ts`
```typescript
export interface Question {
  id: string
  text: string
  responseType: 'statement' | 'conversation' | 'choice'
  options?: Option[]
  domain?: string
  level?: string
  moduleId?: string
  metadata?: Record<string, unknown>
}

export interface Option {
  value: string
  label: string
}

export interface Answer {
  questionId: string
  value: string | string[]
  timestamp: string
}

export interface AssessmentProgress {
  percent: number
  questionsAnswered: number
  totalQuestions: number
  section: string
  estimatedMinutes: number
}

export interface Module {
  id: string
  label: string
  progress: number
  questionCount: number
  answeredCount: number
  children?: Module[]
}

export interface Criterion {
  id: string
  code: string
  label: string
  status?: 'met' | 'not_met' | 'unclear'
}

export interface PriorAnswer {
  questionId: string
  questionText: string
  answer: string
  respondentType: string
}

export interface AnswerResponse {
  nextQuestion?: Question
  offerBreak?: boolean
  breakType?: string
  completed?: boolean
  safetyFlag?: boolean
}
```

---

## 8. Router

Full route table is defined in `src/router/index.ts` (already created). Key points:

- **No auth guard** — portal uses token-based access, not JWT authentication.
- **Token validation** happens in composables (`usePortalSession`), not in router guards.
- **Dynamic `<html lang>` attribute** — router `afterEach` updates document language based on session language.
- **Error redirect** — on invalid/expired tokens, composables navigate to `/error?reason=...` or `/expired`.

---

## 9. Accessibility Requirements

The portal serves patients including those with disabilities. These requirements must be met:

| Requirement | Implementation |
|-------------|---------------|
| **Keyboard navigation** | All interactive elements focusable and operable via keyboard. Tab order logical. Enter/Space activate buttons. Escape closes modals. |
| **Screen reader support** | `aria-label`, `aria-live` regions for dynamic content (progress, banners), `role="dialog"` + `aria-modal` for overlays, semantic HTML headings. |
| **Color contrast** | WCAG AA minimum (4.5:1 text, 3:1 large text). Crisis buttons use high-contrast red. |
| **Zoom support** | Remove `user-scalable=no` from old system. Allow browser zoom. Use relative units (`rem`, `em`). |
| **Focus management** | Focus moves to question card after answer submission. Focus trapped in modals. Focus returns to trigger on modal close. |
| **Motion sensitivity** | Respect `prefers-reduced-motion`. Skip animations when set. |
| **Touch targets** | Minimum 44x44px touch targets for mobile. Full-width option buttons already satisfy this. |

---

## 10. Multi-Language Support

| Language | Code | Status |
|----------|------|--------|
| English (Canada) | `en-CA` | Active |
| Français (Canada) | `fr-CA` | Active |
| English (US) | `en-US` | Active |
| Español | `es` | Active |
| 中文 (Chinese) | `zh-CN` | Phase 2 |

All user-facing strings come from the API via `uiStrings` and `welcomeTexts`. The portal itself has minimal hardcoded text. The `<html lang>` attribute is set dynamically. Speech recognition language matches the session language where supported.

---

## 11. Build Order

Build within this app in this sequence:

1. **Scaffold:** `main.ts`, `App.vue`, router, Tailwind — app boots and routes work.
2. **Layout + feedback primitives:** `PortalHeader`, `PortalFooter`, `CrisisBox`, `LoadingSpinner`, `FloatingHelpButton`, `HelpModal` — chrome is visible on every page.
3. **Landing + static pages:** `LandingView`, `PrivacyView`, `TermsView`, `ExpiredView`, `ErrorView` — simple pages that don't need API.
4. **Session flow:** `sessionStore`, `usePortalSession`, `useBranding`, `portalService` — session loading and validation works.
5. **Welcome flow:** `LanguageSelectView`, `WelcomeView`, `ConsentCheckbox`, `OtherAssessmentsBanner` — pre-assessment flow complete.
6. **OTP flow:** `OtpVerifyView`, `OtpInput`, `useOtp` — verification flow works.
7. **Assessment core:** `AssessmentView`, `ProgressBar`, `QuestionCard`, `MultipleChoiceOptions`, `StatementContinue`, `ConversationInput`, `useAssessmentFlow`, `useProgress`, `assessmentStore` — the main Q&A loop works.
8. **Assessment extras:** `ModuleTree`, `DisorderChecklist`, `PriorAnswersPanel`, `SafetyOverlay`, `SessionExpiryBanner`, `OfflineBanner`, `SharedDeviceBanner`, `InlineError` — advanced features and error handling.
9. **Break + save flow:** `BreakOfferView`, `SavedView`, `BreakTimer` — break/save/resume works.
10. **Completion + collateral:** `CompleteView`, `CollateralOptoutView` — end-of-flow pages.
