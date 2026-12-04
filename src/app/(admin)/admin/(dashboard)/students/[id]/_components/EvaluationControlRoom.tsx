'use client'

import React, { useState, useEffect, useTransition, useMemo } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  Lock,
  Pencil,
  X,
  Check,
  ArrowLeft,
} from 'lucide-react'
import { MediaPickerModal } from '@/components/admin/MediaPickerModal'
import { StudentSwitcherCombobox } from '../../_components/StudentSwitcherCombobox'
import {
  updateStudentFullAction,
  changeStudentPasswordAction,
  toggleStudentSuspensionAction,
  approveStudentVerificationAction,
  revokeStudentVerificationAction,
  selectCandidateAction,
  revokeCandidateOfferAction,
  confirmStudentSeatAction,
  revertStudentEnrolmentAction,
  updateStudentGatesAction,
  unlockNextAttemptAction,
  deleteStudentAction,
  GatesProgress,
  StudentFullUpdateData,
} from '../../_actions/studentAdminActions'
import {
  StudentDetail,
  StudentAssessmentSubmission,
  StudentReadinessBooking,
  EvaluationControlRoomProps,
  DossierTabKey,
} from './types'
import { computeStudentJourneyPosition } from './journeyPosition'
import { computeNetPayableFee, toTitleCase } from '@/lib/cohortFinance'

export type {
  StudentDetail,
  StudentAssessmentSubmission,
  StudentReadinessBooking,
  EvaluationControlRoomProps,
  DossierTabKey,
}
export { FOUNDATIONAL_CARDS_DEF } from './types'
export { computeStudentJourneyPosition }

// Modular Components
import { AdminBottomSaveBar } from '@/app/(admin)/admin/_components/AdminBottomSaveBar'
import { DossierSidebarNav } from './DossierSidebarNav'
import { OverviewTab } from './tabs/OverviewTab'
import { CreditsTab } from './tabs/CreditsTab'
import { FeesTab } from './tabs/FeesTab'
import { ProfileTab } from './tabs/ProfileTab'
import { AccountTab } from './tabs/AccountTab'
import { AdmissionsTab } from './tabs/AdmissionsTab'
import { StagesTab } from './tabs/StagesTab'
import { AssessmentTab } from './tabs/AssessmentTab'
import { ChecklistTab } from './tabs/ChecklistTab'
import { AccessTab } from './tabs/AccessTab'
import { FollowupsTab } from './tabs/FollowupsTab'

// Modular Modals
import { ResetProgressModal } from './modals/ResetProgressModal'
import { ConfirmDialog, ConfirmDialogConfig } from './modals/ConfirmDialog'
import { DiffModal, FieldDiff } from './modals/DiffModal'
import { PasswordModal } from './modals/PasswordModal'
import { VerificationModal } from './modals/VerificationModal'
import { DeleteCandidateModal } from './modals/DeleteCandidateModal'
import { IssueSeatOfferModal } from './modals/IssueSeatOfferModal'

export const EvaluationControlRoom: React.FC<EvaluationControlRoomProps> = ({
  student: initialStudent,
  candidates = [],
  financialDefaults,
  assessments = [],
  readinessBooking = null,
  paymentGateways = [],
  activities = [],
}) => {
  const [student, setStudent] = useState<StudentDetail>(initialStudent)
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<DossierTabKey>('overview')

  const defaultGw = paymentGateways.find((g) => g.isDefault) || paymentGateways[0]
  const [paymentGatewayId, setPaymentGatewayId] = useState<string | null>(
    initialStudent.paymentGatewayId || defaultGw?.id || null
  )
  const [isIssueOfferModalOpen, setIsIssueOfferModalOpen] = useState(false)

  const [assessmentsList, setAssessmentsList] = useState(assessments)
  useEffect(() => {
    setAssessmentsList(assessments)
  }, [assessments])

  const latestAssessment = assessmentsList && assessmentsList.length > 0 ? assessmentsList[0] : null
  const journeyPos = useMemo(
    () => computeStudentJourneyPosition(student, latestAssessment, readinessBooking),
    [student, latestAssessment, readinessBooking]
  )

  // Edit Mode & Feedback
  const [isEditMode, setIsEditMode] = useState(false)
  const [isPending, startTransition] = useTransition()
  const [feedbackMessage, setFeedbackMessage] = useState<{
    type: 'success' | 'error' | 'info'
    text: string
  } | null>(null)

  // Modals State
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogConfig | null>(null)
  const [diffModal, setDiffModal] = useState<{ isOpen: boolean; diffs: FieldDiff[] } | null>(null)
  const [isMediaPickerOpen, setIsMediaPickerOpen] = useState(false)
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false)
  const [isVerificationModalOpen, setIsVerificationModalOpen] = useState(false)
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
  const [isResetProgressModalOpen, setIsResetProgressModalOpen] = useState(false)

  // Form Fields State
  const [email, setEmail] = useState(initialStudent.email || '')
  const [name, setName] = useState(toTitleCase(initialStudent.name || ''))
  const [avatar, setAvatar] = useState(initialStudent.avatar || '')
  const [phone, setPhone] = useState(initialStudent.phone || '')
  const [linkedin, setLinkedin] = useState(initialStudent.linkedin || '')
  const [background, setBackground] = useState(initialStudent.background || 'UX and UI designers')
  const [cohort, setCohort] = useState(initialStudent.cohort || 'cohort-1')
  const [assignedPod, setAssignedPod] = useState(initialStudent.assignedPod || 'unassigned')

  // Admissions & Decisions
  const [isVerified, setIsVerified] = useState(initialStudent.isVerified)
  const [status, setStatus] = useState(initialStudent.status)
  const [decisionDate, setDecisionDate] = useState(
    initialStudent.decisionDate ? new Date(initialStudent.decisionDate).toISOString().slice(0, 10) : ''
  )
  const [rejectionReason, setRejectionReason] = useState(initialStudent.rejectionReason || 'portfolio_gap')
  const [facultyNotes, setFacultyNotes] = useState(initialStudent.facultyNotes || '')
  const [feedbackToCandidate, setFeedbackToCandidate] = useState(initialStudent.feedbackToCandidate || '')

  // Selection Stages 1-5
  const [stage1Completed, setStage1Completed] = useState(initialStudent.stage1Completed ?? true)
  const [speakingTaskStatus, setSpeakingTaskStatus] = useState(initialStudent.speakingTaskStatus || 'pending')
  const [speakingTaskUrl, setSpeakingTaskUrl] = useState(
    initialStudent.speakingTaskUrl || latestAssessment?.videoPublicUrl || ''
  )
  const [speakingTaskScore, setSpeakingTaskScore] = useState<number | ''>(
    initialStudent.speakingTaskScore !== null && initialStudent.speakingTaskScore !== undefined
      ? initialStudent.speakingTaskScore
      : ''
  )
  const [speakingTaskNotes, setSpeakingTaskNotes] = useState(initialStudent.speakingTaskNotes || '')
  const [thinkingTaskStatus, setThinkingTaskStatus] = useState(initialStudent.thinkingTaskStatus || 'pending')
  const [thinkingTaskUrl, setThinkingTaskUrl] = useState(initialStudent.thinkingTaskUrl || '')
  const [thinkingTaskScore, setThinkingTaskScore] = useState<number | ''>(
    initialStudent.thinkingTaskScore !== null && initialStudent.thinkingTaskScore !== undefined
      ? initialStudent.thinkingTaskScore
      : ''
  )
  const [thinkingTaskNotes, setThinkingTaskNotes] = useState(initialStudent.thinkingTaskNotes || '')
  const [directionPreference, setDirectionPreference] = useState(initialStudent.directionPreference || 'agentic_ux')
  const [conversationStatus, setConversationStatus] = useState(initialStudent.conversationStatus || 'not_scheduled')
  const [conversationDate, setConversationDate] = useState(
    initialStudent.conversationDate ? new Date(initialStudent.conversationDate).toISOString().slice(0, 16) : ''
  )
  const [interviewer, setInterviewer] = useState(initialStudent.interviewer || 'Juily & JB')
  const [conversationNotes, setConversationNotes] = useState(initialStudent.conversationNotes || '')

  // Pre-flight checklist
  const [checklistHardware, setChecklistHardware] = useState(initialStudent.checklistHardware ?? false)
  const [checklistTools, setChecklistTools] = useState(initialStudent.checklistTools ?? false)
  const [checklistAttendance, setChecklistAttendance] = useState(initialStudent.checklistAttendance ?? false)
  const [checklistIntegrity, setChecklistIntegrity] = useState(initialStudent.checklistIntegrity ?? false)
  const [checklistDiscoveryBooked, setChecklistDiscoveryBooked] = useState(initialStudent.checklistDiscoveryBooked ?? false)

  // Milestone events
  const rawSocialShares = initialStudent.creditEvents?.socialShares as Record<string, boolean> | undefined
  const initialSocialShares = {
    whatsapp: Boolean(rawSocialShares?.whatsapp ?? rawSocialShares?.twitter ?? (initialStudent.creditEvents?.socialShareCompleted ?? false)),
    linkedin: Boolean(rawSocialShares?.linkedin ?? (initialStudent.creditEvents?.socialShareCompleted ?? false)),
    facebook: Boolean(rawSocialShares?.facebook ?? (initialStudent.creditEvents?.socialShareCompleted ?? false)),
    instagram: Boolean(rawSocialShares?.instagram ?? (initialStudent.creditEvents?.socialShareCompleted ?? false)),
    twitter: false,
  }

  const initialCreditEvents = {
    accountCreated: initialStudent.creditEvents?.accountCreated ?? true,
    applicationSubmitted:
      initialStudent.creditEvents?.applicationSubmitted ??
      Boolean(initialStudent.assessmentSubmitted),
    // Saturday Readiness Session credit (+₹2,000) is ONLY awarded when explicitly toggled on by admin
    readinessBooked: Boolean(initialStudent.creditEvents?.readinessBooked),
    socialShareCompleted: initialStudent.creditEvents?.socialShareCompleted ?? false,
    socialShares: {
      whatsapp: initialSocialShares.whatsapp,
      linkedin: initialSocialShares.linkedin,
      facebook: initialSocialShares.facebook,
      instagram: initialSocialShares.instagram,
      twitter: false,
    },
  }

  interface AdminCreditEventsState {
    accountCreated: boolean
    applicationSubmitted: boolean
    readinessBooked: boolean
    socialShareCompleted: boolean
    socialShares: {
      whatsapp?: boolean
      linkedin?: boolean
      facebook?: boolean
      instagram?: boolean
      twitter?: boolean
    }
  }

  const [creditEvents, setCreditEvents] = useState<AdminCreditEventsState>(initialCreditEvents)

  const computeCreditsFromEvents = (events: AdminCreditEventsState) => {
    const accAmt = financialDefaults?.accountCreatedCredit ?? 2000
    const appAmt = financialDefaults?.applicationSubmittedCredit ?? 4000
    const readAmt = financialDefaults?.readinessSessionCredit ?? 2000
    const shareAmt = financialDefaults?.socialSharePlatformCredit ?? 500
    const maxShareAmt = financialDefaults?.maxSocialShareCredit ?? 2000
    const maxCap = financialDefaults?.maxMilestoneCredits ?? 10000

    let total = 0
    if (events.accountCreated ?? true) total += accAmt
    if (events.applicationSubmitted) total += appAmt
    if (events.readinessBooked) total += readAmt
    const shares = events.socialShares || {}
    const socialCount = [shares.whatsapp, shares.linkedin, shares.facebook, shares.instagram].filter(Boolean).length
    total += Math.min(maxShareAmt, socialCount * shareAmt)
    return Math.min(maxCap, total)
  }

  // Credits are strictly computed from active milestone events (no manual override)
  const [credits, setCredits] = useState<number>(() => computeCreditsFromEvents(initialCreditEvents))
  const [scholarshipBand, setScholarshipBand] = useState<string>(initialStudent.scholarshipBand || 'none')
  const [scholarshipAmount, setScholarshipAmount] = useState<number>(initialStudent.scholarshipAmount ?? 0)
  const [additionalDiscount, setAdditionalDiscount] = useState<number>(initialStudent.additionalDiscount ?? 0)
  const [additionalDiscountReason, setAdditionalDiscountReason] = useState<string>(initialStudent.additionalDiscountReason || '')
  const [hasUiuxAddon, setHasUiuxAddon] = useState<boolean>(initialStudent.hasUiuxAddon || false)
  const [uiuxAddonFee, setUiuxAddonFee] = useState<number>(
    initialStudent.uiuxAddonFee ?? financialDefaults?.uiuxAddonFee ?? 20000
  )
  const [paymentOption, setPaymentOption] = useState<string>(initialStudent.paymentOption || 'unpaid')
  const [applyCreditsToEmi, setApplyCreditsToEmi] = useState<boolean>(initialStudent.applyCreditsToEmi ?? false)
  const [applyScholarshipToEmi, setApplyScholarshipToEmi] = useState<boolean>(initialStudent.applyScholarshipToEmi ?? false)
  const [depositPaid, setDepositPaid] = useState<boolean>(initialStudent.depositPaid ?? false)
  const [depositPaidAt, setDepositPaidAt] = useState<string>(
    initialStudent.depositPaidAt ? new Date(initialStudent.depositPaidAt).toISOString().slice(0, 16) : ''
  )
  const [depositTransactionRef, setDepositTransactionRef] = useState<string>(initialStudent.depositTransactionRef || '')
  const [depositNotes, setDepositNotes] = useState<string>(initialStudent.depositNotes || '')
  const [remainingPaid, setRemainingPaid] = useState<boolean>(initialStudent.remainingPaid ?? false)
  const [remainingPaidAt, setRemainingPaidAt] = useState<string>(
    initialStudent.remainingPaidAt ? new Date(initialStudent.remainingPaidAt).toISOString().slice(0, 16) : ''
  )
  const [remainingTransactionRef, setRemainingTransactionRef] = useState<string>(initialStudent.remainingTransactionRef || '')
  const [remainingNotes, setRemainingNotes] = useState<string>(initialStudent.remainingNotes || '')
  const [installments, setInstallments] = useState<Array<{
    number: number
    label: string
    amount: number
    dueDate?: string
    paid: boolean
    paidAt?: string
  }>>(initialStudent.installments || [])
  const [paymentNotes, setPaymentNotes] = useState<string>(initialStudent.paymentNotes || '')
  const [seatConfirmed, setSeatConfirmed] = useState<boolean>(initialStudent.seatConfirmed ?? false)
  const [seatConfirmedAt, setSeatConfirmedAt] = useState<string>(
    initialStudent.seatConfirmedAt ? new Date(initialStudent.seatConfirmedAt).toISOString().slice(0, 16) : ''
  )

  // Access & Gating
  const [canAccessSyllabus, setCanAccessSyllabus] = useState(initialStudent.canAccessSyllabus ?? false)
  const [canSubmitTasks, setCanSubmitTasks] = useState(initialStudent.canSubmitTasks ?? true)
  const [canViewPodRoster, setCanViewPodRoster] = useState(initialStudent.canViewPodRoster ?? false)
  const [customNotice, setCustomNotice] = useState(initialStudent.customNotice || '')
  const [isSuspended, setIsSuspended] = useState(initialStudent.isSuspended ?? false)

  // Gates 1-8
  const [gates, setGates] = useState<GatesProgress>({
    gate1_aptitude: initialStudent.gatesProgress?.gate1_aptitude || false,
    gate2_creative: initialStudent.gatesProgress?.gate2_creative || false,
    gate3_speaking: initialStudent.gatesProgress?.gate3_speaking || false,
    gate4_literacy: initialStudent.gatesProgress?.gate4_literacy || false,
    gate5_readiness: initialStudent.gatesProgress?.gate5_readiness || false,
    gate6_interview: initialStudent.gatesProgress?.gate6_interview || false,
    gate7_technical: initialStudent.gatesProgress?.gate7_technical || false,
    gate8_board: initialStudent.gatesProgress?.gate8_board || false,
  })

  // Recalculate net payable fee using centralized single source of truth
  const baseFee = financialDefaults?.launchOfferFee ?? 130000
  const depositAmount = financialDefaults?.depositAmount ?? 10000
  const effectiveAddonFee = financialDefaults?.uiuxAddonFee ?? uiuxAddonFee ?? 20000
  const discountedFee = computeNetPayableFee({
    launchOfferFee: baseFee,
    credits,
    scholarshipAmount,
    additionalDiscount,
    hasUiuxAddon,
    uiuxAddonFee: effectiveAddonFee,
  })

  // 4x EMI calculation with separate toggles for credits and scholarship
  const emiCreditsDeduction = applyCreditsToEmi ? credits : 0
  const emiScholarshipDeduction = applyScholarshipToEmi ? scholarshipAmount : 0
  const emiFee = computeNetPayableFee({
    launchOfferFee: baseFee,
    credits: emiCreditsDeduction,
    scholarshipAmount: emiScholarshipDeduction,
    additionalDiscount,
    hasUiuxAddon,
    uiuxAddonFee: effectiveAddonFee,
  })

  const netPayableFee = paymentOption === 'instalments_4x' ? emiFee : discountedFee
  const remainingFee = Math.max(0, netPayableFee - (depositPaid ? depositAmount : 0))

  const generateEqualInstallments = (balanceToSplit: number) => {
    const single = Math.round(balanceToSplit / 4)
    const now = new Date()
    return [1, 2, 3, 4].map((num) => {
      const due = new Date(now.getFullYear(), now.getMonth() + num, 10)
      return {
        number: num,
        label: `Instalment ${num} of 4`,
        amount: single,
        dueDate: due.toISOString().slice(0, 10),
        paid: false,
      }
    })
  }

  const handleToggleApplyCreditsToEmi = (apply: boolean) => {
    setApplyCreditsToEmi(apply)
    if (paymentOption === 'instalments_4x') {
      const nextCredits = apply ? credits : 0
      const nextEmiFee = computeNetPayableFee({
        launchOfferFee: baseFee,
        credits: nextCredits,
        scholarshipAmount: applyScholarshipToEmi ? scholarshipAmount : 0,
        additionalDiscount,
        hasUiuxAddon,
        uiuxAddonFee: effectiveAddonFee,
      })
      const balance = Math.max(0, nextEmiFee - (depositPaid ? depositAmount : 0))
      setInstallments(generateEqualInstallments(balance))
      notify('info', apply ? `Milestone credits (-₹${credits.toLocaleString('en-IN')}) applied to EMI.` : 'Milestone credits removed from EMI.')
    }
  }

  const handleToggleApplyScholarshipToEmi = (apply: boolean) => {
    setApplyScholarshipToEmi(apply)
    if (paymentOption === 'instalments_4x') {
      const nextScholarship = apply ? scholarshipAmount : 0
      const nextEmiFee = computeNetPayableFee({
        launchOfferFee: baseFee,
        credits: applyCreditsToEmi ? credits : 0,
        scholarshipAmount: nextScholarship,
        additionalDiscount,
        hasUiuxAddon,
        uiuxAddonFee: effectiveAddonFee,
      })
      const balance = Math.max(0, nextEmiFee - (depositPaid ? depositAmount : 0))
      setInstallments(generateEqualInstallments(balance))
      notify('info', apply ? `Scholarship (-₹${scholarshipAmount.toLocaleString('en-IN')}) applied to EMI.` : 'Scholarship removed from EMI.')
    }
  }

  const handlePaymentOptionChange = (newOption: string) => {
    setPaymentOption(newOption)
    if (newOption === 'instalments_4x') {
      const balance = Math.max(0, emiFee - (depositPaid ? depositAmount : 0))
      setInstallments(generateEqualInstallments(balance))
    }
  }

  const handleToggleInstallmentPaid = (index: number) => {
    const updated = installments.map((inst, idx) => {
      if (idx === index) {
        const nextPaid = !inst.paid
        return {
          ...inst,
          paid: nextPaid,
          paidAt: nextPaid ? new Date().toISOString() : undefined,
        }
      }
      return inst
    })
    setInstallments(updated)
  }

  const handleUpdateInstallment = (idx: number, field: 'transactionRef' | 'notes' | 'dueDate' | 'amount', value: any) => {
    const updated = [...installments]
    if (updated[idx]) {
      updated[idx] = { ...updated[idx], [field]: value }
      setInstallments(updated)
    }
  }

  const handleRegenerateInstallments = () => {
    const emiTotal = paymentOption === 'instalments_4x' ? emiFee : discountedFee
    const balance = Math.max(0, emiTotal - (depositPaid ? depositAmount : 0))
    setInstallments(generateEqualInstallments(balance))
    notify('info', 'Generated 4 equal monthly instalments schedule.')
  }

  const totalPaid = (() => {
    let sum = 0
    if (depositPaid) sum += depositAmount
    if (paymentOption === 'one_time') {
      if (remainingPaid) sum += remainingFee
    } else if (paymentOption === 'instalments_4x' || installments.length > 0) {
      installments.forEach((inst) => {
        if (inst.paid) sum += inst.amount
      })
    }
    return sum
  })()

  const balanceDue = Math.max(0, netPayableFee - totalPaid)

  const handleScholarshipBandChange = (band: string) => {
    setScholarshipBand(band)
    if (band === 'higher_100') setScholarshipAmount(financialDefaults?.scholarshipHigher ?? 20000)
    else if (band === 'moderate_80') setScholarshipAmount(financialDefaults?.scholarshipModerate ?? 10000)
    else if (band === 'none') setScholarshipAmount(0)
    // Keep user's custom-typed scholarship amount if band === 'custom'
  }

  const handleToggleCreditEvent = (eventKey: 'accountCreated' | 'applicationSubmitted' | 'readinessBooked' | 'socialShareCompleted') => {
    if (eventKey === 'socialShareCompleted') {
      const nextVal = !creditEvents.socialShareCompleted
      const nextShares = {
        whatsapp: nextVal,
        linkedin: nextVal,
        facebook: nextVal,
        instagram: nextVal,
        twitter: false,
      }
      const nextEvents = {
        ...creditEvents,
        socialShareCompleted: nextVal,
        socialShares: nextShares,
      }
      setCreditEvents(nextEvents)
      setCredits(computeCreditsFromEvents(nextEvents))
    } else {
      const nextVal = !creditEvents[eventKey]
      const nextEvents = { ...creditEvents, [eventKey]: nextVal }
      setCreditEvents(nextEvents)
      setCredits(computeCreditsFromEvents(nextEvents))
    }
  }

  const handleToggleSocialPlatform = (platform: 'whatsapp' | 'linkedin' | 'facebook' | 'instagram') => {
    const currentVal = Boolean(creditEvents.socialShares?.[platform])
    const nextShares = {
      ...creditEvents.socialShares,
      [platform]: !currentVal,
      twitter: false,
    }
    const allShared = [nextShares.whatsapp, nextShares.linkedin, nextShares.facebook, nextShares.instagram].filter(Boolean).length === 4
    const nextEvents = {
      ...creditEvents,
      socialShares: nextShares,
      socialShareCompleted: allShared,
    }
    setCreditEvents(nextEvents)
    setCredits(computeCreditsFromEvents(nextEvents))
  }

  const notify = (type: 'success' | 'error' | 'info', text: string) => {
    setFeedbackMessage({ type, text })
    setTimeout(() => {
      setFeedbackMessage(null)
    }, 5000)
  }

  const resetFormToSaved = () => {
    setName(toTitleCase(student.name || ''))
    setEmail(student.email || '')
    setAvatar(student.avatar || '')
    setPhone(student.phone || '')
    setLinkedin(student.linkedin || '')
    setBackground(student.background || 'UX and UI designers')
    setCohort(student.cohort || 'cohort-1')
    setAssignedPod(student.assignedPod || 'unassigned')

    setIsVerified(student.isVerified)
    setStatus(student.status)
    setDecisionDate(
      student.decisionDate ? new Date(student.decisionDate).toISOString().slice(0, 10) : ''
    )
    setRejectionReason(student.rejectionReason || 'portfolio_gap')
    setFacultyNotes(student.facultyNotes || '')
    setFeedbackToCandidate(student.feedbackToCandidate || '')

    setStage1Completed(student.stage1Completed ?? true)
    setSpeakingTaskStatus(student.speakingTaskStatus || 'pending')
    setSpeakingTaskUrl(student.speakingTaskUrl || latestAssessment?.videoPublicUrl || '')
    setSpeakingTaskScore(
      student.speakingTaskScore !== null && student.speakingTaskScore !== undefined
        ? student.speakingTaskScore
        : ''
    )
    setSpeakingTaskNotes(student.speakingTaskNotes || '')

    setThinkingTaskStatus(student.thinkingTaskStatus || 'pending')
    setThinkingTaskUrl(student.thinkingTaskUrl || '')
    setThinkingTaskScore(
      student.thinkingTaskScore !== null && student.thinkingTaskScore !== undefined
        ? student.thinkingTaskScore
        : ''
    )
    setThinkingTaskNotes(student.thinkingTaskNotes || '')

    setDirectionPreference(student.directionPreference || 'agentic_ux')
    setConversationStatus(student.conversationStatus || 'not_scheduled')
    setConversationDate(
      student.conversationDate ? new Date(student.conversationDate).toISOString().slice(0, 16) : ''
    )
    setInterviewer(student.interviewer || 'Juily & JB')
    setConversationNotes(student.conversationNotes || '')

    setGates(
      student.gatesProgress || {
        gate1_aptitude: false,
        gate2_creative: false,
        gate3_speaking: false,
        gate4_literacy: false,
        gate5_readiness: false,
        gate6_interview: false,
        gate7_technical: false,
        gate8_board: false,
      }
    )

    setChecklistHardware(Boolean(student.checklistHardware))
    setChecklistTools(Boolean(student.checklistTools))
    setChecklistAttendance(Boolean(student.checklistAttendance))
    setChecklistIntegrity(Boolean(student.checklistIntegrity))
    setChecklistDiscoveryBooked(Boolean(student.checklistDiscoveryBooked))

    const rawShares = student.creditEvents?.socialShares as Record<string, boolean> | undefined
    const studentSocialShares = {
      whatsapp: Boolean(rawShares?.whatsapp ?? rawShares?.twitter ?? (student.creditEvents?.socialShareCompleted ?? false)),
      linkedin: Boolean(rawShares?.linkedin ?? (student.creditEvents?.socialShareCompleted ?? false)),
      facebook: Boolean(rawShares?.facebook ?? (student.creditEvents?.socialShareCompleted ?? false)),
      instagram: Boolean(rawShares?.instagram ?? (student.creditEvents?.socialShareCompleted ?? false)),
      twitter: false,
    }
    const studentEvents = {
      accountCreated: student.creditEvents?.accountCreated ?? true,
      applicationSubmitted:
        student.creditEvents?.applicationSubmitted ??
        Boolean(student.assessmentSubmitted),
      readinessBooked: Boolean(student.creditEvents?.readinessBooked),
      socialShareCompleted: student.creditEvents?.socialShareCompleted ?? false,
      socialShares: {
        whatsapp: studentSocialShares.whatsapp,
        linkedin: studentSocialShares.linkedin,
        facebook: studentSocialShares.facebook,
        instagram: studentSocialShares.instagram,
        twitter: false,
      },
    }
    setCreditEvents(studentEvents)
    setCredits(computeCreditsFromEvents(studentEvents))
    setPaymentGatewayId(student.paymentGatewayId || defaultGw?.id || null)
  }

  const computeChangedFields = (): FieldDiff[] => {
    const diffs: FieldDiff[] = []
    const formatBool = (val: boolean, t = 'Yes', f = 'No') => (val ? t : f)

    if ((student.name || '').trim() !== (name || '').trim()) {
      diffs.push({ field: 'Full Name', before: student.name || '—', after: name || '—' })
    }
    if ((student.email || '').trim() !== (email || '').trim()) {
      diffs.push({ field: 'Email Address', before: student.email || '—', after: email || '—' })
    }
    if ((student.phone || '') !== (phone || '')) {
      diffs.push({ field: 'Phone Number', before: student.phone || '—', after: phone || '—' })
    }
    if ((student.linkedin || '') !== (linkedin || '')) {
      diffs.push({ field: 'LinkedIn Profile', before: student.linkedin || '—', after: linkedin || '—' })
    }
    if ((student.background || '') !== (background || '')) {
      diffs.push({ field: 'Candidate Background', before: student.background || '—', after: background || '—' })
    }
    if ((student.cohort || 'cohort-1') !== (cohort || 'cohort-1')) {
      diffs.push({ field: 'Target Cohort', before: student.cohort || 'cohort-1', after: cohort || 'cohort-1' })
    }
    if ((student.assignedPod || 'unassigned') !== (assignedPod || 'unassigned')) {
      diffs.push({ field: 'Studio Pod', before: student.assignedPod || 'unassigned', after: assignedPod || 'unassigned' })
    }
    if (student.status !== status) {
      diffs.push({ field: 'Application Status', before: student.status, after: status })
    }
    if (Boolean(student.isVerified) !== isVerified) {
      diffs.push({ field: 'Verification Status', before: formatBool(Boolean(student.isVerified), 'Verified', 'Unverified'), after: formatBool(isVerified, 'Verified', 'Unverified') })
    }
    if (Boolean(student.isSuspended) !== isSuspended) {
      diffs.push({ field: 'Account Suspension', before: formatBool(Boolean(student.isSuspended), 'Suspended', 'Active'), after: formatBool(isSuspended, 'Suspended', 'Active') })
    }
    if ((student.scholarshipBand || 'none') !== scholarshipBand) {
      diffs.push({ field: 'Scholarship Band', before: student.scholarshipBand || 'none', after: scholarshipBand })
    }
    if ((student.scholarshipAmount ?? 0) !== scholarshipAmount) {
      diffs.push({
        field: 'Scholarship Amount',
        before: `₹${(student.scholarshipAmount ?? 0).toLocaleString('en-IN')}`,
        after: `₹${scholarshipAmount.toLocaleString('en-IN')}`,
      })
    }
    if ((student.additionalDiscount ?? 0) !== additionalDiscount) {
      diffs.push({
        field: 'Additional Discount',
        before: `₹${(student.additionalDiscount ?? 0).toLocaleString('en-IN')}`,
        after: `₹${additionalDiscount.toLocaleString('en-IN')}`,
      })
    }
    if (Boolean(student.hasUiuxAddon) !== hasUiuxAddon) {
      diffs.push({
        field: 'UI/UX Crash Course Add-on',
        before: student.hasUiuxAddon ? `Included (+₹${uiuxAddonFee.toLocaleString('en-IN')})` : 'Not Included',
        after: hasUiuxAddon ? `Included (+₹${uiuxAddonFee.toLocaleString('en-IN')})` : 'Not Included',
      })
    }
    if ((student.paymentOption || 'unpaid') !== paymentOption) {
      diffs.push({ field: 'Payment Option', before: student.paymentOption || 'unpaid', after: paymentOption })
    }
    if (Boolean(student.applyCreditsToEmi) !== applyCreditsToEmi) {
      diffs.push({
        field: 'Apply Milestone Credits to EMI',
        before: formatBool(Boolean(student.applyCreditsToEmi), `Enabled (-₹${credits.toLocaleString('en-IN')})`, 'Disabled'),
        after: formatBool(applyCreditsToEmi, `Enabled (-₹${credits.toLocaleString('en-IN')})`, 'Disabled'),
      })
    }
    if (Boolean(student.applyScholarshipToEmi) !== applyScholarshipToEmi) {
      diffs.push({
        field: 'Apply Scholarship to EMI',
        before: formatBool(Boolean(student.applyScholarshipToEmi), `Enabled (-₹${scholarshipAmount.toLocaleString('en-IN')})`, 'Disabled'),
        after: formatBool(applyScholarshipToEmi, `Enabled (-₹${scholarshipAmount.toLocaleString('en-IN')})`, 'Disabled'),
      })
    }
    if (Boolean(student.depositPaid) !== depositPaid) {
      diffs.push({ field: 'Seat Booking Deposit', before: formatBool(Boolean(student.depositPaid), 'Paid', 'Unpaid'), after: formatBool(depositPaid, 'Paid', 'Unpaid') })
    }
    if ((student.depositTransactionRef || '') !== (depositTransactionRef || '')) {
      diffs.push({ field: 'Deposit UTR / Transaction ID', before: student.depositTransactionRef || '—', after: depositTransactionRef || '—' })
    }
    if ((student.depositNotes || '') !== (depositNotes || '')) {
      diffs.push({ field: 'Deposit Notes', before: student.depositNotes || '—', after: depositNotes || '—' })
    }
    if (Boolean(student.remainingPaid) !== remainingPaid) {
      diffs.push({ field: 'Remaining Balance Payment', before: formatBool(Boolean(student.remainingPaid), 'Paid in Full', 'Pending'), after: formatBool(remainingPaid, 'Paid in Full', 'Pending') })
    }
    if ((student.remainingTransactionRef || '') !== (remainingTransactionRef || '')) {
      diffs.push({ field: 'Remaining UTR / Transaction ID', before: student.remainingTransactionRef || '—', after: remainingTransactionRef || '—' })
    }
    if ((student.remainingNotes || '') !== (remainingNotes || '')) {
      diffs.push({ field: 'Remaining Payment Notes', before: student.remainingNotes || '—', after: remainingNotes || '—' })
    }
    if (Boolean(student.seatConfirmed) !== seatConfirmed) {
      diffs.push({ field: 'Seat Formally Confirmed', before: formatBool(Boolean(student.seatConfirmed), 'Confirmed', 'Unconfirmed'), after: formatBool(seatConfirmed, 'Confirmed', 'Unconfirmed') })
    }
    if ((student.creditsEarned ?? 2000) !== credits) {
      diffs.push({
        field: 'Credits Earned',
        before: `₹${(student.creditsEarned ?? 2000).toLocaleString('en-IN')}`,
        after: `₹${credits.toLocaleString('en-IN')}`,
      })
    }
    if (JSON.stringify(student.creditEvents || {}) !== JSON.stringify(creditEvents || {})) {
      diffs.push({
        field: 'Milestone & Social Share Credits',
        before: 'Previous milestones configuration',
        after: 'Updated milestones configuration',
      })
    }
    if ((student.speakingTaskStatus || 'pending') !== speakingTaskStatus) {
      diffs.push({ field: 'Speaking Task Status', before: student.speakingTaskStatus || 'pending', after: speakingTaskStatus })
    }
    if ((student.speakingTaskUrl || '') !== (speakingTaskUrl || '')) {
      diffs.push({ field: 'Speaking Task Video URL', before: student.speakingTaskUrl || '—', after: speakingTaskUrl || '—' })
    }
    if ((student.speakingTaskScore ?? '') !== (speakingTaskScore === '' ? '' : Number(speakingTaskScore))) {
      diffs.push({ field: 'Speaking Task Score', before: `${student.speakingTaskScore ?? '—'}`, after: `${speakingTaskScore || '—'}` })
    }
    if ((student.speakingTaskNotes || '') !== (speakingTaskNotes || '')) {
      diffs.push({ field: 'Speaking Task Notes', before: student.speakingTaskNotes || '—', after: speakingTaskNotes || '—' })
    }
    if ((student.thinkingTaskStatus || 'pending') !== thinkingTaskStatus) {
      diffs.push({ field: 'Thinking Task Status', before: student.thinkingTaskStatus || 'pending', after: thinkingTaskStatus })
    }
    if ((student.thinkingTaskUrl || '') !== (thinkingTaskUrl || '')) {
      diffs.push({ field: 'Thinking Task URL', before: student.thinkingTaskUrl || '—', after: thinkingTaskUrl || '—' })
    }
    if ((student.thinkingTaskScore ?? '') !== (thinkingTaskScore === '' ? '' : Number(thinkingTaskScore))) {
      diffs.push({ field: 'Thinking Task Score', before: `${student.thinkingTaskScore ?? '—'}`, after: `${thinkingTaskScore || '—'}` })
    }
    if ((student.thinkingTaskNotes || '') !== (thinkingTaskNotes || '')) {
      diffs.push({ field: 'Thinking Task Notes', before: student.thinkingTaskNotes || '—', after: thinkingTaskNotes || '—' })
    }
    if ((student.directionPreference || '') !== (directionPreference || '')) {
      diffs.push({ field: 'Direction Preference', before: student.directionPreference || '—', after: directionPreference || '—' })
    }
    if ((student.conversationStatus || 'not_scheduled') !== conversationStatus) {
      diffs.push({ field: 'Conversation Status', before: student.conversationStatus || 'not_scheduled', after: conversationStatus })
    }
    if ((student.interviewer || '') !== (interviewer || '')) {
      diffs.push({ field: 'Interviewer', before: student.interviewer || '—', after: interviewer || '—' })
    }
    if ((student.conversationNotes || '') !== (conversationNotes || '')) {
      diffs.push({ field: 'Conversation Notes', before: student.conversationNotes || '—', after: conversationNotes || '—' })
    }
    if (
      Boolean(student.checklistHardware) !== checklistHardware ||
      Boolean(student.checklistTools) !== checklistTools ||
      Boolean(student.checklistAttendance) !== checklistAttendance ||
      Boolean(student.checklistIntegrity) !== checklistIntegrity ||
      Boolean(student.checklistDiscoveryBooked) !== checklistDiscoveryBooked
    ) {
      diffs.push({ field: 'Pre-flight Checklist', before: 'Updated checklist status', after: 'New checklist status' })
    }
    if (JSON.stringify(student.gatesProgress || {}) !== JSON.stringify(gates || {})) {
      diffs.push({ field: 'Selection Gates 1-8', before: 'Updated gates criteria', after: 'New gates criteria' })
    }
    if (Boolean(student.canAccessSyllabus) !== canAccessSyllabus) {
      diffs.push({ field: 'Syllabus Access', before: formatBool(Boolean(student.canAccessSyllabus)), after: formatBool(canAccessSyllabus) })
    }
    if (Boolean(student.canSubmitTasks) !== canSubmitTasks) {
      diffs.push({ field: 'Task Submissions', before: formatBool(Boolean(student.canSubmitTasks)), after: formatBool(canSubmitTasks) })
    }
    if (Boolean(student.canViewPodRoster) !== canViewPodRoster) {
      diffs.push({ field: 'Pod Roster View', before: formatBool(Boolean(student.canViewPodRoster)), after: formatBool(canViewPodRoster) })
    }
    if ((student.customNotice || '') !== (customNotice || '')) {
      diffs.push({ field: 'Custom Notice', before: student.customNotice || '—', after: customNotice || '—' })
    }
    if ((student.facultyNotes || '') !== (facultyNotes || '')) {
      diffs.push({ field: 'Faculty Notes', before: student.facultyNotes || '—', after: facultyNotes || '—' })
    }
    if ((student.rejectionReason || '') !== (rejectionReason || '')) {
      diffs.push({ field: 'Rejection Reason', before: student.rejectionReason || '—', after: rejectionReason || '—' })
    }
    if ((student.feedbackToCandidate || '') !== (feedbackToCandidate || '')) {
      diffs.push({ field: 'Feedback to Candidate', before: student.feedbackToCandidate || '—', after: feedbackToCandidate || '—' })
    }
    if ((student.paymentNotes || '') !== (paymentNotes || '')) {
      diffs.push({ field: 'Payment Notes', before: student.paymentNotes || '—', after: paymentNotes || '—' })
    }
    if (JSON.stringify(student.installments || []) !== JSON.stringify(installments || [])) {
      diffs.push({ field: 'Instalments Schedule', before: 'Updated instalments', after: 'New instalments' })
    }
    if ((student.paymentGatewayId || defaultGw?.id || '') !== (paymentGatewayId || defaultGw?.id || '')) {
      const oldGw = paymentGateways.find((g) => g.id === (student.paymentGatewayId || defaultGw?.id))
      const newGw = paymentGateways.find((g) => g.id === (paymentGatewayId || defaultGw?.id))
      diffs.push({
        field: 'Assigned Payment Gateway',
        before: oldGw?.label || student.paymentGatewayId || 'Default',
        after: newGw?.label || paymentGatewayId || 'Default',
      })
    }

    return diffs
  }

  const handleInitiateSave = () => {
    const diffs = computeChangedFields()
    if (diffs.length === 0) {
      notify('info', 'No changes detected to save.')
      setIsEditMode(false)
      return
    }
    setDiffModal({ isOpen: true, diffs })
  }

  const handleSave = () => {
    startTransition(async () => {
      const payload: StudentFullUpdateData = {
        name,
        email,
        avatar: avatar || null,
        phone: phone || null,
        linkedin: linkedin || null,
        background,
        cohort,
        cohortSlug: cohort,
        assignedPod,
        status,
        isVerified,
        isSuspended,
        decisionDate: decisionDate || null,
        rejectionReason: status === 'not_selected' ? rejectionReason : null,
        facultyNotes: facultyNotes || null,
        feedbackToCandidate: status === 'not_selected' ? feedbackToCandidate : null,

        stage1Completed,
        speakingTaskStatus,
        speakingTaskUrl: speakingTaskUrl || null,
        speakingTaskScore: speakingTaskScore === '' ? null : Number(speakingTaskScore),
        speakingTaskNotes: speakingTaskNotes || null,
        thinkingTaskStatus,
        thinkingTaskUrl: thinkingTaskUrl || null,
        thinkingTaskScore: thinkingTaskScore === '' ? null : Number(thinkingTaskScore),
        thinkingTaskNotes: thinkingTaskNotes || null,
        directionPreference,
        conversationStatus,
        conversationDate: conversationDate || null,
        interviewer: interviewer || null,
        conversationNotes: conversationNotes || null,

        gatesProgress: gates,

        checklistHardware,
        checklistTools,
        checklistAttendance,
        checklistIntegrity,
        checklistDiscoveryBooked,

        creditsEarned: credits,
        scholarshipBand,
        scholarshipAmount,
        additionalDiscount,
        additionalDiscountReason: additionalDiscountReason || null,
        hasUiuxAddon,
        uiuxAddonFee: hasUiuxAddon ? effectiveAddonFee : 0,
        netPayableFee: netPayableFee,
        finalFee: netPayableFee,
        paymentOption,
        paymentGatewayId: paymentGatewayId || null,
        applyCreditsToEmi,
        applyScholarshipToEmi,
        depositPaid,
        depositPaidAt: depositPaid ? (depositPaidAt || new Date().toISOString()) : null,
        depositTransactionRef: depositTransactionRef || null,
        depositNotes: depositNotes || null,
        remainingPaid,
        remainingPaidAt: remainingPaid ? (remainingPaidAt || new Date().toISOString()) : null,
        remainingTransactionRef: remainingTransactionRef || null,
        remainingNotes: remainingNotes || null,
        installments,
        paymentNotes: paymentNotes || null,
        seatConfirmed,
        seatConfirmedAt: seatConfirmed ? (seatConfirmedAt || new Date().toISOString()) : null,
        creditEvents,

        canAccessSyllabus,
        canSubmitTasks,
        canViewPodRoster,
        customNotice: customNotice || null,
      }

      const res = await updateStudentFullAction(student.id, payload)
      if (res.success && res.student) {
        const updatedStudent = res.student
        setStudent((prev) => ({
          ...prev,
          ...updatedStudent,
          installments: updatedStudent.installments ?? [],
          updatedAt: new Date(),
        }))
        setIsEditMode(false)
        notify('success', 'Candidate dossier and settings saved successfully.')
      } else {
        notify('error', res.error || 'Failed to save changes')
      }
    })
  }

  // Quick Action Dialog Triggers
  const promptApproveVerification = () => {
    setIsVerificationModalOpen(true)
  }

  const promptRevokeVerification = () => {
    setConfirmDialog({
      isOpen: true,
      title: `Revoke Verification for ${name || student.name}?`,
      description: `Are you sure you want to revoke verification? This will revert their status to "Pending Verification" and lock frontend portal access until re-verified.`,
      confirmLabel: 'Revoke Verification',
      variant: 'danger',
      onConfirm: async () => {
        startTransition(async () => {
          const res = await revokeStudentVerificationAction(student.id)
          if (res.success) {
            setIsVerified(false)
            setStatus('pending_verification')
            setStudent((prev) => ({ ...prev, isVerified: false, status: 'pending_verification' }))
            notify('success', 'Verification revoked. Candidate status reverted to Pending Verification.')
          } else {
            notify('error', res.error || 'Failed to revoke verification')
          }
        })
      },
    })
  }

  const promptSelectCandidate = () => {
    setIsIssueOfferModalOpen(true)
  }

  const promptRevokeOffer = () => {
    setConfirmDialog({
      isOpen: true,
      title: `Revoke Seat Offer for ${name || student.name}?`,
      description: `Are you sure you want to revoke the seat offer? Their status will be reverted to "Under Review".`,
      confirmLabel: 'Revoke Offer',
      variant: 'danger',
      onConfirm: async () => {
        startTransition(async () => {
          const res = await revokeCandidateOfferAction(student.id)
          if (res.success) {
            setStatus('under_review')
            setStudent((prev) => ({ ...prev, status: 'under_review' }))
            notify('success', 'Seat offer revoked. Candidate status reverted to Under Review.')
          } else {
            notify('error', res.error || 'Failed to revoke offer')
          }
        })
      },
    })
  }

  const promptRevertEnrolment = () => {
    setConfirmDialog({
      isOpen: true,
      title: `Revert Enrolment for ${name || student.name}?`,
      description: `Are you sure you want to undo enrolment? This will reset seat confirmation and deposit payment, returning their status to "Selected".`,
      confirmLabel: 'Revert Enrolment',
      variant: 'danger',
      onConfirm: async () => {
        startTransition(async () => {
          const res = await revertStudentEnrolmentAction(student.id)
          if (res.success) {
            setStatus('selected')
            setSeatConfirmed(false)
            setDepositPaid(false)
            setStudent((prev) => ({
              ...prev,
              status: 'selected',
              seatConfirmed: false,
              depositPaid: false,
            }))
            notify('success', 'Enrolment reverted. Status returned to Selected (Deposit Pending).')
          } else {
            notify('error', res.error || 'Failed to revert enrolment')
          }
        })
      },
    })
  }

  const handleToggleSuspension = () => {
    startTransition(async () => {
      const res = await toggleStudentSuspensionAction(student.id)
      if (res.success) {
        setIsSuspended(res.isSuspended ?? !isSuspended)
        setStudent((prev) => ({ ...prev, isSuspended: res.isSuspended ?? !prev.isSuspended }))
        notify('success', res.message || 'Suspension state updated.')
      } else {
        notify('error', res.error || 'Failed to toggle suspension')
      }
    })
  }

  const promptToggleSuspension = () => {
    setConfirmDialog({
      isOpen: true,
      title: isSuspended ? `Unlock Student Account?` : `Suspend Student Account?`,
      description: isSuspended
        ? `Are you sure you want to restore portal access for ${name || student.name}? The student will be able to log in normally again.`
        : `Are you sure you want to suspend ${name || student.name}'s account? This will immediately terminate access and block them from logging in until unsuspended.`,
      confirmLabel: isSuspended ? 'Unlock Account' : 'Suspend Account',
      variant: isSuspended ? 'yellow' : 'danger',
      onConfirm: () => handleToggleSuspension(),
    })
  }

  const promptUnlockNextAttempt = () => {
    setConfirmDialog({
      isOpen: true,
      title: 'Unlock Next Assessment Attempt?',
      description: `This will reset the assessment submission lock for ${name || 'applicant'}, allowing them to retake the adaptive questionnaire.`,
      confirmLabel: 'Unlock Attempt',
      variant: 'yellow',
      onConfirm: async () => {
        startTransition(async () => {
          const res = await unlockNextAttemptAction(student.id)
          if (res.success) {
            setStudent((prev) => ({ ...prev, assessmentSubmitted: false }))
            notify('success', 'Next assessment attempt unlocked for applicant.')
            router.refresh()
          } else {
            notify('error', res.error || 'Failed to unlock attempt.')
          }
        })
      },
    })
  }

  const handleToggleGate = (gateKey: keyof GatesProgress) => {
    const nextGates: GatesProgress = {
      ...gates,
      [gateKey]: !gates[gateKey],
    }
    setGates(nextGates)

    startTransition(async () => {
      const res = await updateStudentGatesAction(student.id, nextGates)
      if (res.success) {
        if (res.creditsEarned !== undefined) {
          setCredits(res.creditsEarned)
        }
        notify('success', 'Gate updated.')
      }
    })
  }

  const initials = (name || student.name || 'Candidate')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase())
    .join('')

  return (
    <div className="space-y-5 font-sans">
      {/* Toast Feedback Notification */}
      {feedbackMessage && (
        <div
          className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-xl border shadow-xl transition-all ${
            feedbackMessage.type === 'success'
              ? 'bg-[#132855] text-[#fffc6a] border-[#fffc6a]/40 shadow-xl'
              : feedbackMessage.type === 'info'
              ? 'bg-[#132855] text-white border-slate-700 shadow-xl'
              : 'bg-red-950 text-red-200 border-red-800'
          }`}
        >
          <span className="font-bold text-sm">
            {feedbackMessage.type === 'success' ? '✓' : feedbackMessage.type === 'info' ? 'ℹ' : '⚠️'}
          </span>
          <span className="text-xs font-medium">{feedbackMessage.text}</span>
          <button
            onClick={() => setFeedbackMessage(null)}
            className="ml-2 text-xs opacity-70 hover:opacity-100"
          >
            ✕
          </button>
        </div>
      )}

      {/* Top Header Bar: Back link + Switcher + Save Button */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-1">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/students"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--line-2)] bg-white hover:bg-slate-50 text-xs font-medium text-[var(--fg-2)] hover:text-[var(--ink)] transition-colors shadow-2xs"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Admissions Pipeline</span>
          </Link>
          <span className="text-xs text-[var(--dim)]">/</span>
          {candidates && candidates.length > 0 ? (
            <StudentSwitcherCombobox
              currentStudentId={student.id}
              currentStudentUuid={student.uuid}
              currentStudentName={name || student.name}
              currentStudentStatus={status || student.status}
              currentStudentCohort={cohort || student.cohort}
              candidates={candidates}
            />
          ) : (
            <span className="text-xs font-medium text-[var(--ink)] truncate max-w-xs">
              {name || student.name}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2.5 self-end sm:self-auto">
          <span className="text-xs text-[var(--dim)] hidden md:inline">
            Updated {new Date(student.updatedAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}
          </span>

          {!isEditMode ? (
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-100 text-[11px] font-medium text-[var(--fg-2)] border border-slate-200">
                <Lock className="w-3 h-3 text-[var(--dim)]" />
                <span>Viewing Mode</span>
              </span>

              <button
                type="button"
                onClick={() => {
                  setIsEditMode(true)
                  notify('info', 'Edit mode activated. You can now modify fields and save when done.')
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-[var(--ink)] font-semibold text-xs tracking-tight transition-colors shadow-2xs border border-[var(--line-2)] cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5 text-[var(--ink)]" />
                <span>Edit Dossier</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-amber-50 text-[11px] font-medium text-amber-800 border border-amber-200">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                <span>Editing Mode</span>
              </span>

              <button
                type="button"
                onClick={() => {
                  resetFormToSaved()
                  setIsEditMode(false)
                  notify('info', 'Edit cancelled. Changes reverted.')
                }}
                disabled={isPending}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-[var(--line-2)] bg-white hover:bg-slate-50 text-[var(--fg-2)] hover:text-[var(--ink)] font-medium text-xs transition-colors cursor-pointer shadow-2xs"
              >
                <X className="w-3.5 h-3.5" />
                <span>Cancel</span>
              </button>

              <button
                type="button"
                onClick={handleInitiateSave}
                disabled={isPending}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--yellow)] hover:bg-[#fff952] text-[var(--ink)] font-semibold text-xs tracking-tight transition-colors shadow-2xs border border-transparent disabled:opacity-50 cursor-pointer"
              >
                {isPending ? (
                  <span>Saving...</span>
                ) : (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Save Changes {computeChangedFields().length > 0 ? `(${computeChangedFields().length})` : ''}</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Standard AdminBottomSaveBar when in Edit Mode */}
      <AdminBottomSaveBar
        visible={isEditMode}
        hasChanges={computeChangedFields().length > 0}
        changesCount={computeChangedFields().length}
        isSaving={isPending}
        onSave={handleInitiateSave}
        saveLabel={`Save Changes${computeChangedFields().length > 0 ? ` (${computeChangedFields().length})` : ''}`}
        savingLabel="Saving Dossier..."
        onCancel={() => {
          resetFormToSaved()
          setIsEditMode(false)
          notify('info', 'Edit cancelled. Changes reverted.')
        }}
        cancelLabel="Cancel"
        message="Editing Candidate Dossier"
        showUnsavedBadge
        showShortcut
      />

      {/* Main Two-Column Layout */}
      <div className="flex flex-col lg:flex-row gap-5 items-start">
        {/* Left Column Menu Navigation */}
        <DossierSidebarNav
          activeTab={activeTab === 'gates' ? 'stages' : activeTab}
          setActiveTab={setActiveTab}
          studentName={name || student.name}
          avatar={avatar}
          initials={initials}
          status={status}
          seatConfirmed={seatConfirmed}
          credits={credits}
          netPayableFee={netPayableFee}
          gatesCount={Object.values(gates).filter(Boolean).length}
          latestAssessmentScore={latestAssessment?.totalAutoScore}
          followupsCount={activities.length}
        />

        {/* Right Column: Tab Panels */}
        <div className="flex-1 min-w-0 w-full">
          {activeTab === 'overview' && (
            <OverviewTab
              student={student}
              name={name}
              email={email}
              phone={phone}
              avatar={avatar}
              initials={initials}
              cohort={cohort}
              assignedPod={assignedPod}
              status={status}
              seatConfirmed={seatConfirmed}
              isVerified={isVerified}
              isSuspended={isSuspended}
              scholarshipBand={scholarshipBand}
              credits={credits}
              netPayableFee={netPayableFee}
              totalPaid={totalPaid}
              gates={gates}
              checklistHardware={checklistHardware}
              checklistTools={checklistTools}
              checklistAttendance={checklistAttendance}
              checklistIntegrity={checklistIntegrity}
              checklistDiscoveryBooked={checklistDiscoveryBooked}
              background={background}
              linkedin={linkedin}
              speakingTaskStatus={speakingTaskStatus}
              speakingTaskScore={speakingTaskScore}
              thinkingTaskStatus={thinkingTaskStatus}
              thinkingTaskScore={thinkingTaskScore}
              conversationStatus={conversationStatus}
              interviewer={interviewer}
              directionPreference={directionPreference}
              canAccessSyllabus={canAccessSyllabus}
              canSubmitTasks={canSubmitTasks}
              canViewPodRoster={canViewPodRoster}
              latestAssessment={latestAssessment}
              journeyPos={journeyPos}
              isPending={isPending}
              setActiveTab={setActiveTab}
              onApproveVerification={promptApproveVerification}
              onRevokeVerification={promptRevokeVerification}
              onSelectCandidate={promptSelectCandidate}
              onRevokeOffer={promptRevokeOffer}
              onRevertEnrolment={promptRevertEnrolment}
              onOpenPasswordModal={() => setIsPasswordModalOpen(true)}
              onOpenResetProgressModal={() => setIsResetProgressModalOpen(true)}
              onUnlockAttempt={promptUnlockNextAttempt}
              onToggleSuspension={promptToggleSuspension}
              onDeleteCandidate={() => setIsDeleteModalOpen(true)}
            />
          )}

          {activeTab === 'credits' && (
            <CreditsTab
              isEditMode={isEditMode}
              credits={credits}
              financialDefaults={financialDefaults}
              creditEvents={creditEvents}
              handleToggleCreditEvent={handleToggleCreditEvent}
              handleToggleSocialPlatform={handleToggleSocialPlatform}
              onSwitchToFees={() => setActiveTab('fees')}
            />
          )}

          {activeTab === 'fees' && (
            <FeesTab
              isEditMode={isEditMode}
              credits={credits}
              scholarshipBand={scholarshipBand}
              handleScholarshipBandChange={handleScholarshipBandChange}
              scholarshipAmount={scholarshipAmount}
              setScholarshipAmount={setScholarshipAmount}
              additionalDiscount={additionalDiscount}
              setAdditionalDiscount={setAdditionalDiscount}
              additionalDiscountReason={additionalDiscountReason}
              setAdditionalDiscountReason={setAdditionalDiscountReason}
              hasUiuxAddon={hasUiuxAddon}
              setHasUiuxAddon={setHasUiuxAddon}
              uiuxAddonFee={uiuxAddonFee}
              setUiuxAddonFee={setUiuxAddonFee}
              financialDefaults={financialDefaults}
              netPayableFee={netPayableFee}
              baseFee={baseFee}
              paymentOption={paymentOption}
              handlePaymentOptionChange={handlePaymentOptionChange}
              applyCreditsToEmi={applyCreditsToEmi}
              handleToggleApplyCreditsToEmi={handleToggleApplyCreditsToEmi}
              applyScholarshipToEmi={applyScholarshipToEmi}
              handleToggleApplyScholarshipToEmi={handleToggleApplyScholarshipToEmi}
              seatConfirmedAt={seatConfirmedAt}
              setSeatConfirmedAt={setSeatConfirmedAt}
              depositPaid={depositPaid}
              setDepositPaid={setDepositPaid}
              depositPaidAt={depositPaidAt}
              setDepositPaidAt={setDepositPaidAt}
              depositAmount={depositAmount}
              depositTransactionRef={depositTransactionRef}
              setDepositTransactionRef={setDepositTransactionRef}
              depositNotes={depositNotes}
              setDepositNotes={setDepositNotes}
              seatConfirmed={seatConfirmed}
              setSeatConfirmed={setSeatConfirmed}
              totalPaid={totalPaid}
              balanceDue={balanceDue}
              remainingFee={remainingFee}
              remainingPaid={remainingPaid}
              setRemainingPaid={setRemainingPaid}
              remainingPaidAt={remainingPaidAt}
              setRemainingPaidAt={setRemainingPaidAt}
              remainingTransactionRef={remainingTransactionRef}
              setRemainingTransactionRef={setRemainingTransactionRef}
              remainingNotes={remainingNotes}
              setRemainingNotes={setRemainingNotes}
              installments={installments}
              handleToggleInstallmentPaid={handleToggleInstallmentPaid}
              handleUpdateInstallment={handleUpdateInstallment}
              handleRegenerateInstallments={handleRegenerateInstallments}
              generateEqualInstallments={generateEqualInstallments}
              paymentNotes={paymentNotes}
              setPaymentNotes={setPaymentNotes}
              onSwitchToCredits={() => setActiveTab('credits')}
              paymentGatewayId={paymentGatewayId}
              setPaymentGatewayId={setPaymentGatewayId}
              paymentGateways={paymentGateways}
            />
          )}

          {activeTab === 'profile' && (
            <ProfileTab
              isEditMode={isEditMode}
              name={name}
              setName={setName}
              email={email}
              setEmail={setEmail}
              phone={phone}
              setPhone={setPhone}
              linkedin={linkedin}
              setLinkedin={setLinkedin}
              background={background}
              setBackground={setBackground}
              cohort={cohort}
              setCohort={setCohort}
              assignedPod={assignedPod}
              setAssignedPod={setAssignedPod}
              avatar={avatar}
              setAvatar={setAvatar}
              onOpenMediaPicker={() => setIsMediaPickerOpen(true)}
            />
          )}

          {activeTab === 'account' && (
            <AccountTab
              email={email}
              newPassword={''}
              setNewPassword={() => {}}
              generateRandomPassword={() => {}}
              sendPasswordUpdateEmail={true}
              setSendPasswordUpdateEmail={() => {}}
              handleChangePassword={() => setIsPasswordModalOpen(true)}
              isPending={isPending}
              isVerified={isVerified}
              promptApproveVerification={promptApproveVerification}
              promptRevokeVerification={promptRevokeVerification}
              isSuspended={isSuspended}
              handleToggleSuspension={handleToggleSuspension}
              promptDeleteCandidate={() => setIsDeleteModalOpen(true)}
              notify={notify}
            />
          )}

          {activeTab === 'admissions' && (
            <AdmissionsTab
              isEditMode={isEditMode}
              status={status}
              setStatus={setStatus}
              decisionDate={decisionDate}
              setDecisionDate={setDecisionDate}
              rejectionReason={rejectionReason}
              setRejectionReason={setRejectionReason}
              facultyNotes={facultyNotes}
              setFacultyNotes={setFacultyNotes}
              feedbackToCandidate={feedbackToCandidate}
              setFeedbackToCandidate={setFeedbackToCandidate}
            />
          )}

          {(activeTab === 'stages' || activeTab === 'gates') && (
            <StagesTab
              isEditMode={isEditMode}
              stage1Completed={stage1Completed}
              setStage1Completed={setStage1Completed}
              speakingTaskStatus={speakingTaskStatus}
              setSpeakingTaskStatus={setSpeakingTaskStatus}
              speakingTaskUrl={speakingTaskUrl}
              setSpeakingTaskUrl={setSpeakingTaskUrl}
              speakingTaskScore={speakingTaskScore}
              setSpeakingTaskScore={setSpeakingTaskScore}
              speakingTaskNotes={speakingTaskNotes}
              setSpeakingTaskNotes={setSpeakingTaskNotes}
              thinkingTaskStatus={thinkingTaskStatus}
              setThinkingTaskStatus={setThinkingTaskStatus}
              thinkingTaskUrl={thinkingTaskUrl}
              setThinkingTaskUrl={setThinkingTaskUrl}
              thinkingTaskScore={thinkingTaskScore}
              setThinkingTaskScore={setThinkingTaskScore}
              thinkingTaskNotes={thinkingTaskNotes}
              setThinkingTaskNotes={setThinkingTaskNotes}
              directionPreference={directionPreference}
              setDirectionPreference={setDirectionPreference}
              conversationStatus={conversationStatus}
              setConversationStatus={setConversationStatus}
              conversationDate={conversationDate}
              setConversationDate={setConversationDate}
              interviewer={interviewer}
              setInterviewer={setInterviewer}
              conversationNotes={conversationNotes}
              setConversationNotes={setConversationNotes}
            />
          )}

          {activeTab === 'assessment' && (
            <AssessmentTab
              latestAssessment={latestAssessment}
              student={student}
            />
          )}

          {activeTab === 'checklist' && (
            <ChecklistTab
              isEditMode={isEditMode}
              checklistHardware={checklistHardware}
              setChecklistHardware={setChecklistHardware}
              checklistTools={checklistTools}
              setChecklistTools={setChecklistTools}
              checklistAttendance={checklistAttendance}
              setChecklistAttendance={setChecklistAttendance}
              checklistIntegrity={checklistIntegrity}
              setChecklistIntegrity={setChecklistIntegrity}
              checklistDiscoveryBooked={checklistDiscoveryBooked}
              setChecklistDiscoveryBooked={setChecklistDiscoveryBooked}
            />
          )}

          {activeTab === 'access' && (
            <AccessTab
              isEditMode={isEditMode}
              canAccessSyllabus={canAccessSyllabus}
              setCanAccessSyllabus={setCanAccessSyllabus}
              canSubmitTasks={canSubmitTasks}
              setCanSubmitTasks={setCanSubmitTasks}
              canViewPodRoster={canViewPodRoster}
              setCanViewPodRoster={setCanViewPodRoster}
              customNotice={customNotice}
              setCustomNotice={setCustomNotice}
            />
          )}

          {activeTab === 'followups' && (
            <FollowupsTab
              student={student}
              activities={activities}
              onNotify={notify}
              onRefresh={() => router.refresh()}
            />
          )}
        </div>
      </div>

      {/* Bottom spacer so fixed save bar doesn't obscure content at page end */}
      {isEditMode && <AdminBottomSaveBar.Spacer />}

      {/* R2 Media Picker Modal */}
      <MediaPickerModal
        isOpen={isMediaPickerOpen}
        onClose={() => setIsMediaPickerOpen(false)}
        onSelect={(selected) => {
          setAvatar(selected.url)
          setIsMediaPickerOpen(false)
          notify('success', `Selected image: ${selected.filename}`)
        }}
        context="student"
        initialFolderSlug="student-work"
        acceptedTypes="image"
        title="Choose Candidate Avatar from Cloudflare R2"
      />

      {/* Change Password Modal */}
      <PasswordModal
        isOpen={isPasswordModalOpen}
        onClose={() => setIsPasswordModalOpen(false)}
        studentId={student.id}
        studentName={name || student.name}
        onSuccess={(msg) => notify('success', msg)}
        onError={(err) => notify('error', err)}
      />

      {/* Verification Approval Modal */}
      <VerificationModal
        isOpen={isVerificationModalOpen}
        onClose={() => setIsVerificationModalOpen(false)}
        studentId={student.id}
        studentName={name || student.name}
        studentEmail={email || student.email}
        onSuccess={(msg) => {
          setIsVerified(true)
          const nextStatus = status === 'pending_verification' ? 'verified' : status
          setStatus(nextStatus)
          setStudent((prev) => ({ ...prev, isVerified: true, status: nextStatus }))
          notify('success', msg)
          router.refresh()
        }}
        onError={(err) => notify('error', err)}
      />

      {/* Delete Candidate Modal */}
      <DeleteCandidateModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        studentId={student.id}
        studentName={name || student.name}
        studentEmail={email || student.email}
        isPermanent={Boolean(student.deletedAt)}
        onError={(err) => notify('error', err)}
      />

      {/* Journey Progress Reset Modal */}
      <ResetProgressModal
        isOpen={isResetProgressModalOpen}
        onClose={() => setIsResetProgressModalOpen(false)}
        studentId={student.id}
        studentName={name || student.name}
        currentStage={journeyPos.stageNumber}
        currentCardsCount={journeyPos.cardsExploredCount}
        onSuccess={(updatedStudent) => {
          setStudent((prev) => ({
            ...prev,
            ...updatedStudent,
            installments: updatedStudent.installments ?? prev.installments,
            updatedAt: new Date(),
          }))
          setIsVerified(Boolean(updatedStudent.isVerified))
          setStatus(updatedStudent.status)
          setCredits(updatedStudent.creditsEarned ?? 2000)
          if (updatedStudent.decisionDate) {
            setDecisionDate(new Date(updatedStudent.decisionDate).toISOString().slice(0, 10))
          } else {
            setDecisionDate('')
          }
          if (updatedStudent.creditEvents) {
            setCreditEvents(updatedStudent.creditEvents as any)
          }
          if ((updatedStudent.activeJourneyStage ?? 1) <= 3) {
            setAssessmentsList([])
            setSpeakingTaskUrl('')
            setSpeakingTaskNotes('')
            setSpeakingTaskScore('')
            setSpeakingTaskStatus('pending')
            setThinkingTaskUrl('')
            setThinkingTaskNotes('')
            setThinkingTaskScore('')
            setThinkingTaskStatus('pending')
          }
          notify('success', `Journey progress updated to Stage ${updatedStudent.activeJourneyStage || 2}.`)
          router.refresh()
        }}
      />

      {/* Confirm Dialog */}
      <ConfirmDialog
        dialog={confirmDialog}
        onClose={() => setConfirmDialog(null)}
      />

      {/* Save Diff Modal */}
      <DiffModal
        isOpen={Boolean(diffModal?.isOpen)}
        onClose={() => setDiffModal(null)}
        studentName={name || student.name}
        diffs={diffModal?.diffs || []}
        isPending={isPending}
        onConfirmSave={() => {
          setDiffModal(null)
          handleSave()
        }}
      />

      {/* Issue Seat Offer Modal with Gateway Assignment */}
      <IssueSeatOfferModal
        isOpen={isIssueOfferModalOpen}
        onClose={() => setIsIssueOfferModalOpen(false)}
        studentId={student.id}
        studentName={name || student.name}
        currentGatewayId={paymentGatewayId}
        paymentGateways={paymentGateways}
        onSuccess={(assignedGwId) => {
          setStatus('selected')
          setPaymentGatewayId(assignedGwId)
          setStudent((prev) => ({ ...prev, status: 'selected', paymentGatewayId: assignedGwId }))
          notify('success', 'Candidate selected! Formal seat offer issued with assigned payment gateway.')
          router.refresh()
        }}
        onError={(err) => notify('error', err)}
      />
    </div>
  )
}
export default EvaluationControlRoom
