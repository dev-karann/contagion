import {
  StudentDetail,
  StudentAssessmentSubmission,
  StudentReadinessBooking,
  StudentJourneyPositionInfo,
  FOUNDATIONAL_CARDS_DEF,
} from './types'

export function computeStudentJourneyPosition(
  student: StudentDetail,
  latestAssessment?: StudentAssessmentSubmission | null,
  readinessBooking?: StudentReadinessBooking | null
): StudentJourneyPositionInfo {
  const rawCards = Array.isArray(student.cardsExplored) ? student.cardsExplored : []
  const cardsReadList = rawCards.filter((id) =>
    FOUNDATIONAL_CARDS_DEF.some((c) => c.id === id)
  )
  const cardsPendingList = FOUNDATIONAL_CARDS_DEF.filter(
    (c) => !cardsReadList.includes(c.id)
  ).map((c) => c.id)
  const cardsExploredCount = cardsReadList.length

  const assessmentProgress = student.assessmentProgress as {
    step?: number
    answers?: Record<string, any>
    route?: any
  } | null

  const draftStep = assessmentProgress?.step !== undefined ? Number(assessmentProgress.step) : 0
  const isAssessmentSubmitted = Boolean(
    student.assessmentSubmitted ||
    latestAssessment?.status === 'submitted' ||
    latestAssessment?.status === 'reviewed'
  )

  const hasVideo = Boolean(
    latestAssessment?.videoPublicUrl ||
    (latestAssessment?.answers as any[])?.some((a) => a.key === 'video_response' && a.answer)
  )

  const videoFailed = Boolean(
    latestAssessment?.status === 'submitted' && !hasVideo
  )

  let sessionBookingStatus: 'none' | 'booked' | 'attended' | 'missed' = 'none'
  if (readinessBooking) {
    if (readinessBooking.attended) {
      sessionBookingStatus = 'attended'
    } else if (readinessBooking.passSent && !readinessBooking.attended) {
      sessionBookingStatus = 'missed'
    } else {
      sessionBookingStatus = 'booked'
    }
  } else if (student.creditEvents?.readinessBooked) {
    if (student.status === 'selected' || student.status === 'enrolled') {
      sessionBookingStatus = 'attended'
    } else {
      sessionBookingStatus = 'booked'
    }
  } else if ((student.checklist as any)?.attendance === false && student.checklistSubmittedAt) {
    sessionBookingStatus = 'missed'
  }

  // 1. Stage 1: Unverified
  if (!student.isVerified || student.status === 'pending_verification') {
    return {
      stageNumber: 1,
      stageName: 'Sign up & Registration',
      substepNumber: 'Substep 1.2: Admissions Desk Verification',
      title: 'Pending Admissions Desk Verification',
      description: 'Candidate signed up and claimed ₹2,000 credit bonus. Profile waiting for admissions verification to unlock candidate portal.',
      badgeVariant: 'amber',
      nextTriggerKey: 'app_unlocked',
      nextTriggerName: 'Account Verification & Access Unlocked',
      cardsExploredCount,
      cardsReadList,
      cardsPendingList,
      assessmentStep: draftStep,
      isDraft: false,
      hasVideo,
      videoStatus: 'pending',
      sessionBookingStatus,
    }
  }

  // Determine if candidate has submitted or advanced to post-assessment decisions
  const isCandidateSubmitted = Boolean(
    isAssessmentSubmitted ||
    student.status === 'under_review' ||
    student.status === 'submitted' ||
    student.status === 'selected' ||
    student.status === 'enrolled' ||
    student.status === 'on_hold' ||
    student.status === 'not_selected'
  )

  // 2. Stage 2: Cards unread (< 5) — applies whenever candidate has not submitted assessment
  if (!isCandidateSubmitted && cardsExploredCount < 5) {
    const pendingCount = 5 - cardsExploredCount
    return {
      stageNumber: 2,
      stageName: 'Five Foundational Cards',
      substepNumber: 'Substep 2.1: Cards Inactivity (48h)',
      title: `${cardsExploredCount} of 5 Foundational Cards Read (${pendingCount} Pending)`,
      description: 'Candidate unlocked portal access. Reading the 5 syllabus cards (Programme, Studio, Selection, Fees, Credits) before beginning adaptive assessment.',
      badgeVariant: 'yellow',
      nextTriggerKey: 'intro_pending',
      nextTriggerName: 'Follow-up: 5 Deep-Dive Cards Unread',
      cardsExploredCount,
      cardsReadList,
      cardsPendingList,
      assessmentStep: draftStep,
      isDraft: false,
      hasVideo,
      videoStatus: 'pending',
      sessionBookingStatus,
    }
  }

  // 3. Stage 3: Adaptive Assessment — candidate has unlocked assessment (5 cards read) but not yet submitted
  if (!isCandidateSubmitted) {
    if (videoFailed) {
      return {
        stageNumber: 3,
        stageName: 'Adaptive Assessment',
        substepNumber: 'Substep 3.5: Video Upload Error',
        title: 'Video Response Processing Failed',
        description: 'Candidate assessment video upload failed or was corrupted. Prompting candidate to retry or email recording.',
        badgeVariant: 'rose',
        nextTriggerKey: 'video_upload_error',
        nextTriggerName: 'Prompt: Re-upload Video Response',
        cardsExploredCount,
        cardsReadList,
        cardsPendingList,
        assessmentStep: draftStep,
        isDraft: true,
        hasVideo: false,
        videoStatus: 'failed',
        sessionBookingStatus,
      }
    }
    if (draftStep >= 16 && !hasVideo) {
      return {
        stageNumber: 3,
        stageName: 'Adaptive Assessment',
        substepNumber: 'Substep 3.4: Video Pending (24h)',
        title: 'Written Questions Answered · 2-Min Video Response Pending',
        description: 'All 16 written questions answered. Awaiting 2-minute webcam or smartphone video response.',
        badgeVariant: 'blue',
        nextTriggerKey: 'video_pending',
        nextTriggerName: 'Follow-up: Video Response Pending (24h)',
        cardsExploredCount,
        cardsReadList,
        cardsPendingList,
        assessmentStep: draftStep,
        isDraft: true,
        hasVideo: false,
        videoStatus: 'pending',
        sessionBookingStatus,
      }
    }
    if (draftStep > 0) {
      return {
        stageNumber: 3,
        stageName: 'Adaptive Assessment',
        substepNumber: 'Substep 3.1: Incomplete Assessment',
        title: `Assessment Draft in Progress (Step ${draftStep} of 16 Answered)`,
        description: 'Candidate started the 16-step adaptive assessment. Answers are saved as draft in database.',
        badgeVariant: 'yellow',
        nextTriggerKey: 'incomplete_application',
        nextTriggerName: 'Follow-up: Assessment Incomplete (24h Reminder)',
        cardsExploredCount,
        cardsReadList,
        cardsPendingList,
        assessmentStep: draftStep,
        isDraft: true,
        hasVideo,
        videoStatus: hasVideo ? 'uploaded' : 'pending',
        sessionBookingStatus,
      }
    }
    return {
      stageNumber: 3,
      stageName: 'Adaptive Assessment',
      substepNumber: 'Stage 3 Entrance',
      title: '5 of 5 Cards Read · Ready to Start Assessment',
      description: 'Foundational cards complete. Candidate is eligible to take the 16-step assessment for +₹4,000 credit bonus.',
      badgeVariant: 'emerald',
      nextTriggerKey: 'incomplete_application',
      nextTriggerName: 'Adaptive Assessment (Step 1)',
      cardsExploredCount,
      cardsReadList,
      cardsPendingList,
      assessmentStep: 0,
      isDraft: false,
      hasVideo: false,
      videoStatus: 'not_started',
      sessionBookingStatus,
    }
  }

  // 4. Stage 5: Saturday Readiness Sessions (for enrolled or session-booked candidates)
  if (student.status === 'enrolled' || sessionBookingStatus === 'attended') {
    return {
      stageNumber: 5,
      stageName: 'Saturday Readiness Sessions',
      substepNumber: 'Substep 5.2: Session Attended',
      title: 'Saturday Studio Session Attended (+₹2,000 Credits)',
      description: 'Candidate attended in-person studio session in Shivajinagar, Pune. Final tuition discount unlocked.',
      badgeVariant: 'emerald',
      nextTriggerKey: 'session_post_attended',
      nextTriggerName: 'Session Attended (+₹2,000 Credits)',
      cardsExploredCount,
      cardsReadList,
      cardsPendingList,
      assessmentStep: 16,
      isDraft: false,
      hasVideo,
      videoStatus: 'completed',
      sessionBookingStatus,
    }
  }
  if (sessionBookingStatus === 'missed') {
    return {
      stageNumber: 5,
      stageName: 'Saturday Readiness Sessions',
      substepNumber: 'Substep 5.3: Missed Session',
      title: 'Missed Saturday Studio Session',
      description: 'Candidate missed their scheduled Saturday session. Reschedule link sent to candidate.',
      badgeVariant: 'amber',
      nextTriggerKey: 'session_post_missed',
      nextTriggerName: 'Missed Session / Reschedule Spot',
      cardsExploredCount,
      cardsReadList,
      cardsPendingList,
      assessmentStep: 16,
      isDraft: false,
      hasVideo,
      videoStatus: 'completed',
      sessionBookingStatus,
    }
  }
  if (sessionBookingStatus === 'booked') {
    return {
      stageNumber: 5,
      stageName: 'Saturday Readiness Sessions',
      substepNumber: 'Substep 5.1: 24h Reminder',
      title: 'Saturday Studio Spot Reserved',
      description: 'Candidate booked upcoming Saturday session. 24h venue reminder queued.',
      badgeVariant: 'blue',
      nextTriggerKey: 'session_reminder_24h',
      nextTriggerName: 'Saturday Session: 24h Venue & Spot Reminder',
      cardsExploredCount,
      cardsReadList,
      cardsPendingList,
      assessmentStep: 16,
      isDraft: false,
      hasVideo,
      videoStatus: 'completed',
      sessionBookingStatus,
    }
  }

  // 5. Stage 4: Admissions Evaluation & Decision
  if (student.status === 'selected') {
    return {
      stageNumber: 4,
      stageName: 'Admissions Evaluation',
      substepNumber: 'Substep 4.2: Application Decision',
      title: 'Admissions Decision: Selected (Offer Extended)',
      description: 'Candidate admitted to the 12-seat pod. Launch offer & seat reservation timeline active.',
      badgeVariant: 'emerald',
      nextTriggerKey: 'user_selection',
      nextTriggerName: 'Application Decision (Selected)',
      cardsExploredCount,
      cardsReadList,
      cardsPendingList,
      assessmentStep: 16,
      isDraft: false,
      hasVideo,
      videoStatus: 'completed',
      sessionBookingStatus,
    }
  }
  if (student.status === 'not_selected') {
    return {
      stageNumber: 4,
      stageName: 'Admissions Evaluation',
      substepNumber: 'Substep 4.3: Cohort Cap Decision',
      title: 'Admissions Decision: Cohort Cap Reached (Not Selected)',
      description: 'Cohort capacity reached for 12-seat pod. Candidate notified with faculty feedback.',
      badgeVariant: 'amber',
      nextTriggerKey: 'user_not_selection',
      nextTriggerName: 'Application Decision (Not Selected)',
      cardsExploredCount,
      cardsReadList,
      cardsPendingList,
      assessmentStep: 16,
      isDraft: false,
      hasVideo,
      videoStatus: 'completed',
      sessionBookingStatus,
    }
  }
  if (student.status === 'on_hold') {
    return {
      stageNumber: 4,
      stageName: 'Admissions Evaluation',
      substepNumber: 'Substep 4.1: Application On Hold',
      title: 'Admissions Decision: On Hold',
      description: 'Application under faculty deliberation or waitlist consideration for upcoming pod.',
      badgeVariant: 'yellow',
      nextTriggerKey: 'on_hold',
      nextTriggerName: 'Application Status: On Hold',
      cardsExploredCount,
      cardsReadList,
      cardsPendingList,
      assessmentStep: 16,
      isDraft: false,
      hasVideo,
      videoStatus: 'completed',
      sessionBookingStatus,
    }
  }

  // Default Stage 4 Submitted
  return {
    stageNumber: 4,
    stageName: 'Admissions Evaluation',
    substepNumber: 'Substep 4.1: Faculty Review',
    title: 'Assessment Submitted · Under Faculty Review',
    description: 'Assessment completed with video response (+₹4,000 milestone bonus added). Waiting for faculty evaluation and interview.',
    badgeVariant: 'blue',
    nextTriggerKey: 'app_submitted',
    nextTriggerName: 'Assessment Received (+₹4,000 Credits)',
    cardsExploredCount,
    cardsReadList,
    cardsPendingList,
    assessmentStep: 16,
    isDraft: false,
    hasVideo,
    videoStatus: 'completed',
    sessionBookingStatus,
  }
}
