import type { CandidateCompact } from '../../_components/StudentSwitcherCombobox'
import type { PaymentGateway } from '@/db/schema'
import type {
  GatesProgress,
  ChecklistProgress,
} from '../../_actions/studentAdminActions'

export interface StudentDetail {
  id: number
  uuid?: string | null
  email: string
  name: string
  avatar: string | null
  phone: string | null
  linkedin: string | null
  background: string | null
  status: string
  isVerified: boolean
  isSuspended: boolean
  cohort: string
  cohortSlug: string
  assignedPod: string | null
  appliedDate: Date | string | null
  decisionDate: Date | string | null
  rejectionReason: string | null
  facultyNotes: string | null
  feedbackToCandidate: string | null

  // Selection Stages 1-5
  stage1Completed: boolean | null
  speakingTaskStatus: string | null
  speakingTaskUrl: string | null
  speakingTaskScore: number | null
  speakingTaskNotes: string | null
  thinkingTaskStatus: string | null
  thinkingTaskUrl: string | null
  thinkingTaskScore: number | null
  thinkingTaskNotes: string | null
  directionPreference: string | null
  conversationStatus: string | null
  conversationDate: Date | string | null
  interviewer: string | null
  conversationNotes: string | null

  // Selection Gates 1-8
  gatesProgress: GatesProgress | null

  // Pre-flight checklist
  checklistHardware: boolean | null
  checklistTools: boolean | null
  checklistAttendance: boolean | null
  checklistIntegrity: boolean | null
  checklistDiscoveryBooked: boolean | null
  checklistSubmittedAt: Date | string | null
  checklist: ChecklistProgress | null

  // Credits & Fees
  creditsEarned: number
  scholarshipBand: string | null
  scholarshipAmount: number
  additionalDiscount?: number
  additionalDiscountReason?: string | null
  hasUiuxAddon?: boolean
  uiuxAddonFee?: number
  netPayableFee: number
  finalFee: number
  paymentOption: string | null
  paymentGatewayId?: string | null
  applyCreditsToEmi?: boolean
  applyScholarshipToEmi?: boolean
  depositPaid: boolean
  depositPaidAt?: Date | string | null
  depositTransactionRef?: string | null
  depositNotes?: string | null
  remainingPaid?: boolean
  remainingPaidAt?: Date | string | null
  remainingTransactionRef?: string | null
  remainingNotes?: string | null
  installments?: Array<{
    number: number
    label: string
    amount: number
    dueDate?: string
    paid: boolean
    paidAt?: string
    transactionRef?: string
    notes?: string
  }>
  paymentNotes?: string | null
  seatConfirmed: boolean
  seatConfirmedAt: Date | string | null
  creditEvents: {
    accountCreated?: boolean
    applicationSubmitted?: boolean
    selfCheckCompleted?: boolean
    speakingTaskCompleted?: boolean
    readinessBooked?: boolean
    socialShareCompleted?: boolean
    socialShares?: {
      whatsapp?: boolean
      linkedin?: boolean
      twitter?: boolean
      facebook?: boolean
      instagram?: boolean
    }
  } | null

  // Access & Gating
  canAccessSyllabus: boolean | null
  canSubmitTasks: boolean | null
  canViewPodRoster: boolean | null
  customNotice: string | null

  // Journey Lifecycle & Assessment Progress
  cardsExplored?: string[] | null
  activeJourneyStage?: number | null
  assessmentProgress?: {
    step?: number
    answers?: Record<string, any>
    route?: any
    picked?: string[] | null
    startedAt?: number
    elapsedSeconds?: number
    sessionsCount?: number
    lastResumedAt?: string
    lastSavedAt?: string
    videoData?: { secs?: number; url?: string; isMobile?: boolean } | null
  } | null
  assessmentSubmitted?: boolean | null
  assessmentSubmittedAt?: Date | string | null

  createdAt: Date | string
  updatedAt: Date | string
  deletedAt?: Date | string | null
}

export interface StudentAssessmentSubmission {
  id: number
  studentId: number
  attemptId: string
  status: string
  routeTrack: string
  routeLevel: string
  isSenior: boolean
  pickedQuestions: string[] | unknown
  answers: Array<{
    id?: string
    key: string
    section: string
    answer: string | string[] | null
  }> | unknown
  videoPublicUrl: string | null
  videoStorageKey: string | null
  videoSeconds: number | null
  videoFilesize: number | null
  videoMimeType: string | null
  autoScoreScenarios: number
  autoScoreSpotProblem: number
  totalAutoScore: number
  scoringDetails?: Record<string, {
    correct: boolean
    scoreAwarded: number
    maxScore: number
    studentAnswer: unknown
    correctAnswer: unknown
  }> | null
  ratingProblemSolving?: number | null
  ratingCommunication?: number | null
  ratingAiFluency?: number | null
  ratingCommitment?: number | null
  facultyEvaluationNotes?: string | null
  evaluatedBy?: string | null
  evaluatedAt?: Date | null
  startedAt: Date | string
  submittedAt: Date | string
  minutesSpent?: number | null
}

export interface StudentReadinessBooking {
  id: number
  sessionId: number
  name: string
  phone: string
  email: string
  background?: string | null
  attended: boolean
  convertedToStudent?: boolean
  passSent: boolean
  createdAt: Date | string
}

export interface StudentActivityItem {
  id: number
  eventType: string
  title: string | null
  message: string | null
  eventData?: unknown
  dispatchedToEmail: boolean
  dispatchedToWebhook: boolean
  createdAt: Date | string
}

export interface EvaluationControlRoomProps {
  student: StudentDetail
  candidates?: CandidateCompact[]
  financialDefaults?: {
    standardFee?: number
    launchOfferFee?: number
    depositAmount?: number
    maxMilestoneCredits?: number
    uiuxAddonFee?: number
    scholarshipHigher?: number
    scholarshipModerate?: number
    scholarshipBasic?: number
    hasUiuxAddon?: boolean
    accountCreatedCredit?: number
    applicationSubmittedCredit?: number
    readinessSessionCredit?: number
    socialSharePlatformCredit?: number
    maxSocialShareCredit?: number
  }
  assessments?: StudentAssessmentSubmission[]
  readinessBooking?: StudentReadinessBooking | null
  paymentGateways?: PaymentGateway[]
  activities?: StudentActivityItem[]
}

export const FOUNDATIONAL_CARDS_DEF = [
  { id: 'programme', number: '01', shortLabel: 'Programme', title: "What you'll learn and build", route: '/account/programme' },
  { id: 'studio', number: '02', shortLabel: 'Studio', title: 'How the studio works', route: '/account/studio' },
  { id: 'selection', number: '03', shortLabel: 'Selection', title: 'How selection works', route: '/account/selection' },
  { id: 'fees', number: '04', shortLabel: 'Fees & Aid', title: 'Your fee and scholarship', route: '/account/fees' },
  { id: 'credits', number: '05', shortLabel: 'Credits', title: 'Earn credits', route: '/account/credits' },
] as const

export interface StudentJourneyPositionInfo {
  stageNumber: number
  stageName: string
  substepNumber: string
  title: string
  description: string
  badgeVariant: 'yellow' | 'blue' | 'emerald' | 'amber' | 'rose'
  nextTriggerKey: string
  nextTriggerName: string
  cardsExploredCount: number
  cardsReadList: string[]
  cardsPendingList: string[]
  assessmentStep: number
  isDraft: boolean
  hasVideo: boolean
  videoStatus: string
  sessionBookingStatus: 'none' | 'booked' | 'attended' | 'missed'
}

export type DossierTabKey =
  | 'overview'
  | 'credits'
  | 'fees'
  | 'profile'
  | 'account'
  | 'admissions'
  | 'stages'
  | 'assessment'
  | 'checklist'
  | 'followups'
  | 'access'
  | 'gates'
