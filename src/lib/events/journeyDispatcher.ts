import crypto from 'crypto'
import { eq, desc, and, inArray, notInArray, or, isNull } from 'drizzle-orm'
import { db } from '@/db'
import {
  students,
  studentAssessments,
  studentActivities,
  adminNotifications,
  campusSettings,
  journeyTriggers,
  cohorts,
  readinessBookings,
  readinessSessions,
  type TriggerConditionRule,
} from '@/db/schema'
import { ensureDatabaseSchema } from '@/db/autoMigrate'
import { sendOutboundEmail } from '@/lib/email/emailDispatcher'
import { sendOutboundWhatsApp } from '@/lib/whatsapp/whatsappDispatcher'
import {
  resolveDocumentVariablesForRecipient,
  type GeneratedLinkResult,
} from '@/lib/documents/documentService'
import { GLOBAL_VARIABLE_DEFAULTS } from '@/lib/globalVariables'
import { generateSecureTemporaryPassword } from '@/lib/passwordUtils'

export type StudentJourneyEvent =
  | 'welcome'
  | 'app_unlocked'
  | 'app_submitted'
  | 'user_selection'
  | 'user_not_selection'
  | 'on_hold'
  | 'unlock_next_attempt'
  | 'video_upload_error'
  | 'intro_pending'
  | 'incomplete_application'
  | 'incomplete_application_48h'
  | 'incomplete_application_72h'
  | 'video_pending'
  | 'tier_deadline_reminder'
  | 'session_reminder_24h'
  | 'session_post_attended'
  | 'session_post_missed'

export const SYSTEM_JOURNEY_TRIGGER_KEYS: string[] = [
  'welcome',
  'app_unlocked',
  'app_submitted',
  'user_selection',
  'user_not_selection',
  'on_hold',
  'unlock_next_attempt',
  'video_upload_error',
  'intro_pending',
  'incomplete_application',
  'incomplete_application_48h',
  'incomplete_application_72h',
  'video_pending',
  'tier_deadline_reminder',
  'session_reminder_24h',
  'session_post_attended',
  'session_post_missed',
]

export interface DispatchEventParams {
  event: StudentJourneyEvent
  studentId: number
  metadata?: Record<string, unknown>
}

export interface StudentFullDossier {
  student: {
    id: number
    name: string
    email: string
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
    creditsEarned: number
    scholarshipBand: string | null
    scholarshipAmount: number
    additionalDiscount?: number
    netPayableFee: number
    finalFee: number
    paymentOption: string | null
    depositPaid: boolean
    seatConfirmed: boolean
    seatConfirmedAt: Date | string | null
    cardsExplored: string[]
    activeJourneyStage: number
    checklistHardware: boolean | null
    checklistTools: boolean | null
    checklistAttendance: boolean | null
    checklistIntegrity: boolean | null
    checklistDiscoveryBooked: boolean | null
    checklistSubmittedAt: Date | string | null
    assessmentProgress?: unknown
    utmSource?: string | null
    utmMedium?: string | null
    utmCampaign?: string | null
    utmTerm?: string | null
    utmContent?: string | null
    gclid?: string | null
    gbraid?: string | null
    wbraid?: string | null
    adgroup?: string | null
    keyword?: string | null
    createdAt: Date | string
  }
  assessment: {
    attemptId: string
    status: string
    routeTrack: string
    routeLevel: string
    isSenior: boolean
    autoScoreScenarios: number
    autoScoreSpotProblem: number
    totalAutoScore: number
    videoPublicUrl: string | null
    videoSeconds: number | null
    videoFilesize: number | null
    pickedQuestions: string[]
    answers: Array<{
      id?: string
      key: string
      section: string
      answer: string | string[] | null
    }>
    scoringDetails?: unknown
    facultyRatings?: {
      problemSolving: number | null
      communication: number | null
      aiFluency: number | null
      commitment: number | null
      notes: string | null
      evaluatedBy: string | null
      evaluatedAt: Date | string | null
    }
    startedAt: Date | string
    submittedAt: Date | string
    minutesSpent: number | null
  } | null
  activitiesCount: number
  recentActivities: Array<{
    eventType: string
    createdAt: Date | string
    eventData: unknown
  }>
}

/**
 * Evaluates candidate profile and assessment data against dynamic user-defined condition rules.
 */
export function evaluateConditionRules(
  rules: TriggerConditionRule[] | undefined | null,
  dossier: {
    student: {
      status: string
      cohort?: string | null
      creditsEarned: number
      background: string | null
      depositPaid?: boolean | null
      cardsExplored?: string[] | unknown
      createdAt: Date | string
      email?: string | null
    }
    assessment?: {
      totalAutoScore?: number | null
      routeTrack?: string | null
      videoPublicUrl?: string | null
    } | null
    document?: {
      slug?: string | null
      downloadCount?: number | null
      isViewed?: boolean | null
      isDispatched?: boolean | null
    } | null
  }
): boolean {
  // If there are no condition rules defined for a custom trigger, it must NOT match every event blindly!
  if (!rules || !Array.isArray(rules) || rules.length === 0) return false

  for (const rule of rules) {
    let actualValue: string | number | boolean = ''

    switch (rule.field) {
      case 'status':
        actualValue = (dossier.student.status || '').toLowerCase()
        break
      case 'cohort':
        actualValue = (dossier.student.cohort || '').toLowerCase()
        break
      case 'credits':
        actualValue = Number(dossier.student.creditsEarned || 0)
        break
      case 'auto_score':
        actualValue = Number(dossier.assessment?.totalAutoScore || 0)
        break
      case 'cards_read':
        actualValue = Array.isArray(dossier.student.cardsExplored)
          ? (dossier.student.cardsExplored as unknown[]).length
          : 0
        break
      case 'background':
        actualValue = (dossier.student.background || '').toLowerCase()
        break
      case 'route_track':
        actualValue = (dossier.assessment?.routeTrack || '').toLowerCase()
        break
      case 'deposit_paid':
        actualValue = Boolean(dossier.student.depositPaid)
        break
      case 'hours_since_signup': {
        const createdTime = new Date(dossier.student.createdAt).getTime()
        const diffHours = Math.max(0, Math.floor((Date.now() - createdTime) / (1000 * 60 * 60)))
        actualValue = diffHours
        break
      }
      case 'video_status':
        actualValue = dossier.assessment?.videoPublicUrl ? 'recorded' : 'pending'
        break
      case 'document_slug':
        actualValue = (dossier.document?.slug || '').toLowerCase()
        break
      case 'document_viewed':
        actualValue = Boolean(
          dossier.document?.isViewed ||
          (dossier.document?.downloadCount !== undefined && Number(dossier.document.downloadCount) > 0)
        )
        break
      case 'document_download_count':
        actualValue = Number(dossier.document?.downloadCount || 0)
        break
      case 'document_dispatched':
        actualValue = Boolean(dossier.document?.isDispatched)
        break
      default:
        actualValue = ''
    }

    const expectedValue = (rule.value || '').trim()

    let passed = false
    if (typeof actualValue === 'number') {
      const numExpected = Number(expectedValue)
      if (rule.operator === 'equals') passed = actualValue === numExpected
      else if (rule.operator === 'not_equals') passed = actualValue !== numExpected
      else if (rule.operator === 'greater_than') passed = actualValue > numExpected
      else if (rule.operator === 'less_than') passed = actualValue < numExpected
      else passed = actualValue === numExpected
    } else if (typeof actualValue === 'boolean') {
      const boolExpected = expectedValue.toLowerCase() === 'true'
      if (rule.operator === 'equals') passed = actualValue === boolExpected
      else if (rule.operator === 'not_equals') passed = actualValue !== boolExpected
      else passed = actualValue === boolExpected
    } else {
      const strActual = String(actualValue).toLowerCase()
      const strExpected = expectedValue.toLowerCase()
      if (rule.field === 'document_slug' && strExpected === 'any') {
        passed = strActual.length > 0
      } else if (rule.operator === 'equals') {
        passed = strActual === strExpected
      } else if (rule.operator === 'not_equals') {
        passed = strActual !== strExpected
      } else if (rule.operator === 'contains') {
        passed = strActual.includes(strExpected)
      } else {
        passed = strActual === strExpected
      }
    }

    if (!passed) return false
  }

  return true
}

/**
 * Retrieve comprehensive 360-degree applicant dossier for n8n, CRM, or reviewer use.
 */
export async function getStudentFullDossier(
  studentId: number
): Promise<StudentFullDossier | null> {
  try {
    await ensureDatabaseSchema()

    const [student] = await db
      .select()
      .from(students)
      .where(eq(students.id, studentId))
      .limit(1)

    if (!student) return null

    // Get latest assessment submission
    const [latestAssessment] = await db
      .select()
      .from(studentAssessments)
      .where(eq(studentAssessments.studentId, studentId))
      .orderBy(desc(studentAssessments.submittedAt))
      .limit(1)

    // Get recent activity logs
    const activities = await db
      .select({
        eventType: studentActivities.eventType,
        createdAt: studentActivities.createdAt,
        eventData: studentActivities.eventData,
      })
      .from(studentActivities)
      .where(eq(studentActivities.studentId, studentId))
      .orderBy(desc(studentActivities.createdAt))
      .limit(20)

    const cardsExplored = Array.isArray(student.cardsExplored)
      ? (student.cardsExplored as string[])
      : []

    return {
      student: {
        id: student.id,
        name: student.name,
        email: student.email,
        phone: student.phone,
        linkedin: student.linkedin,
        background: student.background,
        status: student.status,
        isVerified: student.isVerified,
        isSuspended: student.isSuspended,
        cohort: student.cohort,
        cohortSlug: student.cohortSlug,
        assignedPod: student.assignedPod,
        appliedDate: student.appliedDate,
        decisionDate: student.decisionDate,
        rejectionReason: student.rejectionReason,
        facultyNotes: student.facultyNotes,
        feedbackToCandidate: student.feedbackToCandidate,
        creditsEarned: student.creditsEarned,
        scholarshipBand: student.scholarshipBand,
        scholarshipAmount: student.scholarshipAmount,
        additionalDiscount: student.additionalDiscount || 0,
        netPayableFee: student.netPayableFee,
        finalFee: student.finalFee,
        paymentOption: student.paymentOption,
        depositPaid: student.depositPaid,
        seatConfirmed: student.seatConfirmed,
        seatConfirmedAt: student.seatConfirmedAt,
        cardsExplored,
        activeJourneyStage: student.activeJourneyStage ?? 1,
        checklistHardware: student.checklistHardware,
        checklistTools: student.checklistTools,
        checklistAttendance: student.checklistAttendance,
        checklistIntegrity: student.checklistIntegrity,
        checklistDiscoveryBooked: student.checklistDiscoveryBooked,
        checklistSubmittedAt: student.checklistSubmittedAt,
        assessmentProgress: student.assessmentProgress,
        utmSource: student.utmSource,
        utmMedium: student.utmMedium,
        utmCampaign: student.utmCampaign,
        utmTerm: student.utmTerm,
        utmContent: student.utmContent,
        gclid: student.gclid,
        gbraid: student.gbraid,
        wbraid: student.wbraid,
        adgroup: student.adgroup,
        keyword: student.keyword,
        createdAt: student.createdAt,
      },
      assessment: latestAssessment
        ? {
            attemptId: latestAssessment.attemptId,
            status: latestAssessment.status,
            routeTrack: latestAssessment.routeTrack,
            routeLevel: latestAssessment.routeLevel,
            isSenior: latestAssessment.isSenior,
            autoScoreScenarios: latestAssessment.autoScoreScenarios,
            autoScoreSpotProblem: latestAssessment.autoScoreSpotProblem,
            totalAutoScore: latestAssessment.totalAutoScore,
            videoPublicUrl: latestAssessment.videoPublicUrl,
            videoSeconds: latestAssessment.videoSeconds,
            videoFilesize: latestAssessment.videoFilesize,
            pickedQuestions: (latestAssessment.pickedQuestions as string[]) || [],
            answers: (latestAssessment.answers as any[]) || [],
            scoringDetails: latestAssessment.scoringDetails,
            facultyRatings: {
              problemSolving: latestAssessment.ratingProblemSolving,
              communication: latestAssessment.ratingCommunication,
              aiFluency: latestAssessment.ratingAiFluency,
              commitment: latestAssessment.ratingCommitment,
              notes: latestAssessment.facultyEvaluationNotes,
              evaluatedBy: latestAssessment.evaluatedBy,
              evaluatedAt: latestAssessment.evaluatedAt,
            },
            startedAt: latestAssessment.startedAt,
            submittedAt: latestAssessment.submittedAt,
            minutesSpent: latestAssessment.minutesSpent,
          }
        : null,
      activitiesCount: activities.length,
      recentActivities: activities,
    }
  } catch (error) {
    console.error('[JourneyDispatcher] Failed to fetch dossier for student:', studentId, error)
    return null
  }
}

/**
 * Core event dispatcher that triggers notifications, audit logging, and external webhooks (n8n/Make).
 */
export async function dispatchStudentJourneyEvent({
  event,
  studentId,
  metadata = {},
}: DispatchEventParams): Promise<{ success: boolean; dispatchedToWebhook: boolean; error?: string }> {
  try {
    await ensureDatabaseSchema()

    const dossier = await getStudentFullDossier(studentId)
    if (!dossier) {
      return { success: false, dispatchedToWebhook: false, error: 'Student not found.' }
    }

    const { student, assessment } = dossier

    // Read campus settings for outbound webhooks
    const [settings] = await db
      .select()
      .from(campusSettings)
      .where(eq(campusSettings.id, 1))
      .limit(1)

    // Build the standardized outbound event payload
    const eventPayload = {
      event,
      timestamp: new Date().toISOString(),
      student: {
        id: student.id,
        name: student.name,
        email: student.email,
        phone: student.phone,
        background: student.background,
        status: student.status,
        isVerified: student.isVerified,
        creditsEarned: student.creditsEarned,
        activeJourneyStage: student.activeJourneyStage,
        cardsExplored: student.cardsExplored,
        cardsExploredCount: student.cardsExplored.length,
      },
      assessmentSummary: assessment
        ? {
            attemptId: assessment.attemptId,
            routeTrack: assessment.routeTrack,
            routeLevel: assessment.routeLevel,
            totalAutoScore: assessment.totalAutoScore,
            videoUrl: assessment.videoPublicUrl,
            submittedAt: assessment.submittedAt,
          }
        : null,
      metadata,
    }

    let webhookDispatched = false

    // Dispatch to Webhook / n8n if configured
    if (settings?.webhookEnabled && settings?.webhookUrl) {
      try {
        const payloadString = JSON.stringify(eventPayload)
        const headers: Record<string, string> = {
          'Content-Type': 'application/json',
          'X-Studio-Event': event,
          'X-Studio-Student-Id': String(student.id),
        }

        if (settings.webhookSecret) {
          const hmac = crypto.createHmac('sha256', settings.webhookSecret)
          hmac.update(payloadString)
          headers['X-Studio-Signature'] = `sha256=${hmac.digest('hex')}`
        }

        const res = await fetch(settings.webhookUrl, {
          method: 'POST',
          headers,
          body: payloadString,
          signal: AbortSignal.timeout(6000), // 6-second timeout
        })

        webhookDispatched = res.ok
        if (!res.ok) {
          console.warn(`[JourneyDispatcher] Webhook returned status ${res.status} for event ${event}`)
        }
      } catch (webhookErr) {
        console.error('[JourneyDispatcher] Webhook dispatch error:', webhookErr)
      }
    }

    const studentAlerts: Record<StudentJourneyEvent, { title: string; message: string }> = {
      welcome: {
        title: '₹2,000 Credits Added',
        message: 'Welcome to Studio Incubator! Your registration credit bonus has been added.',
      },
      app_unlocked: {
        title: 'Account Verified & Unlocked',
        message: 'Your student account has been approved. You now have full access to explore the studio.',
      },
      app_submitted: {
        title: 'Assessment Submitted (+₹4,000 Credits)',
        message: 'Your adaptive assessment was received and scored. Juily or JB will review your responses.',
      },
      user_selection: {
        title: 'Congratulations! Seat Offer Extended',
        message: 'You have been selected for Cohort 1. Check your status page to review your scholarship offer.',
      },
      user_not_selection: {
        title: 'Application Decision',
        message: 'A decision has been posted regarding your application for Cohort 1.',
      },
      on_hold: {
        title: 'Application Under Review',
        message: 'Your application is on hold for further pod fit evaluation.',
      },
      unlock_next_attempt: {
        title: 'Assessment Re-attempt Unlocked',
        message: 'A new assessment attempt has been unlocked for your account.',
      },
      video_upload_error: {
        title: 'Video Upload Issue',
        message: 'There was an issue processing your video clip. Please re-upload.',
      },
      intro_pending: {
        title: 'Explore the 5 Cards',
        message: 'Read the 5 deep-dive cards on your dashboard to prepare for the assessment.',
      },
      incomplete_application: {
        title: 'Finish Your Assessment (Day 1)',
        message: 'You have an assessment in progress. Complete it to earn +₹4,000 credits.',
      },
      incomplete_application_48h: {
        title: 'Assessment Draft Waiting (Day 2 Reminder)',
        message: 'Your assessment progress is saved. Pick up where you left off to earn +₹4,000 credits.',
      },
      incomplete_application_72h: {
        title: 'Final Assessment Reminder (Day 3)',
        message: 'Cohort 1 seats are limited. Finish your assessment to secure your application review.',
      },
      video_pending: {
        title: 'Video Step Pending',
        message: 'Submit your 2-minute video response to complete your application.',
      },
      tier_deadline_reminder: {
        title: 'Cohort Deadline Approaching',
        message: 'Applications and launch offer pricing close soon. Reserve your seat.',
      },
      session_reminder_24h: {
        title: 'Saturday Session Tomorrow',
        message: 'Your free Saturday readiness session is tomorrow at 9:00 AM at Studio Incubator.',
      },
      session_post_attended: {
        title: 'Saturday Session Completed',
        message: 'Great meeting you at the studio! Take your assessment to earn your next credits.',
      },
      session_post_missed: {
        title: 'Missed Saturday Session',
        message: 'We missed you on Saturday. Pick another session date to visit the studio.',
      },
    }

    const notifInfo = studentAlerts[event] || {
      title: 'Journey Update',
      message: `Your application journey progressed: ${event}`,
    }

    // Automated Email Dispatch via journeyTriggers & SMTP / Outbound Gateway
    let emailDispatched = false
    try {
      const [trigger] = await db
        .select()
        .from(journeyTriggers)
        .where(eq(journeyTriggers.triggerKey, event))
        .limit(1)

      if (trigger && trigger.isEnabled) {
        const studentName = student.name || 'Candidate'
        const firstName = studentName.split(' ')[0] || 'Candidate'
        const baseUrl = process.env.NEXT_PUBLIC_APP_URL || process.env.APP_URL || 'https://www.studioincubator.com'
        const cleanBaseUrl = baseUrl.replace(/\/$/, '')

        const progressObj = student.assessmentProgress as { step?: number; lastSavedAt?: string } | null
        const inProgressStepNum = progressObj?.step !== undefined ? Number(progressObj.step) + 1 : 1

        const passwordVal = String(
          metadata?.password ||
          metadata?.tempPassword ||
          metadata?.newPassword ||
          generateSecureTemporaryPassword()
        )

        // Foundational syllabus cards breakdown for emails
        const rawCardsExplored = Array.isArray(student.cardsExplored)
          ? (student.cardsExplored as string[])
          : []
        const exploredSet = new Set(rawCardsExplored)
        const exploredCardsCount = exploredSet.size
        const pendingCardsCount = Math.max(0, 5 - exploredCardsCount)

        const FOUNDATIONAL_PAGES = [
          { id: 'programme', number: '01', title: "What you'll learn and build", route: '/account/programme' },
          { id: 'studio', number: '02', title: 'How the studio works', route: '/account/studio' },
          { id: 'selection', number: '03', title: 'How selection works', route: '/account/selection' },
          { id: 'fees', number: '04', title: 'Your fee and scholarship', route: '/account/fees' },
          { id: 'credits', number: '05', title: 'Earn credits', route: '/account/credits' },
        ]

        const pendingList: string[] = []
        let cardsTableRows = ''

        for (const card of FOUNDATIONAL_PAGES) {
          const isDone = exploredSet.has(card.id)
          if (!isDone) pendingList.push(card.title)
          const directUrl = `${cleanBaseUrl}${card.route}`

          const badge = isDone
            ? '<span style="display:inline-block;padding:3px 8px;border-radius:6px;font-size:11px;font-weight:700;color:#047857;background:#ecfdf5;border:1px solid #a7f3d0;text-transform:uppercase;">Read &#10003;</span>'
            : '<span style="display:inline-block;padding:3px 8px;border-radius:6px;font-size:11px;font-weight:700;color:#b45309;background:#fffbeb;border:1px solid #fde68a;text-transform:uppercase;">Pending</span>'

          const action = isDone
            ? `<a href="${directUrl}" style="color:#64748b;font-size:12px;text-decoration:underline;">Review</a>`
            : `<a href="${directUrl}" style="color:#2563eb;font-size:12px;font-weight:bold;text-decoration:none;">Read Now &rarr;</a>`

          cardsTableRows += `
            <tr style="border-bottom: 1px solid #f1f5f9;">
              <td style="padding: 10px 12px; font-size: 12px; font-family: monospace; color: #64748b; width: 32px;">${card.number}</td>
              <td style="padding: 10px 12px; font-size: 13.5px; font-weight: 600; color: #132855;">
                <a href="${directUrl}" style="color: #132855; text-decoration: none;">${card.title}</a>
              </td>
              <td style="padding: 10px 12px; text-align: center; width: 95px;">${badge}</td>
              <td style="padding: 10px 12px; text-align: right; width: 85px;">${action}</td>
            </tr>`
        }

        const cardsStatusHtml = `
<div style="background: #ffffff; border: 1.5px solid #e2e8f0; border-radius: 12px; overflow: hidden; margin: 20px 0;">
  <div style="background: #f8fafc; padding: 12px 16px; border-bottom: 1px solid #e2e8f0; display: flex; justify-content: space-between; align-items: center;">
    <strong style="font-size: 12px; text-transform: uppercase; letter-spacing: 0.5px; color: #132855;">5 Foundational Syllabus Cards</strong>
    <span style="font-size: 12px; font-weight: bold; color: ${pendingCardsCount === 0 ? '#047857' : '#b45309'}; font-family: monospace;">
      ${exploredCardsCount}/5 Read (${pendingCardsCount} Pending)
    </span>
  </div>
  <table style="width: 100%; border-collapse: collapse; text-align: left;">
    <tbody>
      ${cardsTableRows}
    </tbody>
  </table>
</div>`

        // 1. Fetch live campus settings from database (studio hours, enquiry hours, phone, address, etc.)
        let campusData: Record<string, string> = {}
        try {
          const [settingsRecord] = await db.select().from(campusSettings).limit(1)
          if (settingsRecord) {
            campusData = {
              studio_hours: settingsRecord.studioHours || 'Monday to Friday, 8:00 am to 5:00 pm',
              enquiries_hours: settingsRecord.enquiriesHours || 'Monday to Friday, 9:00 am to 4:00 pm',
              studio_phone: settingsRecord.deskPhone || '+91 70305 08811',
              studio_mobile: settingsRecord.deskPhone || '+91 70305 08811',
              desk_phone: settingsRecord.deskPhone || '+91 70305 08811',
              studio_whatsapp: settingsRecord.whatsappPhone || '+91 70305 08822',
              whatsapp_phone: settingsRecord.whatsappPhone || '+91 70305 08822',
              studio_email: settingsRecord.supportEmail || 'hello@studioincubator.com',
              support_email: settingsRecord.supportEmail || 'hello@studioincubator.com',
              studio_address: settingsRecord.campusLocation || GLOBAL_VARIABLE_DEFAULTS.studio_address,
              campus_location: settingsRecord.campusLocation || GLOBAL_VARIABLE_DEFAULTS.campus_location,
              landmark_notice: settingsRecord.landmarkNotice || GLOBAL_VARIABLE_DEFAULTS.landmark_notice,
              maps_url: settingsRecord.googleMapsUrl || GLOBAL_VARIABLE_DEFAULTS.maps_url,
              google_maps_url: settingsRecord.googleMapsUrl || GLOBAL_VARIABLE_DEFAULTS.google_maps_url,
            }
          }
        } catch (sErr) {
          console.warn('[journeyDispatcher] Could not fetch campusSettings:', sErr)
        }

        // 2. Fetch candidate's assigned cohort for dynamic fees, pricing, dates & credits
        const targetCohortSlug = student.cohortSlug || student.cohort || 'cohort-1'
        let cohortData: Record<string, string> = {}
        let cohortRecord: typeof cohorts.$inferSelect | undefined
        try {
          const [record] = await db
            .select()
            .from(cohorts)
            .where(or(eq(cohorts.slug, targetCohortSlug), eq(cohorts.status, 'open')))
            .limit(1)

          cohortRecord = record
          if (cohortRecord) {
            const formatD = (d: Date | string | null | undefined) => {
              if (!d) return ''
              const dt = typeof d === 'string' ? new Date(d) : d
              return isNaN(dt.getTime())
                ? ''
                : dt.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
            }

            const balanceDate = cohortRecord.balanceDueDate
              ? formatD(cohortRecord.balanceDueDate)
              : (cohortRecord.startDate ? formatD(new Date(new Date(cohortRecord.startDate).getTime() - 8 * 24 * 60 * 60 * 1000)) : '')

            cohortData = {
              cohort_name: cohortRecord.name || student.cohort || 'Cohort 1',
              standard_fee: `₹${(cohortRecord.standardFee ?? 150000).toLocaleString('en-IN')}`,
              launch_offer_fee: `₹${(cohortRecord.launchOfferFee ?? 130000).toLocaleString('en-IN')}`,
              signup_credit: `${(cohortRecord.accountCreatedCredit ?? 2000).toLocaleString('en-IN')}`,
              assessment_credit: `${(cohortRecord.applicationSubmittedCredit ?? 4000).toLocaleString('en-IN')}`,
              session_credit: `${(cohortRecord.readinessSessionCredit ?? 2000).toLocaleString('en-IN')}`,
              sessionCredit: `${(cohortRecord.readinessSessionCredit ?? 2000).toLocaleString('en-IN')}`,
              readiness_session_credit: `${(cohortRecord.readinessSessionCredit ?? 2000).toLocaleString('en-IN')}`,
              readinessSessionCredit: `${(cohortRecord.readinessSessionCredit ?? 2000).toLocaleString('en-IN')}`,
              saturday_session_credit: `${(cohortRecord.readinessSessionCredit ?? 2000).toLocaleString('en-IN')}`,
              credit_bonus: `₹${(cohortRecord.accountCreatedCredit ?? 2000).toLocaleString('en-IN')}`,
              credits_max: `${(cohortRecord.maxCredits ?? 10000).toLocaleString('en-IN')}`,
              cohort_seats: `${cohortRecord.seatCapacity ?? 12}, in pods of four`,
              deadline_date: formatD(cohortRecord.applicationDeadline) || 'TBA',
              cohort_deadline: formatD(cohortRecord.applicationDeadline) || 'TBA',
              programme_start: formatD(cohortRecord.startDate) || 'TBA',
              cohort_start_date: formatD(cohortRecord.startDate) || 'TBA',
              balance_due_date: balanceDate || 'TBA',
              cohort_balance_due_date: balanceDate || 'TBA',
              programme_dates:
                cohortRecord.startDate && cohortRecord.endDate
                  ? `${formatD(cohortRecord.startDate)} to ${formatD(cohortRecord.endDate)}`
                  : 'TBA',
            }
          }
        } catch (cErr) {
          console.warn('[journeyDispatcher] Could not fetch cohort for student:', cErr)
        }

        // Calculate candidate's net final fee:
        // Admissions Policy: Milestone credits & merit scholarships apply directly against Launch Offer Fee (₹1,30,000)
        // (or standard fee if cohort specifies), and must NEVER go below ₹1,00,000.
        const baseTuitionFee = cohortRecord?.launchOfferFee ?? cohortRecord?.standardFee ?? 130000
        const creditsEarned = student.creditsEarned ?? 2000
        const scholarshipAmount = student.scholarshipAmount ?? 0
        const additionalDiscount = student.additionalDiscount ?? 0

        let candidateFinalFee = student.netPayableFee || student.finalFee
        if (!candidateFinalFee || candidateFinalFee === 148000 || candidateFinalFee === 128000 || scholarshipAmount > 0) {
          candidateFinalFee = baseTuitionFee - creditsEarned - scholarshipAmount - additionalDiscount
        }
        const netFinalFee = Math.max(100000, candidateFinalFee)

        // Resolve Saturday session label dynamically if trigger is session-related or referenced in copy
        let resolvedSessionLabel = (metadata?.sessionLabel as string) || (metadata?.session_label as string) || ''
        if (!resolvedSessionLabel && student.email) {
          try {
            const [booking] = await db
              .select({
                label: readinessSessions.label,
                timeSlot: readinessSessions.timeSlot,
              })
              .from(readinessBookings)
              .innerJoin(readinessSessions, eq(readinessBookings.sessionId, readinessSessions.id))
              .where(eq(readinessBookings.email, student.email))
              .orderBy(desc(readinessBookings.id))
              .limit(1)

            if (booking?.label) {
              resolvedSessionLabel = `${booking.label} · ${booking.timeSlot || '9:00 am to 12:00 pm'}`
            }
          } catch (sErr) {
            console.warn('[journeyDispatcher] Could not fetch Saturday session booking:', sErr)
          }
        }
        if (!resolvedSessionLabel) {
          resolvedSessionLabel = 'Upcoming Saturday · 9:00 am to 12:00 pm'
        }

        const templateData: Record<string, string> = {
          // 1. Base Studio Defaults
          ...GLOBAL_VARIABLE_DEFAULTS,

          // 2. Live Campus Settings (from custom_campus_settings table)
          ...campusData,

          // 3. Dynamic Cohort Pricing, Dates & Credits (from Cohort Table)
          ...cohortData,

          // 3. Student Candidate Specific Data
          first_name: firstName,
          firstName: firstName,
          name: studentName,
          full_name: studentName,
          email: student.email,
          phone: student.phone || '',
          credits: (student.creditsEarned || 2000).toLocaleString('en-IN'),
          final_fee: netFinalFee.toLocaleString('en-IN'),
          net_fee: netFinalFee.toLocaleString('en-IN'),
          status: student.status || 'Active',
          portal_url: `${cleanBaseUrl}/log-in`,
          login_url: `${cleanBaseUrl}/log-in`,
          password: passwordVal,
          temp_password: passwordVal,
          assessment_url: `${cleanBaseUrl}/account/assessment`,
          in_progress_step: String(inProgressStepNum),
          step_number: String(inProgressStepNum),
          total_steps: '16',
          total_score: assessment?.totalAutoScore ? `${assessment.totalAutoScore}/100` : 'Under Review',
          cards_explored_count: String(exploredCardsCount),
          cards_pending_count: String(pendingCardsCount),
          cards_pending_list: pendingList.join(', ') || 'All cards explored',
          cards_status_html: cardsStatusHtml,

          // Attribution & Hidden Tracking Fields
          utm_source: student.utmSource || (metadata?.utm_source as string) || (metadata?.utmSource as string) || '',
          utm_medium: student.utmMedium || (metadata?.utm_medium as string) || (metadata?.utmMedium as string) || '',
          utm_campaign: student.utmCampaign || (metadata?.utm_campaign as string) || (metadata?.utmCampaign as string) || '',
          utm_term: student.utmTerm || (metadata?.utm_term as string) || '',
          utm_content: student.utmContent || (metadata?.utm_content as string) || '',
          gclid: student.gclid || (metadata?.gclid as string) || '',
          gbraid: student.gbraid || (metadata?.gbraid as string) || '',
          wbraid: student.wbraid || (metadata?.wbraid as string) || '',
          adgroup: student.adgroup || (metadata?.adgroup as string) || '',
          keyword: student.keyword || (metadata?.keyword as string) || '',

          // Form & Session Context
          session_label: resolvedSessionLabel,
          background: student.background || (metadata?.background as string) || '',
          form_name: (metadata?.formName as string) || (metadata?.form_name as string) || '',
          form_origin: (metadata?.formOrigin as string) || (metadata?.form_origin as string) || '',

          // Studio Site Links
          site_url: cleanBaseUrl,
          booking_url: `${cleanBaseUrl}/book-a-session`,
          programme_url: `${cleanBaseUrl}/ai-programme`,
          student_work_url: `${cleanBaseUrl}/student-work`,
          studio_phone: '+91 70305 08811',
          studio_whatsapp: '+91 70305 08822',
          studio_email: 'hello@studioincubator.com',
          studio_address: '101, Anushree Apartment, Ghole Road, Shivajinagar, Pune 411005',
          maps_url: 'https://www.google.com/maps/search/?api=1&query=Studio+Incubator+Ghole+Road+Shivajinagar+Pune',
        }

        let subject = trigger.subject
        let html = trigger.htmlContent

        for (const [key, val] of Object.entries(templateData)) {
          const regex = new RegExp(`{{${key}}}`, 'gi')
          subject = subject.replace(regex, val)
          html = html.replace(regex, val)
        }

        // Clean up unpopulated tracking & form tags so recipients never see raw braces
        const OPTIONAL_CLEANUP_KEYS = [
          'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content',
          'gclid', 'gbraid', 'wbraid', 'adgroup', 'keyword', 'session_label', 'form_name', 'form_origin',
        ]
        for (const k of OPTIONAL_CLEANUP_KEYS) {
          subject = subject.split(`{{${k}}}`).join('')
          html = html.split(`{{${k}}}`).join('')
        }

        // 1. Dispatch to Candidate (or test override email)
        const recipientEmail =
          (metadata?.overrideEmail as string) ||
          (metadata?.customRecipientEmail as string) ||
          student.email

        const candidatePhone: string | undefined =
          (metadata?.overridePhone as string) ||
          (metadata?.customRecipientPhone as string) ||
          student.phone ||
          undefined

        // Reuse any expiring document links generated across Email & WhatsApp for this single trigger dispatch
        const triggerDocLinks = new Map<string, GeneratedLinkResult>()

        if (trigger.sendToCandidate && recipientEmail) {
          const resolvedHtml = await resolveDocumentVariablesForRecipient({
            text: html,
            recipientEmail,
            recipientPhone: candidatePhone,
            recipientName: studentName,
            source: `journey_${event}`,
            linkCache: triggerDocLinks,
          })
          const res = await sendOutboundEmail({
            to: recipientEmail,
            subject,
            html: resolvedHtml,
            text: resolvedHtml.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(),
            metadata: { event, studentId: student.id },
          })
          if (res.success) emailDispatched = true
        }

        // 2. Dispatch to Admin if enabled
        if (trigger.sendToAdmin && trigger.adminRecipients) {
          let staffSubject = trigger.adminSubject || `[Admin Alert] ${subject} (${studentName})`
          let staffHtml = trigger.adminHtmlContent || `
            <div style="font-family: Arial, sans-serif; padding: 16px; border-bottom: 2px solid #fffc6a; background: #132855; color: #fff; border-radius: 8px 8px 0 0;">
              <p style="margin: 0; font-size: 11px; text-transform: uppercase; color: #fffc6a; letter-spacing: 1px;">Admissions Desk Journey Alert</p>
              <h3 style="margin: 4px 0 0; color: #fff;">Candidate: ${studentName} (${student.email})</h3>
              <p style="margin: 4px 0 0; font-size: 13px; color: #c9d2e3;">Event Trigger: <strong>${event}</strong></p>
            </div>
            <div style="padding: 20px; border: 1px solid #e2e4ea; border-radius: 0 0 8px 8px;">
              ${html}
            </div>
          `

          // Interpolate templateData if custom admin template is configured
          if (trigger.adminHtmlContent) {
            for (const [key, val] of Object.entries(templateData)) {
              const regex = new RegExp(`{{${key}}}`, 'gi')
              staffSubject = staffSubject.replace(regex, val)
              staffHtml = staffHtml.replace(regex, val)
            }
          }

          await sendOutboundEmail({
            to: trigger.adminRecipients,
            subject: staffSubject,
            html: staffHtml,
            text: staffHtml.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(),
            metadata: { event, studentId: student.id, isAdminCopy: true },
          }).catch((err) => console.error('[JourneyDispatcher] Admin email dispatch error:', err))
        }

        // 3. Dispatch WhatsApp to Candidate if enabled
        if (trigger.sendWhatsappCandidate && candidatePhone && trigger.whatsappContent) {
          let waMessage = trigger.whatsappContent
          for (const [key, val] of Object.entries(templateData)) {
            const regex = new RegExp(`{{${key}}}`, 'gi')
            waMessage = waMessage.replace(regex, val)
          }
          for (const k of OPTIONAL_CLEANUP_KEYS) {
            waMessage = waMessage.split(`{{${k}}}`).join('')
          }

          waMessage = await resolveDocumentVariablesForRecipient({
            text: waMessage,
            recipientEmail: recipientEmail || student.email,
            recipientPhone: candidatePhone,
            recipientName: studentName,
            source: `journey_${event}`,
            linkCache: triggerDocLinks,
          })

          sendOutboundWhatsApp({
            phone: candidatePhone,
            message: waMessage.trim(),
            imageUrl: trigger.whatsappImageUrl || undefined,
            metadata: { event, studentId: student.id, triggerId: trigger.id },
          }).catch((err) => {
            console.error('[JourneyDispatcher] Candidate WhatsApp dispatch error:', err)
          })
        }

        // 4. Dispatch WhatsApp Alert to Admissions Desk if enabled
        if (trigger.sendWhatsappAdmin && settings?.whatsappAdminAlertsEnabled !== false) {
          const adminAlertPhone =
            trigger.adminWhatsappPhone ||
            settings?.whatsappAdminAlertPhone ||
            '+91 70305 08822'

          let adminWaText = trigger.adminWhatsappContent || `🔔 *Admissions Alert: ${trigger.name}*\n\nCandidate: *${studentName}* (${student.email}${student.phone ? ` · ${student.phone}` : ''})\nEvent: \`${event}\`\nCredits: ₹${student.creditsEarned}\nTime: ${new Date().toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata' })}\n\n👉 Review Dossier: ${cleanBaseUrl}/admin/students/${student.id}`

          if (trigger.adminWhatsappContent) {
            for (const [key, val] of Object.entries(templateData)) {
              const regex = new RegExp(`{{${key}}}`, 'gi')
              adminWaText = adminWaText.replace(regex, val)
            }
          }

          sendOutboundWhatsApp({
            phone: adminAlertPhone,
            message: adminWaText.trim(),
            imageUrl: trigger.adminWhatsappImageUrl || undefined,
            metadata: { event, studentId: student.id, isAdminAlert: true },
          }).catch((err) => {
            console.error('[JourneyDispatcher] Admissions Desk WhatsApp alert error:', err)
          })
        }
      }

      // Check & dispatch any active custom instant triggers that match candidate data
      // System triggers are event-driven and strictly excluded from arbitrary condition evaluation
      const customInstantTriggers = await db
        .select()
        .from(journeyTriggers)
        .where(
          and(
            eq(journeyTriggers.isEnabled, true),
            eq(journeyTriggers.category, 'instant'),
            eq(journeyTriggers.isSystem, false),
            notInArray(journeyTriggers.triggerKey, SYSTEM_JOURNEY_TRIGGER_KEYS)
          )
        )

      for (const ct of customInstantTriggers) {
        const matches = evaluateConditionRules(ct.conditionRules as TriggerConditionRule[], {
          student,
          assessment,
        })
        if (matches) {
          const studentName = student.name || 'Candidate'
          const firstName = studentName.split(' ')[0] || 'Candidate'
          const templateData: Record<string, string> = {
            first_name: firstName,
            name: studentName,
            full_name: studentName,
            email: student.email,
            phone: student.phone || '',
            credits: (student.creditsEarned || 2000).toLocaleString('en-IN'),
            final_fee: (student.finalFee || 148000).toLocaleString('en-IN'),
            net_fee: (student.netPayableFee || 148000).toLocaleString('en-IN'),
            cohort_name: student.cohort || 'Cohort 1',
            status: student.status || 'Active',
            deadline_date: 'TBA',
            portal_url: 'https://www.studioincubator.com/account',
            assessment_url: 'https://www.studioincubator.com/account/assessment',
            total_score: assessment?.totalAutoScore ? `${assessment.totalAutoScore}/100` : 'Under Review',
          }

          let subject = ct.subject
          let html = ct.htmlContent
          for (const [key, val] of Object.entries(templateData)) {
            subject = subject.split(`{{${key}}}`).join(val)
            html = html.split(`{{${key}}}`).join(val)
          }

          if (ct.sendToCandidate && student.email) {
            const resolvedHtml = await resolveDocumentVariablesForRecipient({
              text: html,
              recipientEmail: student.email,
              recipientPhone: student.phone || undefined,
              recipientName: studentName,
              source: `custom_trigger_${ct.triggerKey}`,
            })
            await sendOutboundEmail({
              to: student.email,
              subject,
              html: resolvedHtml,
              text: resolvedHtml.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(),
              metadata: { triggerKey: ct.triggerKey, studentId: student.id, isCustomTrigger: true },
            }).catch((err) => console.error('[JourneyDispatcher] Custom candidate email error:', err))
          }

          if (ct.sendToAdmin && ct.adminRecipients) {
            await sendOutboundEmail({
              to: ct.adminRecipients,
              subject: `[Admin Alert - Custom Trigger] ${subject} (${studentName})`,
              html: `
                <div style="font-family: Arial, sans-serif; padding: 16px; border-bottom: 2px solid #fffc6a; background: #132855; color: #fff; border-radius: 8px 8px 0 0;">
                  <p style="margin: 0; font-size: 11px; text-transform: uppercase; color: #fffc6a; letter-spacing: 1px;">Admissions Desk · Custom Condition Trigger</p>
                  <h3 style="margin: 4px 0 0; color: #fff;">Candidate: ${studentName} (${student.email})</h3>
                  <p style="margin: 4px 0 0; font-size: 13px; color: #c9d2e3;">Rule Trigger: <strong>${ct.name}</strong></p>
                </div>
                <div style="padding: 20px; border: 1px solid #e2e4ea; border-radius: 0 0 8px 8px;">
                  ${html}
                </div>
              `,
              text: `[Admin Alert] Custom trigger '${ct.name}' fired for ${studentName}.`,
              metadata: { triggerKey: ct.triggerKey, studentId: student.id, isAdminCopy: true },
            }).catch((err) => console.error('[JourneyDispatcher] Custom admin email error:', err))
          }
        }
      }
    } catch (emailErr) {
      console.error('[JourneyDispatcher] Email dispatch error:', emailErr)
    }

    // Insert into custom_student_activities audit log
    await db.insert(studentActivities).values({
      studentId,
      eventType: event,
      title: notifInfo.title,
      message: notifInfo.message,
      eventData: eventPayload as unknown as Record<string, unknown>,
      isRead: false,
      dispatchedToWebhook: webhookDispatched,
      dispatchedToEmail: emailDispatched,
    })

    // Surface high-priority events in the Admin Notification Bell
    const adminAlertTitles: Partial<Record<StudentJourneyEvent, string>> = {
      app_submitted: `New Assessment Submitted: ${student.name}`,
      video_upload_error: `Video Upload Issue: ${student.name}`,
      incomplete_application: `Incomplete Application Reminder (Day 1): ${student.name}`,
      incomplete_application_48h: `Assessment Draft Reminder (Day 2): ${student.name}`,
      incomplete_application_72h: `Final Assessment Nudge (Day 3): ${student.name}`,
      user_selection: `Seat Offer Triggered: ${student.name}`,
    }

    if (adminAlertTitles[event]) {
      await db.insert(adminNotifications).values({
        type: 'student_application',
        title: adminAlertTitles[event]!,
        message: `Student ${student.name} (${student.email}) triggered '${event}'. Background: ${student.background || 'General'}.`,
        link: `/admin/students/${student.id}`,
        isRead: false,
        metadata: { studentId: student.id, event, credits: student.creditsEarned },
      })
    }

    return {
      success: true,
      dispatchedToWebhook: webhookDispatched,
    }
  } catch (error: unknown) {
    console.error(`[JourneyDispatcher] Error dispatching event '${event}':`, error)
    return {
      success: false,
      dispatchedToWebhook: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}

/**
 * Evaluates whether the current time (in CRON_TIMEZONE, default Asia/Kolkata IST)
 * matches a standard 5-part cron expression (minute hour dom month dow).
 */
export function matchesCronSchedule(cronStr?: string | null): boolean {
  if (!cronStr || !cronStr.trim()) return true
  const parts = cronStr.trim().split(/\s+/)
  if (parts.length < 5) return true

  const timeZone = process.env.CRON_TIMEZONE || 'Asia/Kolkata'
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour12: false,
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    weekday: 'short',
  })

  const formattedParts = formatter.formatToParts(new Date())
  const getPart = (type: string) => formattedParts.find((p) => p.type === type)?.value || ''

  const weekdayMap: Record<string, number> = {
    Sun: 0,
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6,
  }

  const currentMinute = parseInt(getPart('minute'), 10)
  const rawHour = parseInt(getPart('hour'), 10)
  const currentHour = rawHour === 24 ? 0 : rawHour
  const currentDayOfMonth = parseInt(getPart('day'), 10)
  const currentMonth = parseInt(getPart('month'), 10)
  const currentDayOfWeek = weekdayMap[getPart('weekday')] ?? new Date().getDay()

  const matchSingleToken = (token: string, val: number): boolean => {
    const t = token.trim()
    if (!t || t === '*') return true

    const [rangePart, stepPart] = t.split('/')
    const step = stepPart ? Math.max(1, parseInt(stepPart, 10) || 1) : 1

    if (rangePart === '*') {
      return val % step === 0
    }

    if (rangePart.includes('-')) {
      const [startStr, endStr] = rangePart.split('-')
      const start = parseInt(startStr, 10)
      const end = parseInt(endStr, 10)
      if (isNaN(start) || isNaN(end) || val < start || val > end) return false
      return (val - start) % step === 0
    }

    const num = parseInt(rangePart, 10)
    if (isNaN(num)) return false
    return stepPart ? val >= num && (val - num) % step === 0 : val === num
  }

  const matchField = (rule: string, val: number): boolean => {
    const trimmed = rule.trim()
    if (trimmed === '*') return true
    return trimmed.split(',').some((token) => matchSingleToken(token, val))
  }

  const [minRule, hourRule, domRule, monthRule, dowRule] = parts

  return (
    matchField(minRule, currentMinute) &&
    matchField(hourRule, currentHour) &&
    matchField(domRule, currentDayOfMonth) &&
    matchField(monthRule, currentMonth) &&
    matchField(dowRule, currentDayOfWeek)
  )
}

/**
 * Evaluates pending candidate pipelines to dispatch automated follow-up events:
 * - intro_pending: Verified candidate has not read all 5 cards after trigger delayHours
 * - incomplete_application / incomplete_application_48h / incomplete_application_72h: Recurring assessment reminders
 * - video_pending: Completed questions but video missing
 * - tier_deadline_reminder: Within 3 days of cohort application deadline
 */
export async function checkAndDispatchJourneyReminders(options?: {
  forceAllCronTimes?: boolean
}): Promise<{
  checkedCount: number
  dispatchedEvents: Array<{ event: string; studentId: number; email: string }>
}> {
  await ensureDatabaseSchema()

  const [allActiveStudents, activeTriggers] = await Promise.all([
    db
      .select()
      .from(students)
      .where(and(eq(students.isSuspended, false), isNull(students.deletedAt))),
    db.select().from(journeyTriggers).where(eq(journeyTriggers.isEnabled, true)),
  ])

  const triggerMap = new Map(activeTriggers.map((t) => [t.triggerKey, t]))
  const now = Date.now()
  const dispatched: Array<{ event: string; studentId: number; email: string }> = []

  for (const s of allActiveStudents) {
    const cards = Array.isArray(s.cardsExplored) ? (s.cardsExplored as string[]) : []
    const appliedMs = s.appliedDate ? new Date(s.appliedDate).getTime() : new Date(s.createdAt).getTime()
    const hoursSinceApplied = (now - appliedMs) / (1000 * 60 * 60)

    // 1. Check intro_pending (verified, < 5 cards read, past delayHours, not yet submitted/decided)
    const introTrigger = triggerMap.get('intro_pending')
    const canRunIntro =
      options?.forceAllCronTimes || !introTrigger?.cronExpression || matchesCronSchedule(introTrigger.cronExpression)

    if (introTrigger && introTrigger.isEnabled && canRunIntro) {
      const requiredIntroDelay = introTrigger.delayHours ?? 48
      const isPreAssessmentStage =
        !s.assessmentSubmitted &&
        !['selected', 'enrolled', 'on_hold', 'not_selected', 'rejected', 'alumni'].includes(s.status)

      if (s.isVerified && cards.length < 5 && hoursSinceApplied >= requiredIntroDelay && isPreAssessmentStage) {
        const [alreadySentIntro] = await db
          .select({ id: studentActivities.id })
          .from(studentActivities)
          .where(and(eq(studentActivities.studentId, s.id), eq(studentActivities.eventType, 'intro_pending')))
          .limit(1)

        if (!alreadySentIntro) {
          const result = await dispatchStudentJourneyEvent({
            event: 'intro_pending',
            studentId: s.id,
            metadata: {
              hoursSinceApplied: Math.round(hoursSinceApplied),
              cardsExploredCount: cards.length,
              unreadCards: ['programme', 'studio', 'selection', 'fees', 'credits'].filter(
                (c) => !cards.includes(c)
              ),
            },
          })
          if (result.success) {
            dispatched.push({ event: 'intro_pending', studentId: s.id, email: s.email })
          }
        }
      }
    }

    // 2. Check incomplete_application (recurring follow-ups if assessment was left in-between)
    const hasStartedAssessment = Boolean(s.assessmentProgress || s.checklistSubmittedAt)
    if (hasStartedAssessment && !s.assessmentSubmitted) {
      const progress = s.assessmentProgress as { lastSavedAt?: string; step?: number } | null
      const lastActiveMs = progress?.lastSavedAt
        ? new Date(progress.lastSavedAt).getTime()
        : s.checklistSubmittedAt
        ? new Date(s.checklistSubmittedAt).getTime()
        : s.updatedAt
        ? new Date(s.updatedAt).getTime()
        : new Date(s.createdAt).getTime()

      const hoursSinceInactivity = (now - lastActiveMs) / (1000 * 60 * 60)

      // Query past reminders sent to this candidate
      const pastReminders = await db
        .select({ eventType: studentActivities.eventType, createdAt: studentActivities.createdAt })
        .from(studentActivities)
        .where(
          and(
            eq(studentActivities.studentId, s.id),
            inArray(studentActivities.eventType, [
              'incomplete_application',
              'incomplete_application_48h',
              'incomplete_application_72h',
            ])
          )
        )
        .orderBy(desc(studentActivities.createdAt))

      const hoursSinceLastReminder = pastReminders[0]?.createdAt
        ? (now - new Date(pastReminders[0].createdAt).getTime()) / (1000 * 60 * 60)
        : Infinity

      // Only dispatch if at least 20 hours have passed since the previous reminder
      if (hoursSinceLastReminder >= 20) {
        const sentTypes = new Set(pastReminders.map((r) => r.eventType))
        let targetEvent: StudentJourneyEvent | null = null

        const delay72 = triggerMap.get('incomplete_application_72h')?.delayHours ?? 72
        const delay48 = triggerMap.get('incomplete_application_48h')?.delayHours ?? 48
        const delay24 = triggerMap.get('incomplete_application')?.delayHours ?? 24

        if (hoursSinceInactivity >= delay72 && !sentTypes.has('incomplete_application_72h')) {
          targetEvent = 'incomplete_application_72h'
        } else if (hoursSinceInactivity >= delay48 && !sentTypes.has('incomplete_application_48h')) {
          targetEvent = 'incomplete_application_48h'
        } else if (hoursSinceInactivity >= delay24 && !sentTypes.has('incomplete_application')) {
          targetEvent = 'incomplete_application'
        }

        if (targetEvent) {
          const tConfig = triggerMap.get(targetEvent)
          const isEligibleCron =
            options?.forceAllCronTimes ||
            !tConfig?.cronExpression ||
            matchesCronSchedule(tConfig.cronExpression)

          if (tConfig && tConfig.isEnabled && isEligibleCron) {
            const result = await dispatchStudentJourneyEvent({
              event: targetEvent,
              studentId: s.id,
              metadata: {
                hoursSinceInactivity: Math.round(hoursSinceInactivity),
                savedStep: progress?.step !== undefined ? Number(progress.step) + 1 : 1,
              },
            })
            if (result.success) {
              dispatched.push({ event: targetEvent, studentId: s.id, email: s.email })
            }
          }
        }
      }
    }

    // 2b. Check video_pending (questions completed, but video recording missing)
    const videoPendingTrigger = triggerMap.get('video_pending')
    const canRunVideoPending =
      options?.forceAllCronTimes ||
      !videoPendingTrigger?.cronExpression ||
      matchesCronSchedule(videoPendingTrigger.cronExpression)

    if (videoPendingTrigger && videoPendingTrigger.isEnabled && canRunVideoPending) {
      const progress = s.assessmentProgress as { step?: number; videoData?: { url?: string } | null; lastSavedAt?: string } | null
      const questionsDone = progress?.step !== undefined && progress.step >= 15
      const videoMissing = !progress?.videoData?.url && !s.speakingTaskUrl
      const videoDelayHours = videoPendingTrigger.delayHours ?? 12
      if (questionsDone && videoMissing && !s.assessmentSubmitted) {
        const lastActiveMs = progress?.lastSavedAt ? new Date(progress.lastSavedAt).getTime() : new Date(s.updatedAt).getTime()
        const hoursSince = (now - lastActiveMs) / (1000 * 60 * 60)
        if (hoursSince >= videoDelayHours) {
          const [alreadySent] = await db
            .select({ id: studentActivities.id })
            .from(studentActivities)
            .where(and(eq(studentActivities.studentId, s.id), eq(studentActivities.eventType, 'video_pending')))
            .limit(1)

          if (!alreadySent) {
            const result = await dispatchStudentJourneyEvent({
              event: 'video_pending',
              studentId: s.id,
              metadata: { hoursSinceQuestionsDone: Math.round(hoursSince) },
            })
            if (result.success) {
              dispatched.push({ event: 'video_pending', studentId: s.id, email: s.email })
            }
          }
        }
      }
    }

    // 2c. Check tier_deadline_reminder (within 3 days of cohort application deadline)
    const tierTrigger = triggerMap.get('tier_deadline_reminder')
    const canRunTier =
      options?.forceAllCronTimes ||
      !tierTrigger?.cronExpression ||
      matchesCronSchedule(tierTrigger.cronExpression)

    if (tierTrigger && tierTrigger.isEnabled && canRunTier && !s.assessmentSubmitted && s.isVerified) {
      const [cohortRow] = await db
        .select({ deadline: cohorts.applicationDeadline })
        .from(cohorts)
        .where(eq(cohorts.slug, s.cohortSlug || s.cohort || 'cohort-1'))
        .limit(1)

      if (cohortRow?.deadline) {
        const deadlineMs = new Date(cohortRow.deadline).getTime()
        const hoursUntilDeadline = (deadlineMs - now) / (1000 * 60 * 60)
        if (hoursUntilDeadline > 0 && hoursUntilDeadline <= 72) {
          const [alreadySent] = await db
            .select({ id: studentActivities.id })
            .from(studentActivities)
            .where(and(eq(studentActivities.studentId, s.id), eq(studentActivities.eventType, 'tier_deadline_reminder')))
            .limit(1)

          if (!alreadySent) {
            const result = await dispatchStudentJourneyEvent({
              event: 'tier_deadline_reminder',
              studentId: s.id,
              metadata: { hoursRemaining: Math.round(hoursUntilDeadline) },
            })
            if (result.success) {
              dispatched.push({ event: 'tier_deadline_reminder', studentId: s.id, email: s.email })
            }
          }
        }
      }
    }

    // 2d. Check session_reminder_24h (24h prior to booked Saturday Readiness Session)
    const sessionReminderTrigger = triggerMap.get('session_reminder_24h')
    const canRunSessionReminder =
      options?.forceAllCronTimes ||
      !sessionReminderTrigger?.cronExpression ||
      matchesCronSchedule(sessionReminderTrigger.cronExpression)

    if (sessionReminderTrigger && sessionReminderTrigger.isEnabled && canRunSessionReminder) {
      const [booking] = await db
        .select({
          id: readinessBookings.id,
          sessionId: readinessBookings.sessionId,
          sessionDate: readinessSessions.date,
          timeSlot: readinessSessions.timeSlot,
        })
        .from(readinessBookings)
        .innerJoin(readinessSessions, eq(readinessBookings.sessionId, readinessSessions.id))
        .where(eq(readinessBookings.email, s.email))
        .orderBy(desc(readinessSessions.date))
        .limit(1)

      if (booking?.sessionDate) {
        const sessionMs = new Date(booking.sessionDate).getTime()
        const hoursUntilSession = (sessionMs - now) / (1000 * 60 * 60)
        if (hoursUntilSession > 12 && hoursUntilSession <= 36) {
          const [alreadySent] = await db
            .select({ id: studentActivities.id })
            .from(studentActivities)
            .where(and(eq(studentActivities.studentId, s.id), eq(studentActivities.eventType, 'session_reminder_24h')))
            .limit(1)

          if (!alreadySent) {
            const result = await dispatchStudentJourneyEvent({
              event: 'session_reminder_24h',
              studentId: s.id,
              metadata: {
                sessionDate: new Date(booking.sessionDate).toLocaleDateString('en-IN', {
                  weekday: 'long',
                  day: 'numeric',
                  month: 'short',
                }),
                timeSlot: booking.timeSlot,
              },
            })
            if (result.success) {
              dispatched.push({ event: 'session_reminder_24h', studentId: s.id, email: s.email })
            }
          }
        }
      }
    }

    // 2e. Check session_post_attended & session_post_missed (within 72h after session concluded)
    const attendedTrigger = triggerMap.get('session_post_attended')
    const missedTrigger = triggerMap.get('session_post_missed')

    if (
      (attendedTrigger?.isEnabled || missedTrigger?.isEnabled) &&
      (options?.forceAllCronTimes ||
        (attendedTrigger && matchesCronSchedule(attendedTrigger.cronExpression)) ||
        (missedTrigger && matchesCronSchedule(missedTrigger.cronExpression)))
    ) {
      const [pastBooking] = await db
        .select({
          id: readinessBookings.id,
          attended: readinessBookings.attended,
          sessionDate: readinessSessions.date,
        })
        .from(readinessBookings)
        .innerJoin(readinessSessions, eq(readinessBookings.sessionId, readinessSessions.id))
        .where(eq(readinessBookings.email, s.email))
        .orderBy(desc(readinessSessions.date))
        .limit(1)

      if (pastBooking?.sessionDate) {
        const sessionEndMs = new Date(pastBooking.sessionDate).getTime()
        const hoursSinceSession = (now - sessionEndMs) / (1000 * 60 * 60)
        if (hoursSinceSession >= 2 && hoursSinceSession <= 72) {
          const targetPostEvent: StudentJourneyEvent = pastBooking.attended
            ? 'session_post_attended'
            : 'session_post_missed'

          const tCfg = triggerMap.get(targetPostEvent)
          if (tCfg && tCfg.isEnabled) {
            const [alreadySent] = await db
              .select({ id: studentActivities.id })
              .from(studentActivities)
              .where(and(eq(studentActivities.studentId, s.id), eq(studentActivities.eventType, targetPostEvent)))
              .limit(1)

            if (!alreadySent) {
              const result = await dispatchStudentJourneyEvent({
                event: targetPostEvent,
                studentId: s.id,
                metadata: { attended: pastBooking.attended },
              })
              if (result.success) {
                dispatched.push({ event: targetPostEvent, studentId: s.id, email: s.email })
              }
            }
          }
        }
      }
    }

    // 3. Evaluate active custom scheduled triggers based on candidate data rules
    const customScheduledTriggers = activeTriggers.filter(
      (t) =>
        t.category === 'scheduled' &&
        !t.isSystem &&
        !SYSTEM_JOURNEY_TRIGGER_KEYS.includes(t.triggerKey)
    )

    for (const ct of customScheduledTriggers) {
      const canRunCustom =
        options?.forceAllCronTimes || !ct.cronExpression || matchesCronSchedule(ct.cronExpression)
      if (!canRunCustom) continue

      const [alreadySentCustom] = await db
        .select({ id: studentActivities.id })
        .from(studentActivities)
        .where(and(eq(studentActivities.studentId, s.id), eq(studentActivities.eventType, ct.triggerKey)))
        .limit(1)
      if (alreadySentCustom) continue

      const matches = evaluateConditionRules(ct.conditionRules as TriggerConditionRule[], {
        student: s,
        assessment: null,
      })
      if (matches && ct.sendToCandidate && s.email) {
        const studentName = s.name || 'Candidate'
        const firstName = studentName.split(' ')[0] || 'Candidate'
        const templateData: Record<string, string> = {
          first_name: firstName,
          name: studentName,
          full_name: studentName,
          email: s.email,
          phone: s.phone || '',
          credits: (s.creditsEarned || 2000).toLocaleString('en-IN'),
          final_fee: (s.finalFee || 148000).toLocaleString('en-IN'),
          net_fee: (s.netPayableFee || 148000).toLocaleString('en-IN'),
          cohort_name: s.cohort || 'Cohort 1',
          status: s.status || 'Active',
          deadline_date: 'TBA',
          portal_url: 'https://www.studioincubator.com/account',
          assessment_url: 'https://www.studioincubator.com/account/assessment',
          total_score: 'In Progress',
        }
        let subject = ct.subject
        let html = ct.htmlContent
        for (const [key, val] of Object.entries(templateData)) {
          subject = subject.split(`{{${key}}}`).join(val)
          html = html.split(`{{${key}}}`).join(val)
        }
        const res = await sendOutboundEmail({
          to: s.email,
          subject,
          html,
          text: html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(),
          metadata: { triggerKey: ct.triggerKey, studentId: s.id, isCustomTrigger: true },
        })
        if (res.success) {
          await db.insert(studentActivities).values({
            studentId: s.id,
            eventType: ct.triggerKey,
            title: ct.name,
            message: subject,
            eventData: { triggerKey: ct.triggerKey, isCustomTrigger: true },
            isRead: false,
            dispatchedToWebhook: false,
            dispatchedToEmail: true,
          })
          dispatched.push({ event: ct.triggerKey, studentId: s.id, email: s.email })
        }
      }
    }
  }

  return {
    checkedCount: allActiveStudents.length,
    dispatchedEvents: dispatched,
  }
}

/**
 * Fetch unread notifications for a student
 */
export async function getStudentUnreadNotifications(studentId: number): Promise<{
  unreadCount: number
  notifications: Array<{
    id: number
    title: string
    message: string
    eventType: string
    createdAt: Date
  }>
}> {
  try {
    await ensureDatabaseSchema()
    const rows = await db
      .select({
        id: studentActivities.id,
        title: studentActivities.title,
        message: studentActivities.message,
        eventType: studentActivities.eventType,
        createdAt: studentActivities.createdAt,
      })
      .from(studentActivities)
      .where(eq(studentActivities.studentId, studentId))
      .orderBy(desc(studentActivities.createdAt))
      .limit(10)

    const unread = rows.filter((r) => r.title && r.message)

    return {
      unreadCount: unread.length,
      notifications: unread.map((r) => ({
        id: r.id,
        title: r.title || 'Notification',
        message: r.message || '',
        eventType: r.eventType,
        createdAt: r.createdAt,
      })),
    }
  } catch (err) {
    console.error('[getStudentUnreadNotifications] Error:', err)
    return { unreadCount: 0, notifications: [] }
  }
}

/**
 * Mark all notifications as read for a student
 */
export async function markStudentNotificationsAsRead(studentId: number): Promise<boolean> {
  try {
    await ensureDatabaseSchema()
    await db
      .update(studentActivities)
      .set({ isRead: true })
      .where(eq(studentActivities.studentId, studentId))
    return true
  } catch (err) {
    console.error('[markStudentNotificationsAsRead] Error:', err)
    return false
  }
}

/**
 * Evaluates active custom triggers and fires automated messaging when a candidate
 * requests, downloads, or views a downloadable document.
 */
export async function dispatchDocumentJourneyEvent({
  token,
  documentSlug,
  recipientEmail,
  downloadCount,
  isView,
}: {
  token: string
  documentSlug: string
  recipientEmail: string
  downloadCount: number
  isView: boolean
}): Promise<{ triggersFired: number }> {
  try {
    await ensureDatabaseSchema()
    const cleanEmail = (recipientEmail || '').toLowerCase().trim()
    if (!cleanEmail) return { triggersFired: 0 }

    // 1. Check if recipient is a registered student
    const [student] = await db
      .select()
      .from(students)
      .where(eq(students.email, cleanEmail))
      .limit(1)

    // 2. Fetch active custom instant triggers (excluding system ones)
    const customInstantTriggers = await db
      .select()
      .from(journeyTriggers)
      .where(
        and(
          eq(journeyTriggers.isEnabled, true),
          eq(journeyTriggers.category, 'instant'),
          eq(journeyTriggers.isSystem, false),
          notInArray(journeyTriggers.triggerKey, SYSTEM_JOURNEY_TRIGGER_KEYS)
        )
      )

    let firedCount = 0

    for (const ct of customInstantTriggers) {
      const matches = evaluateConditionRules(ct.conditionRules as TriggerConditionRule[], {
        student: student || {
          status: 'prospect',
          creditsEarned: 0,
          background: null,
          createdAt: new Date(),
          email: cleanEmail,
        },
        assessment: null,
        document: {
          slug: documentSlug,
          downloadCount,
          isViewed: isView || downloadCount > 0,
          isDispatched: true,
        },
      })

      if (matches) {
        firedCount++
        const recipientName = student?.name || cleanEmail.split('@')[0]
        const firstName = recipientName.split(' ')[0]
        const templateData: Record<string, string> = {
          first_name: firstName,
          name: recipientName,
          full_name: recipientName,
          email: cleanEmail,
          phone: student?.phone || '',
          document_slug: documentSlug,
          download_url: `https://www.studioincubator.com/d/${token}`,
          view_url: `https://www.studioincubator.com/d/${token}?view=1`,
        }

        // Send to Candidate if enabled
        if (ct.sendToCandidate) {
          let subject = ct.subject
          let html = ct.htmlContent
          for (const [key, val] of Object.entries(templateData)) {
            const regex = new RegExp(`\\{\\{${key}\\}\\}`, 'gi')
            subject = subject.replace(regex, val)
            html = html.replace(regex, val)
          }
          await sendOutboundEmail({
            to: cleanEmail,
            subject,
            html,
            metadata: {
              triggerKey: ct.triggerKey,
              documentSlug,
              token,
              channel: 'email',
            },
          })
        }

        // Alert Admissions Desk if enabled
        if (ct.sendToAdmin && ct.adminRecipients) {
          const adminSubj = `[Document Alert] Candidate ${recipientName} viewed ${documentSlug}`
          const adminHtml = `<p>Candidate <strong>${recipientName}</strong> (${cleanEmail}) accessed document <code>${documentSlug}</code> (total fetches: ${downloadCount}).</p>`
          await sendOutboundEmail({
            to: ct.adminRecipients,
            subject: adminSubj,
            html: adminHtml,
            metadata: {
              triggerKey: ct.triggerKey,
              documentSlug,
              recipientEmail: cleanEmail,
              adminAlert: true,
            },
          })
        }
      }
    }

    return { triggersFired: firedCount }
  } catch (err) {
    console.warn('[JourneyDispatcher] Failed to dispatch document journey event:', err)
    return { triggersFired: 0 }
  }
}
