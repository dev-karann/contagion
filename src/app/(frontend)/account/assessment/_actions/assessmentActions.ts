'use server'

import { revalidatePath } from 'next/cache'
import { eq } from 'drizzle-orm'
import { db } from '@/db'
import { students, studentAssessments, cohorts } from '@/db/schema'
import { ensureDatabaseSchema } from '@/db/autoMigrate'
import { getAuthenticatedStudent } from '@/app/(frontend)/_actions/studentAuth'
import { evaluateAssessmentAnswers } from '@/lib/data/assessmentKey'
import { saveApplicantVideo } from '@/lib/storage/videoStorage'
import { dispatchStudentJourneyEvent } from '@/lib/events/journeyDispatcher'
import { getCampusSettingsAction } from '@/app/(admin)/_actions/settingsActions'
import { computeNetPayableFee } from '@/lib/cohortFinance'

export interface SubmitAssessmentResult {
  success: boolean
  error?: string
  redirectUrl?: string
  totalScore?: number
  videoUploadFailed?: boolean
}

export interface AssessmentProgressState {
  step: number
  answers: Record<string, any>
  route: { track: string; level: string; senior: boolean } | null
  picked: string[] | null
  startedAt: number
  elapsedSeconds?: number
  sessionsCount?: number
  lastResumedAt?: string
  videoData?: { secs: number; url?: string; isMobile?: boolean } | null
  lastSavedAt?: string
}

/**
 * Saves real-time assessment sub-step progress directly to the student record on PostgreSQL.
 * Allows users to resume exactly where they left off, across devices or browser refreshes.
 */
export async function saveAssessmentProgressAction(
  progress: AssessmentProgressState
): Promise<{ success: boolean; error?: string; savedAt?: string }> {
  try {
    await ensureDatabaseSchema()
    const student = await getAuthenticatedStudent()

    if (!student) {
      return { success: false, error: 'You must be logged in to save assessment progress.' }
    }

    if (student.assessmentSubmitted) {
      return { success: false, error: 'Assessment already submitted.' }
    }

    const savedAt = new Date().toISOString()
    const sanitizedProgress: AssessmentProgressState = {
      step: Number(progress.step) || 0,
      answers: progress.answers || {},
      route: progress.route || null,
      picked: Array.isArray(progress.picked) ? progress.picked : null,
      startedAt: Number(progress.startedAt) || Date.now(),
      elapsedSeconds: Number(progress.elapsedSeconds) || 0,
      sessionsCount: Number(progress.sessionsCount) || 1,
      lastResumedAt: progress.lastResumedAt || savedAt,
      videoData: progress.videoData || null,
      lastSavedAt: savedAt,
    }

    await db
      .update(students)
      .set({
        assessmentProgress: sanitizedProgress,
        ...(((student.activeJourneyStage ?? 0) < 3) ? { activeJourneyStage: 3 } : {}),
        updatedAt: new Date(),
      })
      .where(eq(students.id, student.id))

    return { success: true, savedAt }
  } catch (err: unknown) {
    console.error('[saveAssessmentProgressAction] Error saving progress:', err)
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Failed to save progress.',
    }
  }
}

/**
 * Fetches the current student's saved assessment progress from the database.
 */
export async function getAssessmentProgressAction(): Promise<{
  success: boolean
  progress: AssessmentProgressState | null
  submitted: boolean
}> {
  try {
    await ensureDatabaseSchema()
    const student = await getAuthenticatedStudent()

    if (!student) {
      return { success: false, progress: null, submitted: false }
    }

    return {
      success: true,
      progress: (student.assessmentProgress as AssessmentProgressState) || null,
      submitted: Boolean(student.assessmentSubmitted),
    }
  } catch {
    return { success: false, progress: null, submitted: false }
  }
}

/**
 * Handles full assessment submission, video storage, auto-scoring, credit award, and trigger dispatch.
 */
export async function submitAssessmentAction(
  formData: FormData
): Promise<SubmitAssessmentResult> {
  try {
    await ensureDatabaseSchema()
    const student = await getAuthenticatedStudent()

    if (!student) {
      return { success: false, error: 'You must be logged in to submit an assessment.' }
    }

    // Check single-attempt policy (unless unlocked by admin)
    if (student.assessmentSubmitted) {
      return {
        success: false,
        error: 'You have already submitted your assessment. Please check your application status.',
        redirectUrl: '/account/status/submitted',
      }
    }

    const payloadRaw = formData.get('payload') as string
    if (!payloadRaw) {
      return { success: false, error: 'Missing assessment payload data.' }
    }

    let payload: {
      attemptId: string
      startedAt: string
      submittedAt: string
      minutes: number
      route: { track: string; level: string; senior: boolean }
      answers: Array<{ id?: string; key: string; section?: string; answer: string | string[] | null }>
      video?: { seconds?: number; url?: string }
      sendVideoViaEmail?: boolean
    }

    try {
      payload = JSON.parse(payloadRaw)
    } catch {
      return { success: false, error: 'Invalid assessment payload format.' }
    }

    // 1. Process Video Asset
    const videoFile = formData.get('video') as File | null
    let videoPublicUrl = payload.video?.url || null
    let videoStorageKey: string | null = null
    let videoFilesize: number | null = null
    let videoSeconds = payload.video?.seconds || 60

    if (videoFile && typeof videoFile.arrayBuffer === 'function') {
      const bytes = await videoFile.arrayBuffer()
      const buffer = Buffer.from(bytes)
      const saveRes = await saveApplicantVideo({
        fileBuffer: buffer,
        originalFilename: videoFile.name || 'answer_video.webm',
        mimeType: videoFile.type || 'video/webm',
        studentId: student.id,
      })

      if (saveRes.success) {
        videoPublicUrl = saveRes.publicUrl || null
        videoStorageKey = saveRes.storageKey || null
        videoFilesize = saveRes.filesize || null
      } else if (!payload.sendVideoViaEmail) {
        return {
          success: false,
          error: saveRes.error || 'Video upload could not be completed to cloud or local storage.',
          videoUploadFailed: true,
        }
      }
    }

    // 2. Server-side auto-scoring of Scenarios & Spot the Problem
    const scoreResult = evaluateAssessmentAnswers(payload.answers)

    // 3. Insert into custom_student_assessments
    const pickedQuestionKeys = payload.answers.map((a) => a.key)

    await db.insert(studentAssessments).values({
      studentId: student.id,
      attemptId: payload.attemptId || `si-pro-${Date.now()}`,
      status: 'submitted',
      routeTrack: payload.route?.track || 'early',
      routeLevel: payload.route?.level || 'core',
      isSenior: Boolean(payload.route?.senior),
      pickedQuestions: pickedQuestionKeys,
      answers: payload.answers.map((a) => ({
        id: a.id,
        key: a.key,
        section: a.section || 'General',
        answer: a.answer,
      })),
      videoPublicUrl,
      videoStorageKey,
      videoSeconds,
      videoFilesize,
      videoMimeType: videoFile?.type || 'video/webm',
      autoScoreScenarios: scoreResult.autoScoreScenarios,
      autoScoreSpotProblem: scoreResult.autoScoreSpotProblem,
      totalAutoScore: scoreResult.totalAutoScore,
      scoringDetails: scoreResult.breakdown,
      startedAt: new Date(payload.startedAt || Date.now() - 20 * 60 * 1000),
      submittedAt: new Date(payload.submittedAt || Date.now()),
      minutesSpent: payload.minutes || 20,
    })

    // 4. Update student record (+₹4,000 credits for 80% assessment + 20% video, milestone progression)
    const settings = await getCampusSettingsAction().catch(() => null)
    let cohortRecord = null
    if (student.cohortSlug) {
      const [foundCohort] = await db.select().from(cohorts).where(eq(cohorts.slug, student.cohortSlug)).limit(1)
      cohortRecord = foundCohort
    }
    const maxCreditsCap = cohortRecord?.maxCredits ?? settings?.maxMilestoneCredits ?? 10000
    const floorFee = cohortRecord?.launchOfferFee ?? settings?.launchOfferFee ?? 130000

    const currentEvents = (student.creditEvents as Record<string, any>) || {}
    const isReadinessBooked = Boolean(currentEvents.readinessBooked)
    const updatedEvents: Record<string, any> = {
      ...currentEvents,
      accountCreated: true,
      applicationSubmitted: true,
      readinessBooked: isReadinessBooked,
    }

    // Recompute milestone credits from cohort configuration:
    const accAmt = cohortRecord?.accountCreatedCredit ?? 2000
    const appAmt = cohortRecord?.applicationSubmittedCredit ?? 4000
    const readAmt = cohortRecord?.readinessSessionCredit ?? 2000
    const shareAmt = cohortRecord?.socialSharePlatformCredit ?? 500
    const maxShareAmt = cohortRecord?.maxSocialShareCredit ?? 2000

    let newCredits = 0
    if (updatedEvents.accountCreated ?? true) newCredits += accAmt
    if (updatedEvents.applicationSubmitted) newCredits += appAmt
    if (updatedEvents.readinessBooked) newCredits += readAmt
    const sShares = (updatedEvents.socialShares || {}) as Record<string, boolean>
    const shareCount = [
      Boolean(sShares.whatsapp || sShares.twitter),
      Boolean(sShares.linkedin),
      Boolean(sShares.facebook),
      Boolean(sShares.instagram),
    ].filter(Boolean).length
    newCredits += Math.min(maxShareAmt, shareCount * shareAmt)
    newCredits = Math.min(maxCreditsCap, newCredits)

    const scholarship = student.scholarshipAmount || 0
    const additionalDiscount = student.additionalDiscount || 0
    const hasUiuxAddon = student.hasUiuxAddon ?? false
    const uiuxAddonFee = student.uiuxAddonFee || cohortRecord?.uiuxAddonFee || 20000
    const scholarshipHigher = cohortRecord?.scholarshipHigher ?? 20000
    const finalFee = computeNetPayableFee({
      launchOfferFee: floorFee,
      credits: newCredits,
      scholarshipAmount: scholarship,
      additionalDiscount,
      hasUiuxAddon,
      uiuxAddonFee,
    })

    await db
      .update(students)
      .set({
        assessmentSubmitted: true,
        assessmentSubmittedAt: new Date(),
        assessmentProgress: null,
        status: 'under_review',
        speakingTaskStatus: payload.sendVideoViaEmail ? 'pending_email' : videoPublicUrl ? 'submitted' : student.speakingTaskStatus,
        speakingTaskUrl: videoPublicUrl || student.speakingTaskUrl,
        speakingTaskNotes: payload.sendVideoViaEmail
          ? 'Candidate selected to email video file directly to admissions@studioincubator.com'
          : videoPublicUrl
          ? `Recorded during assessment (${videoSeconds}s)`
          : student.speakingTaskNotes,
        creditEvents: updatedEvents,
        creditsEarned: newCredits,
        finalFee,
        netPayableFee: finalFee,
        activeJourneyStage: 3,
        updatedAt: new Date(),
      })
      .where(eq(students.id, student.id))

    // 5. Dispatch trigger point: 'app_submitted'
    dispatchStudentJourneyEvent({
      event: 'app_submitted',
      studentId: student.id,
      metadata: {
        totalAutoScore: scoreResult.totalAutoScore,
        autoScoreScenarios: scoreResult.autoScoreScenarios,
        autoScoreSpotProblem: scoreResult.autoScoreSpotProblem,
        route: payload.route,
        videoPublicUrl,
        creditsAwarded: 4000,
        totalCredits: newCredits,
      },
    }).catch((err) => console.error('[submitAssessmentAction] Event dispatch error:', err))

    revalidatePath('/account')
    revalidatePath('/account/status/submitted')
    revalidatePath('/admin/students')
    revalidatePath(`/admin/students/${student.id}`)

    return {
      success: true,
      redirectUrl: '/account/status/submitted',
      totalScore: scoreResult.totalAutoScore,
    }
  } catch (err: unknown) {
    console.error('[submitAssessmentAction] Error:', err)
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Failed to submit assessment.',
    }
  }
}
