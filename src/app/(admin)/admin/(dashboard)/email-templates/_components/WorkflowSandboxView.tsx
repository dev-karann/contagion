'use client'

import React, { useState, useEffect, useTransition, useMemo } from 'react'
import {
  Sparkles,
  UserCheck,
  UserPlus,
  Play,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Clock,
  Send,
  Mail,
  Zap,
  ShieldCheck,
  FileCheck,
  Video,
  Award,
  Calendar,
  XCircle,
  ExternalLink,
  ChevronDown,
  Info,
  Check,
  RefreshCw,
  Search,
  Loader2,
} from 'lucide-react'
import {
  TestStudentDossier,
  TriggerExecutionResult,
  getTestCandidateAction,
  createOrResetTestCandidateAction,
  setTestCandidatePresetStateAction,
  fireJourneyTriggerTestAction,
  listExistingApplicantsAction,
  toggleCandidateCardAction,
  setCandidateCardsAction,
} from '@/app/(admin)/admin/_actions/workflowTestActions'

export const DEEP_DIVE_CARDS = [
  { id: 'programme', number: '01', title: "What you'll learn and build", route: '/account/programme' },
  { id: 'studio', number: '02', title: 'How the studio works', route: '/account/studio' },
  { id: 'selection', number: '03', title: 'How selection works', route: '/account/selection' },
  { id: 'fees', number: '04', title: 'Your fee and scholarship', route: '/account/fees' },
  { id: 'credits', number: '05', title: 'Earn credits', route: '/account/credits' },
] as const

export const PRESET_STEPS = [
  { id: 'registered', num: 1, label: '1. New Signup' },
  { id: 'verified_unread_cards', num: 2, label: '2. Cards Idle (48h)' },
  { id: 'cards_read', num: 3, label: '3. Cards 5/5 Read' },
  { id: 'assessment_draft_step8', num: 4, label: '4. Assessment Step 8 Draft' },
  { id: 'assessment_video_missing', num: 5, label: '5. Video Missing' },
  { id: 'assessment_submitted', num: 6, label: '6. Assessment Submitted (+₹4k)' },
  { id: 'selected_offer', num: 7, label: '7. Selected (Offer Extended)' },
  { id: 'on_hold', num: 8, label: '8. On Hold' },
  { id: 'session_booked', num: 9, label: '9. Saturday Booked' },
  { id: 'session_attended', num: 10, label: '10. Saturday Attended' },
] as const

export function getCandidatePresetLevel(d: TestStudentDossier | null): number {
  if (!d) return 0
  if (d.sessionBookingStatus === 'attended') return 10
  if (d.sessionBookingStatus === 'booked') return 9
  if (d.status === 'on_hold') return 8
  if (d.status === 'selected') return 7
  if (d.isAssessmentSubmitted || d.status === 'under_review') return 6
  if (d.assessmentStep >= 16 && !d.hasVideoUploaded) return 5
  if (d.assessmentStep > 0) return 4
  if (d.cardsExploredCount >= 5) return 3
  if (d.isVerified) return 2
  return 1
}

export function isPresetStepCompleted(
  presetNum: number,
  dossier: TestStudentDossier | null
): boolean {
  if (!dossier) return false
  if (presetNum === 1) return true
  if (presetNum === 2) return Boolean(dossier.isVerified)
  if (presetNum === 3) return dossier.cardsExploredCount >= 5
  if (presetNum === 4) return dossier.assessmentStep >= 8 || Boolean(dossier.isAssessmentSubmitted)
  if (presetNum === 5) return dossier.assessmentStep >= 16 || Boolean(dossier.isAssessmentSubmitted)
  if (presetNum === 6) return Boolean(dossier.isAssessmentSubmitted || dossier.status === 'under_review' || dossier.status === 'selected' || dossier.status === 'on_hold')
  if (presetNum === 7) return dossier.status === 'selected'
  if (presetNum === 8) return dossier.status === 'on_hold'
  if (presetNum === 9) return dossier.sessionBookingStatus === 'booked' || dossier.sessionBookingStatus === 'attended'
  if (presetNum === 10) return dossier.sessionBookingStatus === 'attended'
  return false
}

export function getCandidateCurrentPosition(dossier: TestStudentDossier | null) {
  if (!dossier) return null

  // Stage 1: Unverified
  if (!dossier.isVerified) {
    return {
      stageNumber: 1,
      stageName: 'Sign up & Registration',
      substep: 'Substep 1.2',
      title: 'Admissions Desk Verification Pending',
      description: 'Candidate registered with ₹2,000 credit bonus. Awaiting admissions verification to unlock portal access.',
      nextTriggerKey: 'app_unlocked',
      nextTriggerName: 'Account Verification & Access Unlocked',
    }
  }

  // Stage 2: Cards unread (< 5)
  if (dossier.cardsExploredCount < 5) {
    const pendingCount = 5 - dossier.cardsExploredCount
    return {
      stageNumber: 2,
      stageName: 'Five Foundational Cards',
      substep: 'Substep 2.1',
      title: `${dossier.cardsExploredCount} of 5 Cards Read (${pendingCount} Pending)`,
      description: 'Candidate verified and exploring the 5 foundational syllabus cards before beginning the adaptive assessment.',
      nextTriggerKey: 'intro_pending',
      nextTriggerName: 'Follow-up: 5 Deep-Dive Cards Unread',
    }
  }

  // Stage 3: Adaptive Assessment
  if (!dossier.isAssessmentSubmitted) {
    if (dossier.videoUploadFailed) {
      return {
        stageNumber: 3,
        stageName: 'Adaptive Assessment',
        substep: 'Substep 3.5',
        title: 'Video Upload Processing Failed',
        description: 'Assessment video response failed to upload. System is prompting candidate to retry or download video file.',
        nextTriggerKey: 'video_upload_error',
        nextTriggerName: 'Prompt: Re-upload Video Response',
      }
    }
    if (dossier.assessmentStep >= 16 && !dossier.hasVideoUploaded) {
      return {
        stageNumber: 3,
        stageName: 'Adaptive Assessment',
        substep: 'Substep 3.4',
        title: 'Questions Complete · Video Response Pending',
        description: 'All 16 written questions answered. Awaiting 2-minute webcam/phone video response.',
        nextTriggerKey: 'video_pending',
        nextTriggerName: 'Follow-up: Video Response Pending (24h)',
      }
    }
    if (dossier.assessmentStep > 0) {
      return {
        stageNumber: 3,
        stageName: 'Adaptive Assessment',
        substep: 'Substep 3.1',
        title: `Assessment Draft in Progress (Step ${dossier.assessmentStep} of 16)`,
        description: 'Candidate is actively working through the 16-step adaptive assessment. Draft is saved in database.',
        nextTriggerKey: 'incomplete_application',
        nextTriggerName: 'Follow-up: Assessment Incomplete (24h Reminder)',
      }
    }
    return {
      stageNumber: 3,
      stageName: 'Adaptive Assessment',
      substep: 'Stage 3 Entrance',
      title: '5 of 5 Cards Read · Ready to Start Assessment',
      description: 'Prerequisite completed! Candidate is ready to begin the 16-step assessment for +₹4,000 credit bonus.',
      nextTriggerKey: 'incomplete_application',
      nextTriggerName: 'Adaptive Assessment (Step 1)',
    }
  }

  // Stage 5: Saturday Readiness Sessions (if session status exists)
  if (dossier.sessionBookingStatus === 'attended') {
    return {
      stageNumber: 5,
      stageName: 'Saturday Readiness Sessions',
      substep: 'Substep 5.2',
      title: 'Saturday Studio Session Attended (+₹4,000 Credits)',
      description: 'Candidate attended the Pune studio session. Full milestone credits unlocked.',
      nextTriggerKey: 'session_post_attended',
      nextTriggerName: 'Session Attended (+₹4,000 Credits)',
    }
  }
  if (dossier.sessionBookingStatus === 'missed') {
    return {
      stageNumber: 5,
      stageName: 'Saturday Readiness Sessions',
      substep: 'Substep 5.3',
      title: 'Missed Saturday Studio Session',
      description: 'Candidate missed their scheduled Saturday session. Reschedule link available.',
      nextTriggerKey: 'session_post_missed',
      nextTriggerName: 'Missed Session / Reschedule Spot',
    }
  }
  if (dossier.sessionBookingStatus === 'booked') {
    return {
      stageNumber: 5,
      stageName: 'Saturday Readiness Sessions',
      substep: 'Substep 5.1',
      title: 'Saturday Studio Spot Reserved',
      description: 'Candidate booked upcoming Saturday session. 24h reminder ready to dispatch.',
      nextTriggerKey: 'session_reminder_24h',
      nextTriggerName: 'Saturday Session: 24h Venue & Spot Reminder',
    }
  }

  // Stage 4: Admissions Evaluation
  if (dossier.status === 'selected') {
    return {
      stageNumber: 4,
      stageName: 'Admissions Evaluation',
      substep: 'Substep 4.2',
      title: 'Admissions Decision: Selected (Offer Extended)',
      description: 'Candidate admitted to the 12-seat pod. Launch offer fee and seat reservation active.',
      nextTriggerKey: 'user_selection',
      nextTriggerName: 'Application Decision (Selected)',
    }
  }
  if (dossier.status === 'not_selected') {
    return {
      stageNumber: 4,
      stageName: 'Admissions Evaluation',
      substep: 'Substep 4.3',
      title: 'Admissions Decision: Cohort Cap Reached (Not Selected)',
      description: 'Admissions finalized due to cohort capacity limit. Candidate informed.',
      nextTriggerKey: 'user_not_selection',
      nextTriggerName: 'Application Decision (Not Selected)',
    }
  }
  if (dossier.status === 'on_hold') {
    return {
      stageNumber: 4,
      stageName: 'Admissions Evaluation',
      substep: 'Substep 4.1',
      title: 'Admissions Evaluation: On Hold',
      description: 'Application under faculty review or waitlist deliberation for next pod formation.',
      nextTriggerKey: 'on_hold',
      nextTriggerName: 'Application Status: On Hold',
    }
  }

  // Default Stage 4 Submitted
  return {
    stageNumber: 4,
    stageName: 'Admissions Evaluation',
    substep: 'Substep 4.1',
    title: 'Assessment Submitted · Under Faculty Review',
    description: 'Assessment completed with video response (+₹4,000 milestone bonus). Waiting for faculty evaluation.',
    nextTriggerKey: 'app_submitted',
    nextTriggerName: 'Assessment Received (+₹4,000 Credits)',
  }
}

interface WorkflowSandboxViewProps {
  defaultRecipientEmail?: string
}

interface StepTriggerDefinition {
  key: string
  name: string
  category: 'instant' | 'scheduled'
  stageNumber: number
  stageTitle: string
  substepTitle: string
  prerequisiteRule: string
  isSatisfied: (d: TestStudentDossier) => boolean
  autoPreset: Parameters<typeof setTestCandidatePresetStateAction>[0]['preset']
  defaultSubject: string
}

const STEP_TRIGGERS: StepTriggerDefinition[] = [
  // Stage 1: Signup & Verification
  {
    key: 'welcome',
    name: 'Welcome & ₹2,000 Credit Bonus',
    category: 'instant',
    stageNumber: 1,
    stageTitle: '1. Sign up & Registration',
    substepTitle: 'Substep 1.1: Registration Completed',
    prerequisiteRule: 'Candidate account exists with email and ₹2,000 welcome credit bonus.',
    isSatisfied: (d) => Boolean(d && d.id > 0),
    autoPreset: 'registered',
    defaultSubject: 'Welcome to Studio Incubator, {{first_name}} — ₹2,000 credit added to your portal',
  },
  {
    key: 'app_unlocked',
    name: 'Account Verification & Access Unlocked',
    category: 'instant',
    stageNumber: 1,
    stageTitle: '1. Sign up & Registration',
    substepTitle: 'Substep 1.2: Admissions Desk Verification',
    prerequisiteRule: 'Candidate is verified (isVerified = true). Sends login credentials.',
    isSatisfied: (d) => Boolean(d && d.isVerified),
    autoPreset: 'cards_read',
    defaultSubject: 'Your candidate portal is verified & credentials ready — Studio Incubator',
  },

  // Stage 2: 5 Deep-Dive Cards Exploration
  {
    key: 'intro_pending',
    name: 'Follow-up: 5 Deep-Dive Cards Unread',
    category: 'scheduled',
    stageNumber: 2,
    stageTitle: '2. Five Foundational Cards',
    substepTitle: 'Substep 2.1: Cards Inactivity (48h)',
    prerequisiteRule: 'Candidate verified, but has read fewer than 5 syllabus cards (cards < 5).',
    isSatisfied: (d) => Boolean(d && d.isVerified && d.cardsExploredCount < 5),
    autoPreset: 'verified_unread_cards',
    defaultSubject: 'Quick reminder: 5 short cards to prepare for your AI assessment',
  },

  // Stage 3: Adaptive Assessment Preparation & Drafts
  {
    key: 'incomplete_application',
    name: 'Follow-up: Assessment Incomplete (24h)',
    category: 'scheduled',
    stageNumber: 3,
    stageTitle: '3. Adaptive Assessment',
    substepTitle: 'Substep 3.1: Mid-Assessment Pause (24h)',
    prerequisiteRule: 'Assessment started (step > 0), but not yet submitted. Paused > 24h.',
    isSatisfied: (d) => Boolean(d && d.assessmentStep > 0 && d.assessmentStep < 16 && !d.isAssessmentSubmitted),
    autoPreset: 'assessment_draft_step8',
    defaultSubject: 'You’re halfway there, {{first_name}}: Finish your assessment to earn +₹4,000',
  },
  {
    key: 'incomplete_application_48h',
    name: 'Follow-up: Assessment Draft Reminder (48h)',
    category: 'scheduled',
    stageNumber: 3,
    stageTitle: '3. Adaptive Assessment',
    substepTitle: 'Substep 3.2: Mid-Assessment Pause (48h)',
    prerequisiteRule: 'Assessment draft saved and inactive for over 48 hours.',
    isSatisfied: (d) => Boolean(d && d.assessmentStep > 0 && d.assessmentStep < 16 && !d.isAssessmentSubmitted),
    autoPreset: 'assessment_draft_step8',
    defaultSubject: 'Reminder: Your assessment draft is waiting, {{first_name}} (+₹4,000 credit bonus)',
  },
  {
    key: 'incomplete_application_72h',
    name: 'Follow-up: Final Assessment Nudge (72h)',
    category: 'scheduled',
    stageNumber: 3,
    stageTitle: '3. Adaptive Assessment',
    substepTitle: 'Substep 3.3: Final Assessment Nudge (72h)',
    prerequisiteRule: 'Assessment draft uncompleted after 72h. Cohort admissions closing.',
    isSatisfied: (d) => Boolean(d && d.assessmentStep > 0 && d.assessmentStep < 16 && !d.isAssessmentSubmitted),
    autoPreset: 'assessment_draft_step8',
    defaultSubject: 'Final reminder: Complete your Studio Incubator assessment before Cohort 1 seats fill',
  },
  {
    key: 'video_pending',
    name: 'Follow-up: Video Clip Pending (12h)',
    category: 'scheduled',
    stageNumber: 3,
    stageTitle: '3. Adaptive Assessment',
    substepTitle: 'Substep 3.4: Written Questions Done, Video Missing',
    prerequisiteRule: 'Written assessment questions answered (Step 15/16), but 2-min video response missing.',
    isSatisfied: (d) => Boolean(d && d.assessmentStep >= 15 && !d.hasVideoUploaded && !d.isAssessmentSubmitted),
    autoPreset: 'assessment_video_missing',
    defaultSubject: 'Final step: Add your 2-minute video to complete your submission',
  },
  {
    key: 'video_upload_error',
    name: 'Video Upload Issue Notice',
    category: 'instant',
    stageNumber: 3,
    stageTitle: '3. Adaptive Assessment',
    substepTitle: 'Substep 3.5: Video Upload Technical Issue',
    prerequisiteRule: 'Candidate video upload failed or encoding encountered an error.',
    isSatisfied: (d) => Boolean(d && d.videoUploadFailed),
    autoPreset: 'assessment_video_error',
    defaultSubject: 'Action required: Please re-upload your assessment video response',
  },
  {
    key: 'app_submitted',
    name: 'Assessment Received (+₹4,000 Credits)',
    category: 'instant',
    stageNumber: 3,
    stageTitle: '3. Adaptive Assessment',
    substepTitle: 'Substep 3.6: Assessment Completed & Scored',
    prerequisiteRule: 'All 16 steps completed + video submitted. Status = under_review, Credits = ₹6,000.',
    isSatisfied: (d) => Boolean(d && (d.isAssessmentSubmitted || d.status === 'under_review') && d.creditsEarned >= 6000),
    autoPreset: 'assessment_submitted',
    defaultSubject: 'Assessment received: +₹4,000 credits added (Fee now ₹{{final_fee}})',
  },
  {
    key: 'unlock_next_attempt',
    name: 'Assessment Re-attempt Granted',
    category: 'instant',
    stageNumber: 3,
    stageTitle: '3. Adaptive Assessment',
    substepTitle: 'Substep 3.7: Faculty Re-attempt Unlocked',
    prerequisiteRule: 'Faculty resets assessment attempt to allow candidate to re-submit.',
    isSatisfied: (d) => Boolean(d && d.status === 'under_review' && d.assessmentStep === 0),
    autoPreset: 'retake_unlocked',
    defaultSubject: 'New assessment attempt unlocked for your candidate account — Studio Incubator',
  },

  // Stage 4: Admissions Review & Decision
  {
    key: 'on_hold',
    name: 'Application On Hold / Pod Matching',
    category: 'instant',
    stageNumber: 4,
    stageTitle: '4. Admissions Evaluation',
    substepTitle: 'Substep 4.1: Pod Matching / Hold State',
    prerequisiteRule: 'Candidate status = on_hold while faculty balances team background mix.',
    isSatisfied: (d) => Boolean(d && d.status === 'on_hold'),
    autoPreset: 'on_hold',
    defaultSubject: 'Update on your Studio Incubator application — On Hold for Pod Balancing',
  },
  {
    key: 'user_selection',
    name: 'Offer Extended & Seat Reservation Open',
    category: 'instant',
    stageNumber: 4,
    stageTitle: '4. Admissions Evaluation',
    substepTitle: 'Substep 4.2: Formal Offer of Selection',
    prerequisiteRule: 'Candidate status = selected. Includes scholarship band and deposit link.',
    isSatisfied: (d) => Boolean(d && d.status === 'selected'),
    autoPreset: 'selected_offer',
    defaultSubject: 'Congratulations {{first_name}}: Formal Offer of Selection for Studio Incubator Cohort 1',
  },
  {
    key: 'user_not_selection',
    name: 'Application Decision (Not Selected)',
    category: 'instant',
    stageNumber: 4,
    stageTitle: '4. Admissions Evaluation',
    substepTitle: 'Substep 4.3: Cohort Cap Decision',
    prerequisiteRule: 'Candidate status = not_selected due to the 12-seat pod format.',
    isSatisfied: (d) => Boolean(d && d.status === 'not_selected'),
    autoPreset: 'not_selected',
    defaultSubject: 'Studio Incubator: Decision on your application for Cohort 1',
  },
  {
    key: 'tier_deadline_reminder',
    name: 'Launch Offer & Cohort Deadline',
    category: 'scheduled',
    stageNumber: 4,
    stageTitle: '4. Admissions Evaluation',
    substepTitle: 'Substep 4.4: Admission Cutoff Imminent (72h)',
    prerequisiteRule: 'Candidate has active application as cohort deadline approaches (≤ 72h).',
    isSatisfied: (d) => Boolean(d && (d.status === 'pending_verification' || d.status === 'under_review' || d.status === 'selected')),
    autoPreset: 'assessment_draft_step8',
    defaultSubject: 'Cohort 1 admissions close soon — lock in launch pricing before {{deadline_date}}',
  },

  // Stage 5: Saturday Readiness Sessions
  {
    key: 'session_reminder_24h',
    name: 'Saturday Session: 24h Venue & Spot Reminder',
    category: 'scheduled',
    stageNumber: 5,
    stageTitle: '5. Saturday Readiness Sessions',
    substepTitle: 'Substep 5.1: 24h Before Session (Friday 10 AM)',
    prerequisiteRule: 'Candidate booked for upcoming Saturday Readiness Session.',
    isSatisfied: (d) => Boolean(d && (d.sessionBookingStatus === 'booked' || d.sessionBookingStatus === 'attended')),
    autoPreset: 'session_booked',
    defaultSubject: 'Reminder: Your Saturday Readiness Session at Studio Incubator tomorrow at 11:00 AM',
  },
  {
    key: 'session_post_attended',
    name: 'Session Attended (+₹4,000 Credits)',
    category: 'instant',
    stageNumber: 5,
    stageTitle: '5. Saturday Readiness Sessions',
    substepTitle: 'Substep 5.2: Saturday Session Attended',
    prerequisiteRule: 'Candidate attended Saturday session. Directs to portal to take assessment.',
    isSatisfied: (d) => Boolean(d && d.sessionBookingStatus === 'attended'),
    autoPreset: 'session_attended',
    defaultSubject: 'Great meeting you at the Studio today, {{first_name}} — your next steps & credits',
  },
  {
    key: 'session_post_missed',
    name: 'Missed Session / Reschedule Spot',
    category: 'instant',
    stageNumber: 5,
    stageTitle: '5. Saturday Readiness Sessions',
    substepTitle: 'Substep 5.3: Missed Session',
    prerequisiteRule: 'Candidate missed Saturday session. Offers 1-click reschedule link.',
    isSatisfied: (d) => Boolean(d && d.sessionBookingStatus === 'missed'),
    autoPreset: 'session_missed',
    defaultSubject: 'We missed you at Saturday Readiness Session, {{first_name}} — reschedule your spot',
  },
]

export function WorkflowSandboxView({ defaultRecipientEmail }: WorkflowSandboxViewProps) {
  const [isPending, startTransition] = useTransition()

  // Selection mode: 'new_test' vs 'existing_applicant'
  const [candidateMode, setCandidateMode] = useState<'new_test' | 'existing_applicant'>('new_test')

  // Inputs
  const [customEmail, setCustomEmail] = useState(
    defaultRecipientEmail && defaultRecipientEmail !== 'hello@studioincubator.com'
      ? defaultRecipientEmail
      : 'krishna.paralkar@qquench.ai'
  )
  const [customName, setCustomName] = useState('Krishna Paralkar')
  const [overrideRecipientEmail, setOverrideRecipientEmail] = useState('')

  // State
  const [dossier, setDossier] = useState<TestStudentDossier | null>(null)
  const [existingApplicants, setExistingApplicants] = useState<
    Array<{ id: number; name: string; email: string; status: string; cohort: string; creditsEarned: number }>
  >([])
  const [selectedApplicantId, setSelectedApplicantId] = useState<number | null>(null)

  // Execution History & Active Status
  const [history, setHistory] = useState<TriggerExecutionResult[]>([])
  const [toastMessage, setToastMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [triggerStatus, setTriggerStatus] = useState<
    Record<string, { status: 'idle' | 'firing' | 'sent' | 'failed'; message?: string }>
  >({})
  const [pendingPreset, setPendingPreset] = useState<string | null>(null)
  const [lastFiredMap, setLastFiredMap] = useState<Record<string, number>>({})

  // Filter triggers
  const [searchQuery, setSearchQuery] = useState('')
  const [activeStageFilter, setActiveStageFilter] = useState<number | 'all'>('all')

  const showToast = (type: 'success' | 'error', text: string) => {
    setToastMessage({ type, text })
    setTimeout(() => setToastMessage(null), 6000)
  }

  // Load initial dossier & applicants list
  useEffect(() => {
    startTransition(async () => {
      const [initialDossier, applicants] = await Promise.all([
        getTestCandidateAction(customEmail).catch(() => null),
        listExistingApplicantsAction().catch(() => []),
      ])
      if (initialDossier) setDossier(initialDossier)
      if (applicants) setExistingApplicants(applicants)
    })
  }, [])

  // Create or Reset Test Candidate
  const handleCreateOrReset = () => {
    if (!customEmail) {
      showToast('error', 'Please enter a valid target email address.')
      return
    }
    startTransition(async () => {
      const res = await createOrResetTestCandidateAction({
        email: customEmail,
        name: customName,
      })
      if (res.success && res.dossier) {
        setDossier(res.dossier)
        setOverrideRecipientEmail('')
        showToast('success', `Test Candidate ready! ID: #${res.dossier.id} (${res.dossier.email})`)
      } else {
        showToast('error', res.error || 'Failed to initialize test candidate')
      }
    })
  }

  // Select an Existing Applicant
  const handleSelectExistingApplicant = (idStr: string) => {
    const id = Number(idStr)
    setSelectedApplicantId(id)
    if (!id) return

    startTransition(async () => {
      const loaded = await getTestCandidateAction(id)
      if (loaded) {
        setDossier(loaded)
        showToast('success', `Loaded applicant: ${loaded.name} (#${loaded.id})`)
      }
    })
  }

  // Toggle single card
  const handleToggleCard = (cardId: string) => {
    if (!dossier) return
    startTransition(async () => {
      const res = await toggleCandidateCardAction({
        studentId: dossier.id,
        cardId,
      })
      if (res.success && res.dossier) {
        setDossier(res.dossier)
      } else if (res.error) {
        showToast('error', res.error)
      }
    })
  }

  // Set card list
  const handleSetCards = (cardIds: string[]) => {
    if (!dossier) return
    startTransition(async () => {
      const res = await setCandidateCardsAction({
        studentId: dossier.id,
        cardIds,
      })
      if (res.success && res.dossier) {
        setDossier(res.dossier)
        showToast('success', `Cards updated: ${cardIds.length}/5 read`)
      } else if (res.error) {
        showToast('error', res.error)
      }
    })
  }

  // Apply state preset
  const handleApplyPreset = (preset: Parameters<typeof setTestCandidatePresetStateAction>[0]['preset']) => {
    if (!dossier) {
      showToast('error', 'Please select or create a candidate first.')
      return
    }
    setPendingPreset(preset)
    startTransition(async () => {
      try {
        const res = await setTestCandidatePresetStateAction({
          studentId: dossier.id,
          preset,
        })
        if (res.success && res.dossier) {
          setDossier(res.dossier)
          showToast('success', `Candidate state updated to '${preset}'!`)
        } else {
          showToast('error', res.error || 'Failed to update candidate state')
        }
      } finally {
        setPendingPreset(null)
      }
    })
  }

  // Fire a single trigger with animated button feedback and anti-duplicate cooldown
  const handleFireTrigger = (triggerDef: StepTriggerDefinition, autoApply: boolean = false) => {
    if (!dossier) {
      showToast('error', 'Please initialize or select a candidate first.')
      return
    }

    // Anti-duplicate protection: cooldown guard (4 seconds)
    const now = Date.now()
    const lastFired = lastFiredMap[triggerDef.key] || 0
    if (now - lastFired < 4000) {
      showToast('error', `Trigger [${triggerDef.key}] was just dispatched. Please wait a few seconds before firing again.`)
      return
    }
    setLastFiredMap((prev) => ({ ...prev, [triggerDef.key]: now }))

    const actionKey = `${triggerDef.key}_${autoApply ? 'match' : 'direct'}`

    // Set firing state immediately for live spinning animation
    setTriggerStatus((prev) => ({
      ...prev,
      [actionKey]: { status: 'firing' },
    }))

    const recipient =
      candidateMode === 'new_test'
        ? (dossier.email || customEmail.trim())
        : (overrideRecipientEmail.trim() || dossier.email)

    startTransition(async () => {
      try {
        if (autoApply) {
          // First satisfy the exact prerequisite
          await setTestCandidatePresetStateAction({
            studentId: dossier.id,
            preset: triggerDef.autoPreset,
          })
        }

        const res = await fireJourneyTriggerTestAction({
          studentId: dossier.id,
          triggerKey: triggerDef.key,
          customRecipientEmail: recipient,
          autoApplyPrerequisite: autoApply,
        })

        // Refresh dossier state
        const refreshed = await getTestCandidateAction(dossier.id)
        if (refreshed) setDossier(refreshed)

        // Add to audit history
        setHistory((prev) => [res, ...prev])

        if (res.success) {
          setTriggerStatus((prev) => ({
            ...prev,
            [actionKey]: { status: 'sent' },
          }))
          showToast('success', `✓ [${triggerDef.key}] Dispatched to ${recipient}! Check your inbox.`)

          // Revert to idle after 3.5s
          setTimeout(() => {
            setTriggerStatus((prev) => {
              if (prev[actionKey]?.status === 'sent') {
                const copy = { ...prev }
                delete copy[actionKey]
                return copy
              }
              return prev
            })
          }, 3500)
        } else {
          setTriggerStatus((prev) => ({
            ...prev,
            [actionKey]: { status: 'failed', message: res.error || res.deliveryMessage },
          }))
          showToast('error', `Failed [${triggerDef.key}]: ${res.error || res.deliveryMessage}`)

          setTimeout(() => {
            setTriggerStatus((prev) => {
              if (prev[actionKey]?.status === 'failed') {
                const copy = { ...prev }
                delete copy[actionKey]
                return copy
              }
              return prev
            })
          }, 4000)
        }
      } catch (err: unknown) {
        const errorMsg = err instanceof Error ? err.message : 'Unknown execution error'
        setTriggerStatus((prev) => ({
          ...prev,
          [actionKey]: { status: 'failed', message: errorMsg },
        }))
        showToast('error', `Execution error [${triggerDef.key}]: ${errorMsg}`)

        setTimeout(() => {
          setTriggerStatus((prev) => {
            if (prev[actionKey]?.status === 'failed') {
              const copy = { ...prev }
              delete copy[actionKey]
              return copy
            }
            return prev
          })
        }, 4000)
      }
    })
  }

  const currentPosition = useMemo(() => getCandidateCurrentPosition(dossier), [dossier])

  const filteredTriggers = STEP_TRIGGERS.filter((t) => {
    const matchesSearch =
      t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.key.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.prerequisiteRule.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStage = activeStageFilter === 'all' || t.stageNumber === activeStageFilter
    return matchesSearch && matchesStage
  })

  return (
    <div className="space-y-6 font-sans">
      {/* Toast Notification */}
      {toastMessage && (
        <div
          className={`fixed bottom-5 right-5 z-50 rounded-xl px-4 py-3 shadow-xl border flex items-center gap-3 transition-all animate-in fade-in slide-in-from-bottom-2 ${
            toastMessage.type === 'success'
              ? 'bg-[#132855] text-white border-slate-700'
              : 'bg-rose-50 text-rose-800 border-rose-200'
          }`}
        >
          {toastMessage.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-[var(--yellow)] shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
          )}
          <span className="text-xs sm:text-sm font-medium">{toastMessage.text}</span>
        </div>
      )}

      {/* TOP HERO CONTROL: Test User Setup & Existing Applicant Selector */}
      <div className="rounded-2xl border border-[var(--line-2)] bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[var(--line-2)]">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-full bg-[var(--yellow)] text-[var(--ink)] text-2xs font-mono font-bold uppercase tracking-wider">
                Testing Sandbox
              </span>
              <h2 className="text-lg font-bold text-ink">Journey Workflow & Email Trigger Simulator</h2>
            </div>
            <p className="text-xs text-[var(--fg-2)] mt-0.5">
              Select an existing applicant or create a dedicated test candidate. Trigger any of the 17 lifecycle email points with step validation checks.
            </p>
          </div>

          {/* Mode Switcher Tabs */}
          <div className="inline-flex items-center p-1 bg-slate-100 rounded-xl border border-[var(--line-2)] self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setCandidateMode('new_test')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                candidateMode === 'new_test'
                  ? 'bg-white text-ink shadow-xs'
                  : 'text-[var(--fg-2)] hover:text-ink'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Custom Test Candidate</span>
            </button>
            <button
              type="button"
              onClick={() => setCandidateMode('existing_applicant')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                candidateMode === 'existing_applicant'
                  ? 'bg-white text-ink shadow-xs'
                  : 'text-[var(--fg-2)] hover:text-ink'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>Select Existing Applicant ({existingApplicants.length})</span>
            </button>
          </div>
        </div>

        {/* Mode 1: Custom Test Candidate Form */}
        {candidateMode === 'new_test' ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
            <div>
              <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1 font-semibold">
                Target Test Email (Receives all test emails)
              </label>
              <input
                type="email"
                value={customEmail}
                onChange={(e) => setCustomEmail(e.target.value)}
                placeholder="e.g. your-name@gmail.com"
                className="w-full text-xs px-3 py-2 rounded-lg border border-[var(--line-2)] bg-slate-50/50 focus:bg-white text-ink font-mono"
              />
            </div>
            <div>
              <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1 font-semibold">
                Test Candidate Name
              </label>
              <input
                type="text"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder="Test Candidate (QA)"
                className="w-full text-xs px-3 py-2 rounded-lg border border-[var(--line-2)] bg-slate-50/50 focus:bg-white text-ink"
              />
            </div>
            <div>
              <button
                type="button"
                onClick={handleCreateOrReset}
                disabled={isPending}
                className="w-full btn btn-sm !bg-[var(--yellow)] !text-[var(--ink)] hover:brightness-95 font-bold text-xs py-2 px-4 flex items-center justify-center gap-1.5 shadow-2xs cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isPending ? 'animate-spin' : ''}`} />
                <span>Create / Reset Test Candidate</span>
              </button>
            </div>
          </div>
        ) : (
          /* Mode 2: Select Existing Applicant Dropdown */
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-end">
            <div>
              <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1 font-semibold">
                Choose Existing Applicant from Database
              </label>
              <select
                value={selectedApplicantId || ''}
                onChange={(e) => handleSelectExistingApplicant(e.target.value)}
                className="w-full text-xs px-3 py-2 rounded-lg border border-[var(--line-2)] bg-white text-ink font-medium"
              >
                <option value="">-- Choose an applicant from custom_students ({existingApplicants.length}) --</option>
                {existingApplicants.map((app) => (
                  <option key={app.id} value={app.id}>
                    #{app.id} &bull; {app.name} ({app.email}) &mdash; {app.status.toUpperCase()} &bull; ₹{app.creditsEarned.toLocaleString('en-IN')}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1 font-semibold flex items-center justify-between">
                <span>Safe Delivery Override (Recommended)</span>
                <span className="text-[10px] text-amber-600 font-normal">Redirects emails to you instead of real student</span>
              </label>
              <input
                type="email"
                value={overrideRecipientEmail}
                onChange={(e) => setOverrideRecipientEmail(e.target.value)}
                placeholder="Leave blank to send to applicant, or enter your test email"
                className="w-full text-xs px-3 py-2 rounded-lg border border-[var(--line-2)] bg-amber-50/30 text-ink font-mono"
              />
            </div>
          </div>
        )}

        {/* ACTIVE CANDIDATE DOSSIER STRIP (If candidate loaded) */}
        {dossier ? (
          <div className="rounded-xl border border-[var(--line-2)] bg-slate-50/70 p-4 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-[var(--line-2)]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#132855] text-white flex items-center justify-center font-bold text-sm shrink-0 shadow-2xs">
                  {dossier.name.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-ink text-sm">{dossier.name}</span>
                    <span className="font-mono text-2xs text-[var(--dim)]">ID: #{dossier.id}</span>
                    <span
                      className={`text-2xs font-mono uppercase px-2 py-0.5 rounded-full font-bold ${
                        dossier.status === 'selected'
                          ? 'bg-emerald-100 text-emerald-800'
                          : dossier.status === 'under_review'
                          ? 'bg-amber-100 text-amber-800'
                          : dossier.status === 'on_hold'
                          ? 'bg-indigo-100 text-indigo-800'
                          : dossier.status === 'not_selected'
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {dossier.status}
                    </span>
                    {dossier.isVerified ? (
                      <span className="inline-flex items-center gap-1 text-2xs text-emerald-700 font-semibold">
                        <Check className="w-3 h-3" /> Verified
                      </span>
                    ) : (
                      <span className="text-2xs text-amber-700 font-semibold">Unverified</span>
                    )}
                  </div>
                  <div className="text-xs text-[var(--fg-2)] font-mono flex items-center gap-2 mt-0.5">
                    <span>{dossier.email}</span>
                    <span>&bull;</span>
                    <span>Credits: ₹{dossier.creditsEarned.toLocaleString('en-IN')}</span>
                    <span>&bull;</span>
                    <span>Net Tuition: ₹{dossier.finalFee.toLocaleString('en-IN')}</span>
                  </div>
                </div>
              </div>

              {/* Direct Portal Link */}
              <div className="flex items-center gap-2">
                <a
                  href="/log-in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-link hover:underline bg-white px-2.5 py-1.5 rounded-lg border border-[var(--line-2)] shadow-2xs cursor-pointer"
                  title="Test login with your candidate password"
                >
                  <ExternalLink className="w-3 h-3" />
                  <span>Test Login Portal</span>
                </a>
              </div>
            </div>

            {/* Live State Attribute Pills */}
            <div className="flex items-center gap-2 flex-wrap text-2xs font-mono">
              <span className="text-[var(--dim)] font-semibold">Live State:</span>
              <span className="px-2 py-0.5 bg-white border border-[var(--line-2)] rounded-md text-ink">
                Cards Read: <strong>{dossier.cardsExploredCount} / 5</strong>
              </span>
              <span className="px-2 py-0.5 bg-white border border-[var(--line-2)] rounded-md text-ink">
                Assessment Step: <strong>{dossier.assessmentStep === 16 ? 'Submitted (16/16)' : dossier.assessmentStep > 0 ? `Step ${dossier.assessmentStep}/16 (Draft)` : 'Not started'}</strong>
              </span>
              <span className="px-2 py-0.5 bg-white border border-[var(--line-2)] rounded-md text-ink">
                Video: <strong>{dossier.videoUploadFailed ? 'FAILED ✕' : dossier.hasVideoUploaded ? 'UPLOADED ✓' : 'MISSING'}</strong>
              </span>
              <span className="px-2 py-0.5 bg-white border border-[var(--line-2)] rounded-md text-ink">
                Saturday Session: <strong>{dossier.sessionBookingStatus.toUpperCase()}</strong>
              </span>
            </div>

            {/* 5 Foundational Cards Interactive Status Row */}
            <div className="pt-2 border-t border-[var(--line-2)] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-2xs font-mono text-[var(--dim)] uppercase tracking-wider mr-1">
                  5 Syllabus Cards:
                </span>
                {DEEP_DIVE_CARDS.map((card) => {
                  const isRead = dossier.cardsExplored?.includes(card.id)
                  return (
                    <button
                      key={card.id}
                      type="button"
                      onClick={() => handleToggleCard(card.id)}
                      className={`inline-flex items-center gap-1 text-2xs px-2 py-0.5 rounded-md border font-mono transition-all cursor-pointer ${
                        isRead
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-300 font-semibold shadow-2xs'
                          : 'bg-white text-slate-500 border-dashed border-slate-300 hover:border-slate-400'
                      }`}
                      title={`Click to toggle ${card.title} (${card.route})`}
                    >
                      <span className={isRead ? 'text-emerald-600 font-bold' : 'text-slate-400'}>{isRead ? '✓' : '○'}</span>
                      <span>{card.number}. {card.title.split(' ')[0]}</span>
                      <span className={`text-[10px] ${isRead ? 'text-emerald-700' : 'text-slate-400'}`}>({isRead ? 'Read' : 'Pending'})</span>
                    </button>
                  )
                })}
              </div>
              <div className="flex items-center gap-1 text-2xs shrink-0 font-mono">
                <button
                  type="button"
                  onClick={() => handleSetCards(['programme', 'studio', 'selection', 'fees', 'credits'])}
                  className="text-blue-link hover:underline cursor-pointer"
                >
                  All 5 Read
                </button>
                <span className="text-slate-300">|</span>
                <button
                  type="button"
                  onClick={() => handleSetCards(['programme'])}
                  className="text-blue-link hover:underline cursor-pointer"
                  title="Leaves 4 cards pending so intro_pending reminder is satisfied"
                >
                  1 Read (Trigger Ready)
                </button>
                <span className="text-slate-300">|</span>
                <button
                  type="button"
                  onClick={() => handleSetCards([])}
                  className="text-blue-link hover:underline cursor-pointer"
                >
                  Reset (0/5)
                </button>
              </div>
            </div>

            {/* Quick State Simulation Presets */}
            <div className="pt-2 border-t border-[var(--line-2)] flex items-center gap-1.5 flex-wrap">
              <span className="text-2xs font-mono text-[var(--dim)] uppercase tracking-wider mr-1">
                Quick Simulation Presets:
              </span>
              {PRESET_STEPS.map((preset) => {
                const currentLevel = getCandidatePresetLevel(dossier)
                const isDone = isPresetStepCompleted(preset.num, dossier)
                const isCurrent = preset.num === currentLevel
                const isPending = pendingPreset === preset.id

                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleApplyPreset(preset.id)}
                    disabled={pendingPreset !== null}
                    className={`px-2 py-0.5 rounded text-2xs font-medium transition-colors cursor-pointer flex items-center gap-1 border ${
                      isCurrent
                        ? 'bg-[#132855] text-[var(--yellow)] border-[#132855] font-bold shadow-2xs'
                        : isDone
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-300 font-semibold hover:bg-emerald-100'
                        : 'bg-white hover:bg-slate-100 text-[var(--ink)] border-[var(--line-2)]'
                    }`}
                    title={
                      isCurrent
                        ? `Current active step: ${preset.label}`
                        : isDone
                        ? `Completed step. Click to roll back to ${preset.label}`
                        : `Click to advance to ${preset.label}`
                    }
                  >
                    {isPending ? (
                      <Loader2 className="w-2.5 h-2.5 animate-spin" />
                    ) : isDone ? (
                      <span className={isCurrent ? 'text-[var(--yellow)] font-bold' : 'text-emerald-600 font-bold'}>✓</span>
                    ) : null}
                    <span>{preset.label}</span>
                  </button>
                )
              })}
            </div>
          </div>
        ) : (
          <div className="p-4 rounded-xl border border-dashed border-[var(--line-2)] text-center text-xs text-[var(--dim)]">
            No candidate loaded yet. Enter your test email above and click &quot;Create / Reset Test Candidate&quot;, or select an existing applicant.
          </div>
        )}
      </div>

      {/* FILTER & STAGE BAR */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* Search */}
        <div className="relative max-w-sm w-full">
          <Search className="w-4 h-4 text-[var(--dim)] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search triggers or prerequisite checks..."
            className="w-full text-xs pl-9 pr-3 py-2 rounded-lg border border-[var(--line-2)] bg-white text-ink placeholder:text-[var(--dim)]"
          />
        </div>

        {/* Stage Filter Buttons */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          <button
            type="button"
            onClick={() => setActiveStageFilter('all')}
            className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer transition-colors shrink-0 ${
              activeStageFilter === 'all'
                ? 'bg-[#132855] text-white'
                : 'bg-white border border-[var(--line-2)] text-[var(--fg-2)] hover:text-ink'
            }`}
          >
            All 17 Triggers
          </button>
          {[1, 2, 3, 4, 5].map((stg) => (
            <button
              key={stg}
              type="button"
              onClick={() => setActiveStageFilter(stg)}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer transition-colors shrink-0 ${
                activeStageFilter === stg
                  ? 'bg-[#132855] text-white'
                  : 'bg-white border border-[var(--line-2)] text-[var(--fg-2)] hover:text-ink'
              }`}
            >
              Stage {stg}
            </button>
          ))}
        </div>
      </div>

      {/* MAIN TWO-COLUMN LAYOUT: Triggers with Checks on Left, Live History Log on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* LEFT COLUMN (2 Cols): Interactive Triggers List with Prerequisite Checks */}
        <div className="lg:col-span-2 space-y-3">
          {filteredTriggers.map((tDef, idx) => {
            const satisfiesCheck = dossier ? tDef.isSatisfied(dossier) : false
            const isCurrentPositionTrigger = Boolean(currentPosition && currentPosition.nextTriggerKey === tDef.key)

            return (
              <div
                key={tDef.key}
                className={`rounded-xl border p-4 transition-all duration-200 bg-white ${
                  isCurrentPositionTrigger
                    ? 'border-2 border-[var(--ink)] shadow-md ring-2 ring-[var(--yellow)]/80'
                    : satisfiesCheck
                    ? 'border-emerald-300 shadow-2xs hover:border-emerald-400'
                    : 'border-[var(--line-2)] hover:border-slate-300'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    {/* Header tags: Stage + Category */}
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-2xs text-[var(--dim)] font-semibold">
                        {tDef.stageTitle}
                      </span>
                      <span className="text-[var(--dim)]">&bull;</span>
                      <span className="font-mono text-2xs text-[var(--fg-3)]">
                        {tDef.substepTitle}
                      </span>
                      <span
                        className={`text-[10px] font-mono uppercase px-1.5 py-0.5 rounded font-bold ${
                          tDef.category === 'instant'
                            ? 'bg-amber-50 text-amber-800 border border-amber-200'
                            : 'bg-indigo-50 text-indigo-800 border border-indigo-200'
                        }`}
                      >
                        {tDef.category}
                      </span>
                      {isCurrentPositionTrigger && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[var(--yellow)] text-[var(--ink)] border border-[var(--ink)] shadow-2xs animate-pulse">
                          <span>📍</span>
                          <span>CURRENT CANDIDATE STEP</span>
                        </span>
                      )}
                    </div>

                    {/* Trigger Name & Key */}
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-ink">{tDef.name}</h3>
                      <code className="text-2xs bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded font-mono font-bold">
                        {tDef.key}
                      </code>
                    </div>

                    {/* Prerequisite Check Rule */}
                    <div className="flex items-start gap-1.5 pt-0.5">
                      <span className="text-2xs font-mono text-[var(--dim)] uppercase tracking-wider shrink-0 mt-0.5">
                        Prerequisite Check:
                      </span>
                      <p className="text-xs text-[var(--fg-2)] leading-relaxed">
                        {tDef.prerequisiteRule}
                      </p>
                    </div>

                    {/* Real-time Status Badge */}
                    <div className="pt-1 flex items-center gap-2">
                      {satisfiesCheck ? (
                        <span className="inline-flex items-center gap-1 text-2xs font-mono font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          Prerequisites Satisfied &mdash; Ready to Fire
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-2xs font-mono font-semibold text-amber-800 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                          <AlertCircle className="w-3 h-3 text-amber-600" />
                          Check Not Met (Candidate state does not match)
                        </span>
                      )}
                    </div>

                    {/* Per-Card Status Breakdown for 5 Deep-Dive Cards */}
                    {tDef.key === 'intro_pending' && dossier && (
                      <div className="mt-3 p-3 rounded-xl border border-[var(--line-2)] bg-slate-50/70 space-y-2">
                        <div className="flex items-center justify-between text-2xs font-semibold text-ink">
                          <span className="flex items-center gap-1.5 font-bold">
                            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                            5 Foundational Cards Status ({dossier.cardsExploredCount}/5 Read)
                          </span>
                          <span className="font-mono text-2xs font-bold text-amber-900 bg-amber-100 px-2 py-0.5 rounded-full border border-amber-200">
                            {5 - dossier.cardsExploredCount} Pending
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-5 gap-1.5 text-2xs font-mono">
                          {DEEP_DIVE_CARDS.map((card) => {
                            const isRead = dossier.cardsExplored?.includes(card.id)
                            return (
                              <div
                                key={card.id}
                                onClick={() => handleToggleCard(card.id)}
                                className={`p-2 rounded-lg border flex flex-col justify-between gap-1 transition-all cursor-pointer ${
                                  isRead
                                    ? 'bg-emerald-50/80 border-emerald-300 text-emerald-950 shadow-2xs'
                                    : 'bg-white border-amber-300/80 text-amber-950 shadow-2xs hover:border-amber-400'
                                }`}
                                title="Click to toggle read status for test candidate"
                              >
                                <div className="flex items-center justify-between">
                                  <span className="text-[10px] font-bold text-slate-500">Card {card.number}</span>
                                  <span
                                    className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                                      isRead ? 'bg-emerald-200 text-emerald-900' : 'bg-amber-100 text-amber-800'
                                    }`}
                                  >
                                    {isRead ? 'READ ✓' : 'PENDING'}
                                  </span>
                                </div>
                                <p className="font-sans font-medium text-xs leading-tight line-clamp-1 text-ink">{card.title}</p>
                                <p className="text-[10px] text-[var(--dim)] truncate">{card.route}</p>
                              </div>
                            )
                          })}
                        </div>

                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-2xs text-[var(--fg-2)] pt-1 border-t border-[var(--line-2)] font-mono">
                          <div>
                            {dossier.cardsExploredCount < 5 ? (
                              <span className="text-amber-800 font-medium">
                                <strong>Pending pages:</strong>{' '}
                                {DEEP_DIVE_CARDS.filter((c) => !dossier.cardsExplored?.includes(c.id))
                                  .map((c) => `${c.number}. ${c.title}`)
                                  .join(', ')}
                              </span>
                            ) : (
                              <span className="text-emerald-700 font-medium">
                                ✓ All 5 cards explored. Prerequisite for reminder is NOT met (candidate completed all cards).
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] text-[var(--dim)] shrink-0">Click any card to toggle</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Actions: Direct Fire or Auto-Match Check & Fire */}
                  {(() => {
                    const directKey = `${tDef.key}_direct`
                    const matchKey = `${tDef.key}_match`

                    const directStatus = triggerStatus[directKey]
                    const isDirectFiring = directStatus?.status === 'firing'
                    const isDirectSent = directStatus?.status === 'sent'
                    const isDirectFailed = directStatus?.status === 'failed'

                    const matchStatus = triggerStatus[matchKey]
                    const isMatchFiring = matchStatus?.status === 'firing'
                    const isMatchSent = matchStatus?.status === 'sent'
                    const isMatchFailed = matchStatus?.status === 'failed'

                    return (
                      <div className="flex sm:flex-col items-center sm:items-end gap-2 shrink-0">
                        {/* Auto-Match & Fire Button */}
                        {!satisfiesCheck && (
                          <button
                            type="button"
                            onClick={() => handleFireTrigger(tDef, true)}
                            disabled={isMatchFiring || isDirectFiring || isMatchSent || isDirectSent || !dossier}
                            className={`btn btn-sm text-xs font-bold py-1.5 px-3 rounded-lg shadow-2xs cursor-pointer flex items-center gap-1.5 whitespace-nowrap transition-all duration-200 ${
                              isMatchFiring
                                ? '!bg-emerald-700 !text-white ring-2 ring-emerald-400/50 animate-pulse'
                                : isMatchSent
                                ? '!bg-emerald-100 !text-emerald-800 !border !border-emerald-300'
                                : isMatchFailed
                                ? '!bg-rose-100 !text-rose-800 !border !border-rose-300'
                                : '!bg-emerald-600 hover:!bg-emerald-700 !text-white active:scale-95'
                            }`}
                            title={
                              isMatchFailed
                                ? matchStatus?.message || 'Failed to match prerequisites and dispatch'
                                : isMatchSent
                                ? 'Prerequisites matched and email delivered!'
                                : isMatchFiring
                                ? 'Updating candidate database state & dispatching email...'
                                : 'Updates candidate database state to satisfy prerequisites, then immediately dispatches email'
                            }
                          >
                            {isMatchFiring ? (
                              <>
                                <Loader2 className="w-3.5 h-3.5 animate-spin text-white" />
                                <span>Matching &amp; Sending...</span>
                              </>
                            ) : isMatchSent ? (
                              <>
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                                <span>Matched &amp; Sent!</span>
                              </>
                            ) : isMatchFailed ? (
                              <>
                                <XCircle className="w-3.5 h-3.5 text-rose-700" />
                                <span>Match Failed</span>
                              </>
                            ) : (
                              <>
                                <Check className="w-3.5 h-3.5" />
                                <span>Match Check &amp; Fire</span>
                              </>
                            )}
                          </button>
                        )}

                        {/* Standard Fire Button */}
                        <button
                          type="button"
                          onClick={() => handleFireTrigger(tDef, false)}
                          disabled={isDirectFiring || isMatchFiring || isDirectSent || isMatchSent || !dossier}
                          className={`btn btn-sm text-xs font-bold py-1.5 px-3.5 rounded-lg shadow-2xs cursor-pointer flex items-center gap-1.5 whitespace-nowrap transition-all duration-200 ${
                            isDirectFiring
                              ? '!bg-amber-100 !text-amber-900 border border-amber-300 ring-2 ring-amber-400/50 animate-pulse'
                              : isDirectSent
                              ? '!bg-emerald-100 !text-emerald-800 !border !border-emerald-300'
                              : isDirectFailed
                              ? '!bg-rose-100 !text-rose-800 !border !border-rose-300'
                              : satisfiesCheck
                              ? '!bg-[var(--yellow)] !text-[var(--ink)] hover:brightness-95 active:scale-95'
                              : '!bg-slate-100 hover:!bg-slate-200 !text-slate-700 !border !border-[var(--line-2)] active:scale-95'
                          }`}
                          title={
                            isDirectFailed
                              ? directStatus?.message || 'Dispatch failed'
                              : isDirectSent
                              ? 'Email sent successfully!'
                              : isDirectFiring
                              ? 'Dispatching email via SMTP...'
                              : satisfiesCheck
                              ? 'Fire trigger using candidate data'
                              : 'Force fire test email ignoring prerequisites'
                          }
                        >
                          {isDirectFiring ? (
                            <>
                              <Loader2 className="w-3.5 h-3.5 animate-spin text-[var(--ink)]" />
                              <span>Sending...</span>
                            </>
                          ) : isDirectSent ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                              <span>Sent!</span>
                            </>
                          ) : isDirectFailed ? (
                            <>
                              <XCircle className="w-3.5 h-3.5 text-rose-700" />
                              <span>Failed</span>
                            </>
                          ) : (
                            <>
                              <Send className="w-3 h-3" />
                              <span>{satisfiesCheck ? 'Fire Trigger' : 'Force Send'}</span>
                            </>
                          )}
                        </button>
                      </div>
                    )
                  })()}
                </div>
              </div>
            )
          })}
        </div>

        {/* RIGHT COLUMN (1 Col): Live Delivery & Audit Log */}
        <div className="rounded-2xl border border-[var(--line-2)] bg-white p-5 shadow-sm space-y-4 sticky top-6">
          <div className="flex items-center justify-between pb-3 border-b border-[var(--line-2)]">
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-blue-link" />
              <h3 className="text-sm font-bold text-ink">Live Delivery Log</h3>
            </div>
            {history.length > 0 && (
              <button
                type="button"
                onClick={() => setHistory([])}
                className="text-2xs font-mono text-[var(--dim)] hover:text-ink cursor-pointer"
              >
                Clear Log
              </button>
            )}
          </div>

          {history.length === 0 ? (
            <div className="py-8 text-center space-y-2">
              <Clock className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-xs text-[var(--dim)] leading-relaxed">
                No triggers fired in this session yet.
                <br />
                Click <strong>Fire Trigger</strong> on any substep to dispatch a live email and inspect delivery headers.
              </p>
            </div>
          ) : (
            <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
              {history.map((item, idx) => (
                <div
                  key={idx}
                  className={`p-3 rounded-xl border text-xs space-y-1.5 ${
                    item.success ? 'bg-emerald-50/50 border-emerald-200' : 'bg-rose-50/50 border-rose-200'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-2xs font-bold text-ink bg-white px-1.5 py-0.5 rounded border border-[var(--line-2)]">
                      {item.triggerKey}
                    </span>
                    <span className="text-2xs font-mono text-[var(--dim)]">{item.timestamp}</span>
                  </div>
                  <p className="font-semibold text-ink leading-tight line-clamp-1">{item.subject}</p>
                  <div className="flex items-center justify-between text-2xs">
                    <span className="font-mono text-[var(--fg-2)] truncate max-w-[180px]">{item.recipientEmail}</span>
                    <span
                      className={`font-bold ${
                        item.success ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      {item.success ? '✓ Delivered' : '✕ Failed'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Quick Help Card */}
          <div className="rounded-xl border border-[var(--line-2)] bg-slate-50 p-3 space-y-1.5 text-2xs text-[var(--fg-2)]">
            <div className="flex items-center gap-1.5 font-bold text-ink">
              <Info className="w-3.5 h-3.5 text-blue-link" />
              <span>How Step Validation Works</span>
            </div>
            <p className="leading-relaxed">
              Every trigger evaluates the real candidate record in PostgreSQL. Clicking <strong>Match Check &amp; Fire</strong> simulates the exact candidate actions (reading cards, finishing steps, or admissions decision) so you can test the full lifecycle in seconds.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
