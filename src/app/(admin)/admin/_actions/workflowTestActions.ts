'use server'

import { eq, and, desc } from 'drizzle-orm'
import bcrypt from 'bcryptjs'
import { revalidatePath } from 'next/cache'
import { db } from '@/db'
import {
  students,
  studentAssessments,
  readinessSessions,
  readinessBookings,
  journeyTriggers,
} from '@/db/schema'
import { ensureDatabaseSchema } from '@/db/autoMigrate'
import { getAdminSession } from '@/lib/adminAuth'
import { dispatchStudentJourneyEvent, StudentJourneyEvent } from '@/lib/events/journeyDispatcher'
import { generateSecureTemporaryPassword } from '@/lib/passwordUtils'

export interface TestStudentDossier {
  id: number
  uuid: string
  name: string
  email: string
  phone: string
  status: string
  isVerified: boolean
  isSuspended: boolean
  creditsEarned: number
  finalFee: number
  netPayableFee: number
  cohort: string
  activeJourneyStage: number
  cardsExploredCount: number
  cardsExplored: string[]
  assessmentStep: number // 0 = not started, 1-15 = draft, 16 = finished
  hasVideoUploaded: boolean
  videoUploadFailed: boolean
  isAssessmentSubmitted: boolean
  sessionBookingStatus: 'none' | 'booked' | 'attended' | 'missed'
  updatedAt: string
}

export interface TriggerExecutionResult {
  success: boolean
  triggerKey: string
  recipientEmail: string
  subject: string
  deliveryMessage: string
  timestamp: string
  error?: string
}

/**
 * Toggle individual card read/unread status on the test candidate
 */
export async function toggleCandidateCardAction(params: {
  studentId: number
  cardId: string
}): Promise<{ success: boolean; dossier?: TestStudentDossier; error?: string }> {
  try {
    await ensureDatabaseSchema()
    const session = await getAdminSession()
    if (!session) return { success: false, error: 'Unauthorized' }

    const [student] = await db.select().from(students).where(eq(students.id, params.studentId)).limit(1)
    if (!student) return { success: false, error: 'Student not found' }

    const currentCards: string[] = Array.isArray(student.cardsExplored) ? (student.cardsExplored as string[]) : []
    let updatedCards: string[]

    if (currentCards.includes(params.cardId)) {
      updatedCards = currentCards.filter((id) => id !== params.cardId)
    } else {
      updatedCards = [...currentCards, params.cardId]
    }

    await db
      .update(students)
      .set({
        cardsExplored: updatedCards,
        updatedAt: new Date(),
      })
      .where(eq(students.id, params.studentId))

    const dossier = await getTestCandidateAction(student.email)
    revalidatePath('/admin/email-templates')
    return { success: true, dossier: dossier || undefined }
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : 'Error updating card status' }
  }
}

/**
 * Set full list of read cards at once
 */
export async function setCandidateCardsAction(params: {
  studentId: number
  cardIds: string[]
}): Promise<{ success: boolean; dossier?: TestStudentDossier; error?: string }> {
  try {
    await ensureDatabaseSchema()
    const session = await getAdminSession()
    if (!session) return { success: false, error: 'Unauthorized' }

    const [student] = await db.select().from(students).where(eq(students.id, params.studentId)).limit(1)
    if (!student) return { success: false, error: 'Student not found' }

    await db
      .update(students)
      .set({
        cardsExplored: params.cardIds,
        updatedAt: new Date(),
      })
      .where(eq(students.id, params.studentId))

    const dossier = await getTestCandidateAction(student.email)
    revalidatePath('/admin/email-templates')
    return { success: true, dossier: dossier || undefined }
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : 'Error setting cards' }
  }
}

const defaultProgress = {
  step: 0,
  answers: {} as Record<string, any>,
  route: null as { track: string; level: string; senior: boolean } | null,
  picked: null as string[] | null,
  startedAt: Date.now(),
  lastSavedAt: new Date().toISOString(),
}

/**
 * List all existing applicants from custom_students for dropdown selection
 */
export async function listExistingApplicantsAction(): Promise<
  Array<{
    id: number
    name: string
    email: string
    status: string
    cohort: string
    isVerified: boolean
    creditsEarned: number
  }>
> {
  await ensureDatabaseSchema()
  const session = await getAdminSession()
  if (!session) return []

  const rows = await db
    .select({
      id: students.id,
      name: students.name,
      email: students.email,
      status: students.status,
      cohort: students.cohort,
      isVerified: students.isVerified,
      creditsEarned: students.creditsEarned,
    })
    .from(students)
    .where(eq(students.isSuspended, false))
    .orderBy(desc(students.updatedAt))
    .limit(50)

  return rows
}

/**
 * Fetch or locate candidate dossier by student ID or email
 */
export async function getTestCandidateAction(
  customEmailOrId?: string | number
): Promise<TestStudentDossier | null> {
  await ensureDatabaseSchema()
  const session = await getAdminSession()
  if (!session) throw new Error('Unauthorized')

  let studentRecord

  if (typeof customEmailOrId === 'number') {
    const [found] = await db
      .select()
      .from(students)
      .where(eq(students.id, customEmailOrId))
      .limit(1)
    studentRecord = found
  } else if (customEmailOrId && typeof customEmailOrId === 'string' && customEmailOrId.trim()) {
    const targetEmail = customEmailOrId.trim().toLowerCase()
    const [found] = await db
      .select()
      .from(students)
      .where(eq(students.email, targetEmail))
      .limit(1)
    studentRecord = found
  } else {
    // Look for existing candidate with test-sandbox or recently updated student
    const [found] = await db
      .select()
      .from(students)
      .where(eq(students.assignedPod, 'test-sandbox'))
      .orderBy(desc(students.updatedAt))
      .limit(1)
    studentRecord = found
  }

  if (!studentRecord) return null

  // Fetch assessment
  const [assessment] = await db
    .select()
    .from(studentAssessments)
    .where(eq(studentAssessments.studentId, studentRecord.id))
    .limit(1)

  // Fetch readiness session booking
  const [booking] = await db
    .select()
    .from(readinessBookings)
    .where(eq(readinessBookings.email, studentRecord.email))
    .limit(1)

  const progress = studentRecord.assessmentProgress as { step?: number } | null
  const cards = Array.isArray(studentRecord.cardsExplored) ? (studentRecord.cardsExplored as string[]) : []

  let sessionStatus: TestStudentDossier['sessionBookingStatus'] = 'none'
  if (booking) {
    if (booking.attended) sessionStatus = 'attended'
    else if (booking.passSent && !booking.attended) sessionStatus = 'missed'
    else sessionStatus = 'booked'
  }

  return {
    id: studentRecord.id,
    uuid: studentRecord.uuid || '',
    name: studentRecord.name,
    email: studentRecord.email,
    phone: studentRecord.phone || '+91 98000 00000',
    status: studentRecord.status,
    isVerified: studentRecord.isVerified,
    isSuspended: studentRecord.isSuspended,
    creditsEarned: studentRecord.creditsEarned,
    finalFee: studentRecord.finalFee,
    netPayableFee: studentRecord.netPayableFee,
    cohort: studentRecord.cohort,
    activeJourneyStage: studentRecord.activeJourneyStage ?? 1,
    cardsExploredCount: cards.length,
    cardsExplored: cards,
    assessmentStep: progress?.step !== undefined ? Number(progress.step) + 1 : assessment ? 16 : 0,
    hasVideoUploaded: Boolean(assessment?.videoPublicUrl || studentRecord.speakingTaskUrl),
    videoUploadFailed: studentRecord.speakingTaskStatus === 'failed',
    isAssessmentSubmitted: Boolean(assessment?.submittedAt || studentRecord.assessmentSubmitted),
    sessionBookingStatus: sessionStatus,
    updatedAt: studentRecord.updatedAt ? new Date(studentRecord.updatedAt).toISOString() : new Date().toISOString(),
  }
}

/**
 * Create or reset test candidate record with custom email
 */
export async function createOrResetTestCandidateAction(params: {
  email: string
  name?: string
  phone?: string
}): Promise<{ success: boolean; dossier?: TestStudentDossier; error?: string }> {
  try {
    await ensureDatabaseSchema()
    const session = await getAdminSession()
    if (!session) return { success: false, error: 'Unauthorized: Admin authentication required.' }

    const cleanEmail = params.email.trim().toLowerCase()
    if (!cleanEmail || !cleanEmail.includes('@')) {
      return { success: false, error: 'Please enter a valid target email address.' }
    }

    const testName = params.name?.trim() || 'Test Candidate (QA)'
    const testPhone = params.phone?.trim() || '+91 98000 00000'
    const testTempPassword = generateSecureTemporaryPassword()
    const defaultPasswordHash = await bcrypt.hash(testTempPassword, 10)

    const [existing] = await db
      .select()
      .from(students)
      .where(eq(students.email, cleanEmail))
      .limit(1)

    let studentId: number

    if (existing) {
      // Clean up any existing assessments and bookings
      await db.delete(studentAssessments).where(eq(studentAssessments.studentId, existing.id))
      await db.delete(readinessBookings).where(eq(readinessBookings.email, cleanEmail))

      // Reset existing test candidate to fresh Day 1 state
      await db
        .update(students)
        .set({
          name: testName,
          phone: testPhone,
          status: 'pending_verification',
          isVerified: true,
          isSuspended: false,
          creditsEarned: 2000,
          finalFee: 148000,
          netPayableFee: 148000,
          activeJourneyStage: 1,
          assignedPod: 'test-sandbox',
          cardsExplored: [],
          assessmentProgress: defaultProgress,
          assessmentSubmitted: false,
          assessmentSubmittedAt: null,
          speakingTaskStatus: 'pending',
          speakingTaskUrl: null,
          scholarshipBand: 'none',
          scholarshipAmount: 0,
          updatedAt: new Date(),
        })
        .where(eq(students.id, existing.id))
      studentId = existing.id
    } else {
      // Create brand new candidate
      const [inserted] = await db
        .insert(students)
        .values({
          uuid: crypto.randomUUID(),
          email: cleanEmail,
          passwordHash: defaultPasswordHash,
          name: testName,
          phone: testPhone,
          status: 'pending_verification',
          isVerified: true,
          isSuspended: false,
          cohort: 'cohort-1',
          cohortSlug: 'cohort-1',
          assignedPod: 'test-sandbox',
          creditsEarned: 2000,
          finalFee: 148000,
          netPayableFee: 148000,
          activeJourneyStage: 1,
          cardsExplored: [],
          assessmentProgress: defaultProgress,
        })
        .returning({ id: students.id })
      studentId = inserted.id
    }

    const dossier = await getTestCandidateAction(cleanEmail)
    revalidatePath('/admin/email-templates')
    return { success: true, dossier: dossier || undefined }
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : 'Error creating test candidate' }
  }
}

/**
 * Rapid simulation preset states
 */
export async function setTestCandidatePresetStateAction(params: {
  studentId: number
  preset:
    | 'registered'
    | 'verified_unread_cards'
    | 'cards_read'
    | 'assessment_draft_step8'
    | 'assessment_video_missing'
    | 'assessment_video_error'
    | 'assessment_submitted'
    | 'retake_unlocked'
    | 'on_hold'
    | 'selected_offer'
    | 'not_selected'
    | 'session_booked'
    | 'session_attended'
    | 'session_missed'
}): Promise<{ success: boolean; dossier?: TestStudentDossier; error?: string }> {
  try {
    await ensureDatabaseSchema()
    const session = await getAdminSession()
    if (!session) return { success: false, error: 'Unauthorized' }

    const { studentId, preset } = params

    const [studentRecord] = await db.select().from(students).where(eq(students.id, studentId)).limit(1)
    if (!studentRecord) return { success: false, error: 'Student candidate record not found' }

    const studentEmail = studentRecord.email

    switch (preset) {
      case 'registered':
        // Rollback all assessments and bookings
        await db.delete(studentAssessments).where(eq(studentAssessments.studentId, studentId))
        await db.delete(readinessBookings).where(eq(readinessBookings.email, studentEmail))

        await db
          .update(students)
          .set({
            status: 'pending_verification',
            isVerified: false,
            creditsEarned: 2000,
            finalFee: 148000,
            netPayableFee: 148000,
            scholarshipBand: 'none',
            scholarshipAmount: 0,
            activeJourneyStage: 1,
            cardsExplored: [],
            assessmentProgress: null,
            assessmentSubmitted: false,
            assessmentSubmittedAt: null,
            speakingTaskStatus: 'pending',
            speakingTaskUrl: null,
            speakingTaskNotes: null,
            updatedAt: new Date(),
          })
          .where(eq(students.id, studentId))
        break

      case 'verified_unread_cards':
        // Rollback all assessments and bookings
        await db.delete(studentAssessments).where(eq(studentAssessments.studentId, studentId))
        await db.delete(readinessBookings).where(eq(readinessBookings.email, studentEmail))

        await db
          .update(students)
          .set({
            status: 'pending_verification',
            isVerified: true,
            creditsEarned: 2000,
            finalFee: 148000,
            netPayableFee: 148000,
            scholarshipBand: 'none',
            scholarshipAmount: 0,
            activeJourneyStage: 2,
            cardsExplored: ['programme'], // only 1 card read (< 5)
            assessmentProgress: null,
            assessmentSubmitted: false,
            assessmentSubmittedAt: null,
            speakingTaskStatus: 'pending',
            speakingTaskUrl: null,
            speakingTaskNotes: null,
            updatedAt: new Date(Date.now() - 49 * 60 * 60 * 1000), // 49h ago for 48h idle reminder
          })
          .where(eq(students.id, studentId))
        break

      case 'cards_read':
        // Rollback all assessments and bookings
        await db.delete(studentAssessments).where(eq(studentAssessments.studentId, studentId))
        await db.delete(readinessBookings).where(eq(readinessBookings.email, studentEmail))

        await db
          .update(students)
          .set({
            status: 'pending_verification',
            isVerified: true,
            creditsEarned: 2000,
            finalFee: 148000,
            netPayableFee: 148000,
            scholarshipBand: 'none',
            scholarshipAmount: 0,
            activeJourneyStage: 3,
            cardsExplored: ['programme', 'studio', 'selection', 'fees', 'credits'],
            assessmentProgress: defaultProgress,
            assessmentSubmitted: false,
            assessmentSubmittedAt: null,
            speakingTaskStatus: 'pending',
            speakingTaskUrl: null,
            speakingTaskNotes: null,
            updatedAt: new Date(),
          })
          .where(eq(students.id, studentId))
        break

      case 'assessment_draft_step8':
        // Rollback submitted assessments and bookings
        await db.delete(studentAssessments).where(eq(studentAssessments.studentId, studentId))
        await db.delete(readinessBookings).where(eq(readinessBookings.email, studentEmail))

        await db
          .update(students)
          .set({
            status: 'pending_verification',
            isVerified: true,
            creditsEarned: 2000,
            finalFee: 148000,
            netPayableFee: 148000,
            scholarshipBand: 'none',
            scholarshipAmount: 0,
            activeJourneyStage: 3,
            cardsExplored: ['programme', 'studio', 'selection', 'fees', 'credits'],
            assessmentProgress: {
              ...defaultProgress,
              step: 7, // Step 8 in progress
              lastSavedAt: new Date(Date.now() - 26 * 60 * 60 * 1000).toISOString(),
            },
            assessmentSubmitted: false,
            assessmentSubmittedAt: null,
            speakingTaskStatus: 'pending',
            speakingTaskUrl: null,
            speakingTaskNotes: null,
            updatedAt: new Date(),
          })
          .where(eq(students.id, studentId))
        break

      case 'assessment_video_missing':
        // Rollback submitted assessments and bookings
        await db.delete(studentAssessments).where(eq(studentAssessments.studentId, studentId))
        await db.delete(readinessBookings).where(eq(readinessBookings.email, studentEmail))

        await db
          .update(students)
          .set({
            status: 'pending_verification',
            isVerified: true,
            creditsEarned: 2000,
            finalFee: 148000,
            netPayableFee: 148000,
            scholarshipBand: 'none',
            scholarshipAmount: 0,
            activeJourneyStage: 3,
            cardsExplored: ['programme', 'studio', 'selection', 'fees', 'credits'],
            assessmentProgress: {
              ...defaultProgress,
              step: 15, // All 16 written questions done, video pending
              lastSavedAt: new Date(Date.now() - 14 * 60 * 60 * 1000).toISOString(),
            },
            assessmentSubmitted: false,
            assessmentSubmittedAt: null,
            speakingTaskStatus: 'pending',
            speakingTaskUrl: null,
            speakingTaskNotes: null,
            updatedAt: new Date(),
          })
          .where(eq(students.id, studentId))
        break

      case 'assessment_video_error':
        // Rollback submitted assessments and bookings
        await db.delete(studentAssessments).where(eq(studentAssessments.studentId, studentId))
        await db.delete(readinessBookings).where(eq(readinessBookings.email, studentEmail))

        await db
          .update(students)
          .set({
            status: 'pending_verification',
            isVerified: true,
            cardsExplored: ['programme', 'studio', 'selection', 'fees', 'credits'],
            speakingTaskStatus: 'failed',
            speakingTaskNotes: 'Video file corrupted or unsupported audio codec.',
            updatedAt: new Date(),
          })
          .where(eq(students.id, studentId))
        break

      case 'assessment_submitted':
        // Clear any bookings from Saturday session
        await db.delete(readinessBookings).where(eq(readinessBookings.email, studentEmail))

        // Replace with 1 clean assessment row
        await db.delete(studentAssessments).where(eq(studentAssessments.studentId, studentId))
        await db.insert(studentAssessments).values({
          studentId,
          attemptId: `att-${studentId}-${Date.now()}`,
          status: 'submitted',
          routeTrack: 'design',
          routeLevel: 'core',
          pickedQuestions: ['q1', 'q2'],
          answers: [{ key: 'q1', section: 'profile', answer: 'Sample test response' }],
          startedAt: new Date(Date.now() - 3600000),
          submittedAt: new Date(),
          videoPublicUrl: 'https://media.studioincubator.com/applicant-videos/sample-test.mp4',
        })

        await db
          .update(students)
          .set({
            status: 'under_review',
            isVerified: true,
            creditsEarned: 6000, // +₹4,000 credits added
            finalFee: 144000,
            netPayableFee: 144000,
            scholarshipBand: 'none',
            scholarshipAmount: 0,
            activeJourneyStage: 4,
            cardsExplored: ['programme', 'studio', 'selection', 'fees', 'credits'],
            speakingTaskStatus: 'submitted',
            speakingTaskUrl: 'https://media.studioincubator.com/applicant-videos/sample-test.mp4',
            speakingTaskNotes: 'Video response uploaded & verified.',
            assessmentSubmitted: true,
            assessmentSubmittedAt: new Date(),
            assessmentProgress: {
              ...defaultProgress,
              step: 16,
              lastSavedAt: new Date().toISOString(),
            },
            updatedAt: new Date(),
          })
          .where(eq(students.id, studentId))
        break

      case 'retake_unlocked':
        await db.delete(studentAssessments).where(eq(studentAssessments.studentId, studentId))
        await db.delete(readinessBookings).where(eq(readinessBookings.email, studentEmail))

        await db
          .update(students)
          .set({
            status: 'under_review',
            isVerified: true,
            activeJourneyStage: 3,
            assessmentSubmitted: false,
            assessmentSubmittedAt: null,
            assessmentProgress: defaultProgress,
            speakingTaskStatus: 'pending',
            speakingTaskUrl: null,
            speakingTaskNotes: null,
            updatedAt: new Date(),
          })
          .where(eq(students.id, studentId))
        break

      case 'on_hold': {
        await db.delete(readinessBookings).where(eq(readinessBookings.email, studentEmail))

        const [existingAssess] = await db
          .select()
          .from(studentAssessments)
          .where(eq(studentAssessments.studentId, studentId))
          .limit(1)

        if (!existingAssess) {
          await db.insert(studentAssessments).values({
            studentId,
            attemptId: `att-${studentId}-${Date.now()}`,
            status: 'submitted',
            routeTrack: 'design',
            routeLevel: 'core',
            pickedQuestions: ['q1', 'q2'],
            answers: [{ key: 'q1', section: 'profile', answer: 'Sample test response' }],
            startedAt: new Date(Date.now() - 3600000),
            submittedAt: new Date(),
            videoPublicUrl: 'https://media.studioincubator.com/applicant-videos/sample-test.mp4',
          })
        }

        await db
          .update(students)
          .set({
            status: 'on_hold',
            isVerified: true,
            activeJourneyStage: 4,
            creditsEarned: 6000,
            finalFee: 144000,
            netPayableFee: 144000,
            cardsExplored: ['programme', 'studio', 'selection', 'fees', 'credits'],
            assessmentSubmitted: true,
            speakingTaskStatus: 'submitted',
            speakingTaskUrl: 'https://media.studioincubator.com/applicant-videos/sample-test.mp4',
            updatedAt: new Date(),
          })
          .where(eq(students.id, studentId))
        break
      }

      case 'selected_offer': {
        await db.delete(readinessBookings).where(eq(readinessBookings.email, studentEmail))

        const [existingAssess] = await db
          .select()
          .from(studentAssessments)
          .where(eq(studentAssessments.studentId, studentId))
          .limit(1)

        if (!existingAssess) {
          await db.insert(studentAssessments).values({
            studentId,
            attemptId: `att-${studentId}-${Date.now()}`,
            status: 'submitted',
            routeTrack: 'design',
            routeLevel: 'core',
            pickedQuestions: ['q1', 'q2'],
            answers: [{ key: 'q1', section: 'profile', answer: 'Sample test response' }],
            startedAt: new Date(Date.now() - 3600000),
            submittedAt: new Date(),
            videoPublicUrl: 'https://media.studioincubator.com/applicant-videos/sample-test.mp4',
          })
        }

        await db
          .update(students)
          .set({
            status: 'selected',
            isVerified: true,
            activeJourneyStage: 4,
            creditsEarned: 6000,
            scholarshipBand: 'band_b',
            scholarshipAmount: 20000,
            finalFee: 124000,
            netPayableFee: 124000,
            cardsExplored: ['programme', 'studio', 'selection', 'fees', 'credits'],
            assessmentSubmitted: true,
            speakingTaskStatus: 'submitted',
            speakingTaskUrl: 'https://media.studioincubator.com/applicant-videos/sample-test.mp4',
            updatedAt: new Date(),
          })
          .where(eq(students.id, studentId))
        break
      }

      case 'not_selected': {
        await db.delete(readinessBookings).where(eq(readinessBookings.email, studentEmail))

        const [existingAssess] = await db
          .select()
          .from(studentAssessments)
          .where(eq(studentAssessments.studentId, studentId))
          .limit(1)

        if (!existingAssess) {
          await db.insert(studentAssessments).values({
            studentId,
            attemptId: `att-${studentId}-${Date.now()}`,
            status: 'submitted',
            routeTrack: 'design',
            routeLevel: 'core',
            pickedQuestions: ['q1', 'q2'],
            answers: [{ key: 'q1', section: 'profile', answer: 'Sample test response' }],
            startedAt: new Date(Date.now() - 3600000),
            submittedAt: new Date(),
            videoPublicUrl: 'https://media.studioincubator.com/applicant-videos/sample-test.mp4',
          })
        }

        await db
          .update(students)
          .set({
            status: 'not_selected',
            isVerified: true,
            activeJourneyStage: 4,
            cardsExplored: ['programme', 'studio', 'selection', 'fees', 'credits'],
            assessmentSubmitted: true,
            updatedAt: new Date(),
          })
          .where(eq(students.id, studentId))
        break
      }

      case 'session_booked': {
        const [existingAssess] = await db
          .select()
          .from(studentAssessments)
          .where(eq(studentAssessments.studentId, studentId))
          .limit(1)

        if (!existingAssess) {
          await db.insert(studentAssessments).values({
            studentId,
            attemptId: `att-${studentId}-${Date.now()}`,
            status: 'submitted',
            routeTrack: 'design',
            routeLevel: 'core',
            pickedQuestions: ['q1', 'q2'],
            answers: [{ key: 'q1', section: 'profile', answer: 'Sample test response' }],
            startedAt: new Date(Date.now() - 3600000),
            submittedAt: new Date(),
            videoPublicUrl: 'https://media.studioincubator.com/applicant-videos/sample-test.mp4',
          })
        }

        let [sessionRow] = await db.select().from(readinessSessions).limit(1)
        if (!sessionRow) {
          const [newSession] = await db
            .insert(readinessSessions)
            .values({
              date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
              label: 'Sat Next Week',
              timeSlot: '11:00 AM - 1:00 PM',
              status: 'open',
              maxCapacity: 16,
            })
            .returning()
          sessionRow = newSession
        }

        const [existingBooking] = await db
          .select()
          .from(readinessBookings)
          .where(eq(readinessBookings.email, studentEmail))
          .limit(1)

        if (existingBooking) {
          await db
            .update(readinessBookings)
            .set({ attended: false, passSent: false })
            .where(eq(readinessBookings.id, existingBooking.id))
        } else {
          await db.insert(readinessBookings).values({
            sessionId: sessionRow.id,
            name: studentRecord.name,
            email: studentEmail,
            phone: studentRecord.phone || '+91 98000 00000',
            attended: false,
            passSent: false,
          })
        }

        await db
          .update(students)
          .set({
            isVerified: true,
            cardsExplored: ['programme', 'studio', 'selection', 'fees', 'credits'],
            assessmentSubmitted: true,
            creditsEarned: 6000,
            finalFee: 144000,
            netPayableFee: 144000,
            updatedAt: new Date(),
          })
          .where(eq(students.id, studentId))
        break
      }

      case 'session_attended': {
        const [existingAssess] = await db
          .select()
          .from(studentAssessments)
          .where(eq(studentAssessments.studentId, studentId))
          .limit(1)

        if (!existingAssess) {
          await db.insert(studentAssessments).values({
            studentId,
            attemptId: `att-${studentId}-${Date.now()}`,
            status: 'submitted',
            routeTrack: 'design',
            routeLevel: 'core',
            pickedQuestions: ['q1', 'q2'],
            answers: [{ key: 'q1', section: 'profile', answer: 'Sample test response' }],
            startedAt: new Date(Date.now() - 3600000),
            submittedAt: new Date(),
            videoPublicUrl: 'https://media.studioincubator.com/applicant-videos/sample-test.mp4',
          })
        }

        let [sessionRow] = await db.select().from(readinessSessions).limit(1)
        if (!sessionRow) {
          const [newSession] = await db
            .insert(readinessSessions)
            .values({
              date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
              label: 'Sat Next Week',
              timeSlot: '11:00 AM - 1:00 PM',
              status: 'open',
              maxCapacity: 16,
            })
            .returning()
          sessionRow = newSession
        }

        const [existingBooking] = await db
          .select()
          .from(readinessBookings)
          .where(eq(readinessBookings.email, studentEmail))
          .limit(1)

        if (existingBooking) {
          await db
            .update(readinessBookings)
            .set({ attended: true, passSent: true })
            .where(eq(readinessBookings.id, existingBooking.id))
        } else {
          await db.insert(readinessBookings).values({
            sessionId: sessionRow.id,
            name: studentRecord.name,
            email: studentEmail,
            phone: studentRecord.phone || '+91 98000 00000',
            attended: true,
            passSent: true,
          })
        }

        await db
          .update(students)
          .set({
            isVerified: true,
            cardsExplored: ['programme', 'studio', 'selection', 'fees', 'credits'],
            assessmentSubmitted: true,
            creditsEarned: 8000,
            finalFee: 142000,
            netPayableFee: 142000,
            updatedAt: new Date(),
          })
          .where(eq(students.id, studentId))
        break
      }

      case 'session_missed': {
        const [existingAssess] = await db
          .select()
          .from(studentAssessments)
          .where(eq(studentAssessments.studentId, studentId))
          .limit(1)

        if (!existingAssess) {
          await db.insert(studentAssessments).values({
            studentId,
            attemptId: `att-${studentId}-${Date.now()}`,
            status: 'submitted',
            routeTrack: 'design',
            routeLevel: 'core',
            pickedQuestions: ['q1', 'q2'],
            answers: [{ key: 'q1', section: 'profile', answer: 'Sample test response' }],
            startedAt: new Date(Date.now() - 3600000),
            submittedAt: new Date(),
            videoPublicUrl: 'https://media.studioincubator.com/applicant-videos/sample-test.mp4',
          })
        }

        let [sessionRow] = await db.select().from(readinessSessions).limit(1)
        if (!sessionRow) {
          const [newSession] = await db
            .insert(readinessSessions)
            .values({
              date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
              label: 'Sat Last Week',
              timeSlot: '11:00 AM - 1:00 PM',
              status: 'completed',
              maxCapacity: 16,
            })
            .returning()
          sessionRow = newSession
        }

        const [existingBooking] = await db
          .select()
          .from(readinessBookings)
          .where(eq(readinessBookings.email, studentEmail))
          .limit(1)

        if (existingBooking) {
          await db
            .update(readinessBookings)
            .set({ attended: false, passSent: true })
            .where(eq(readinessBookings.id, existingBooking.id))
        } else {
          await db.insert(readinessBookings).values({
            sessionId: sessionRow.id,
            name: studentRecord.name,
            email: studentEmail,
            phone: studentRecord.phone || '+91 98000 00000',
            attended: false,
            passSent: true,
          })
        }

        await db
          .update(students)
          .set({
            isVerified: true,
            cardsExplored: ['programme', 'studio', 'selection', 'fees', 'credits'],
            assessmentSubmitted: true,
            updatedAt: new Date(),
          })
          .where(eq(students.id, studentId))
        break
      }
    }

    const [s] = await db.select().from(students).where(eq(students.id, studentId)).limit(1)
    const dossier = await getTestCandidateAction(s?.email)
    revalidatePath('/admin/email-templates')
    revalidatePath('/admin/students')
    revalidatePath(`/admin/students/${studentId}`)
    return { success: true, dossier: dossier || undefined }
    return { success: true, dossier: dossier || undefined }
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : 'Error setting preset state' }
  }
}

/**
 * Execute a specific journey trigger event for the test candidate with validation check
 */
export async function fireJourneyTriggerTestAction(params: {
  studentId: number
  triggerKey: string
  customRecipientEmail?: string
  autoApplyPrerequisite?: boolean
}): Promise<TriggerExecutionResult> {
  try {
    await ensureDatabaseSchema()
    const session = await getAdminSession()
    if (!session) {
      return {
        success: false,
        triggerKey: params.triggerKey,
        recipientEmail: params.customRecipientEmail || '',
        subject: '',
        deliveryMessage: '',
        timestamp: new Date().toLocaleTimeString(),
        error: 'Unauthorized: Admin authentication required.',
      }
    }

    const { studentId, triggerKey, autoApplyPrerequisite } = params

    // 1. Fetch test candidate
    const [student] = await db
      .select()
      .from(students)
      .where(eq(students.id, studentId))
      .limit(1)

    if (!student) {
      return {
        success: false,
        triggerKey,
        recipientEmail: params.customRecipientEmail || '',
        subject: '',
        deliveryMessage: '',
        timestamp: new Date().toLocaleTimeString(),
        error: 'Test student record not found. Please create or reset test user first.',
      }
    }

    // 2. Fetch Trigger configuration
    const [trigger] = await db
      .select()
      .from(journeyTriggers)
      .where(eq(journeyTriggers.triggerKey, triggerKey))
      .limit(1)

    if (!trigger) {
      return {
        success: false,
        triggerKey,
        recipientEmail: student.email,
        subject: '',
        deliveryMessage: '',
        timestamp: new Date().toLocaleTimeString(),
        error: `Trigger '${triggerKey}' is not configured in database.`,
      }
    }

    // 3. Auto-apply state prerequisite if requested
    if (autoApplyPrerequisite) {
      const presetMap: Record<string, Parameters<typeof setTestCandidatePresetStateAction>[0]['preset']> = {
        welcome: 'registered',
        app_unlocked: 'cards_read',
        intro_pending: 'verified_unread_cards',
        incomplete_application: 'assessment_draft_step8',
        incomplete_application_48h: 'assessment_draft_step8',
        incomplete_application_72h: 'assessment_draft_step8',
        video_pending: 'assessment_video_missing',
        video_upload_error: 'assessment_video_error',
        app_submitted: 'assessment_submitted',
        unlock_next_attempt: 'retake_unlocked',
        on_hold: 'on_hold',
        user_selection: 'selected_offer',
        user_not_selection: 'not_selected',
        tier_deadline_reminder: 'assessment_draft_step8',
        session_reminder_24h: 'session_booked',
        session_post_attended: 'session_attended',
        session_post_missed: 'session_missed',
      }
      const matchedPreset = presetMap[triggerKey]
      if (matchedPreset) {
        await setTestCandidatePresetStateAction({ studentId, preset: matchedPreset })
      }
    }

    // 4. Dispatch the real event via journeyDispatcher
    const dispatchRes = await dispatchStudentJourneyEvent({
      event: triggerKey as StudentJourneyEvent,
      studentId: student.id,
      metadata: {
        isTestDispatch: true,
        dispatchedByAdmin: session.email,
        overrideEmail: params.customRecipientEmail,
        customRecipientEmail: params.customRecipientEmail,
        tempPassword: generateSecureTemporaryPassword(),
        password: generateSecureTemporaryPassword(),
      },
    })

    const targetEmail = params.customRecipientEmail || student.email
    const subjectLine = trigger.subject.replace(/\{\{first_name\}\}/g, student.name.split(' ')[0] || 'Candidate')

    return {
      success: dispatchRes.success,
      triggerKey,
      recipientEmail: targetEmail,
      subject: subjectLine,
      deliveryMessage: dispatchRes.success
        ? `Delivered to ${targetEmail} via outbound mailer!`
        : dispatchRes.error || 'Failed to dispatch email.',
      timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      error: dispatchRes.error,
    }
  } catch (err: unknown) {
    return {
      success: false,
      triggerKey: params.triggerKey,
      recipientEmail: params.customRecipientEmail || '',
      subject: '',
      deliveryMessage: '',
      timestamp: new Date().toLocaleTimeString(),
      error: err instanceof Error ? err.message : 'Unknown execution error',
    }
  }
}
