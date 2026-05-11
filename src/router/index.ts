import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'landing',
    component: () => import('@/views/LandingView.vue'),
  },
  {
    path: '/a/:token',
    name: 'assessment-entry',
    component: () => import('@/views/WelcomeView.vue'),
  },
  {
    path: '/a/:token/language',
    name: 'language-select',
    component: () => import('@/views/LanguageSelectView.vue'),
  },
  {
    path: '/a/:token/welcome',
    name: 'welcome',
    component: () => import('@/views/WelcomeView.vue'),
  },
  {
    path: '/a/:token/assessment',
    name: 'assessment',
    component: () => import('@/views/AssessmentView.vue'),
  },
  {
    path: '/a/:token/break',
    name: 'break-offer',
    component: () => import('@/views/BreakOfferView.vue'),
  },
  {
    path: '/a/:token/saved',
    name: 'saved',
    component: () => import('@/views/SavedView.vue'),
  },
  {
    path: '/a/:token/complete',
    name: 'complete',
    component: () => import('@/views/CompleteView.vue'),
  },
  {
    path: '/q/:token',
    name: 'queue-landing',
    component: () => import('@/views/QueueLandingView.vue'),
  },
  {
    path: '/q/:token/complete',
    name: 'queue-complete',
    component: () => import('@/views/CompleteView.vue'),
  },
  {
    path: '/verify/:token',
    name: 'otp-verify',
    component: () => import('@/views/OtpVerifyView.vue'),
  },
  {
    path: '/complete',
    name: 'complete-global',
    component: () => import('@/views/CompleteView.vue'),
  },
  {
    path: '/expired',
    name: 'expired',
    component: () => import('@/views/ExpiredView.vue'),
  },
  {
    path: '/collateral/opt-out',
    name: 'collateral-optout',
    component: () => import('@/views/CollateralOptoutView.vue'),
  },
  {
    path: '/privacy',
    name: 'privacy',
    component: () => import('@/views/PrivacyView.vue'),
  },
  {
    path: '/terms',
    name: 'terms',
    component: () => import('@/views/TermsView.vue'),
  },
  {
    path: '/error',
    name: 'error',
    component: () => import('@/views/ErrorView.vue'),
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/',
  },
]

export const router = createRouter({
  history: createWebHistory(),
  routes,
})
