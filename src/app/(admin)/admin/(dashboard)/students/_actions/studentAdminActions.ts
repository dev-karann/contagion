'use server'

import { db } from '@/db'
import {
  students,
  cohorts,
  studentAssessments,
  studentActivities,
  assessmentMobileSessions,
  readinessBookings,
} from '@/db/schema'
import { eq, inArray, and } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import bcrypt from 'bcryptjs'
import { dispatchStudentJourneyEvent } from '@/lib/events/journeyDispatcher'
import { fetchInternalCampusSettings } from '@/lib/settings/campusSettingsService'
import { sendOutboundEmail } from '@/lib/email/emailDispatcher'
import { computeInitialStudentFee, computeNetPayableFee } from '@/lib/cohortFinance'
import { generateSecureTemporaryPassword } from '@/lib/passwordUtils'
import { requireAdminSession } from '@/lib/adminAuth'

export type GatesProgress = {
  gate1_aptitude?: boolean
  gate2_creative?: boolean
  gate3_speaking?: boolean
  gate4_literacy?: boolean
  gate5_readiness?: boolean
  gate6_interview?: boolean
  gate7_technical?: boolean
  gate8_board?: boolean
}

export type ChecklistProgress = {
  hardware?: boolean
  tools?: boolean
  attendance?: boolean
  integrity?: boolean
}

export interface StudentFullUpdateData {
  name?: string
  email?: string
  avatar?: string | null
  phone?: string | null
  linkedin?: string | null
  background?: string | null
  cohort?: string
  cohortSlug?: string
  assignedPod?: string
  status?: string
  isVerified?: boolean
  isSuspended?: boolean
  decisionDate?: Date | string | null
  rejectionReason?: string | null
  facultyNotes?: string | null
  feedbackToCandidate?: string | null

  // Selection Stages 1-5
  stage1Completed?: boolean
  speakingTaskStatus?: string
  speakingTaskUrl?: string | null
  speakingTaskScore?: number | null
  speakingTaskNotes?: string | null
  thinkingTaskStatus?: string
  thinkingTaskUrl?: string | null
  thinkingTaskScore?: number | null
  thinkingTaskNotes?: string | null
  directionPreference?: string | null
  conversationStatus?: string
  conversationDate?: Date | string | null
  interviewer?: string | null
  conversationNotes?: string | null

  // Gates 1-8
  gatesProgress?: GatesProgress

  // Pre-flight checklist
  checklistHardware?: boolean
  checklistTools?: boolean
  checklistAttendance?: boolean
  checklistIntegrity?: boolean
  checklistDiscoveryBooked?: boolean
  checklistSubmittedAt?: Date | string | null

  // Credits & Fees
  creditsEarned?: number
  scholarshipBand?: string
  scholarshipAmount?: number
  additionalDiscount?: number
  additionalDiscountReason?: string | null
  hasUiuxAddon?: boolean
  uiuxAddonFee?: number
  netPayableFee?: number
  finalFee?: number
  paymentOption?: string
  paymentGatewayId?: string | null
  applyCreditsToEmi?: boolean
  applyScholarshipToEmi?: boolean
  depositPaid?: boolean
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
  seatConfirmed?: boolean
  seatConfirmedAt?: Date | string | null
  creditEvents?: {
    accountCreated?: boolean
    applicationSubmitted?: boolean
    readinessBooked?: boolean
    socialShareCompleted?: boolean
    socialShares?: {
      whatsapp?: boolean
      linkedin?: boolean
      twitter?: boolean
      facebook?: boolean
      instagram?: boolean
    }
    selfCheckCompleted?: boolean
    speakingTaskCompleted?: boolean
  }

  // Access & Gating
  canAccessSyllabus?: boolean
  canSubmitTasks?: boolean
  canViewPodRoster?: boolean
  customNotice?: string | null
}

/**
 * Update Full Student Record (Invoked by top "Save" button)
 */
export async function updateStudentFullAction(
  studentId: number,
  data: StudentFullUpdateData
) {
  try {
    await requireAdminSession()
    const [existing] = await db.select().from(students).where(eq(students.id, studentId))
    if (!existing) {
      return { success: false, error: 'Student record not found.' }
    }

    const setPayload: Record<string, unknown> = {
      updatedAt: new Date(),
    }

    // Profile
    if (data.name !== undefined) setPayload.name = data.name.trim()
    if (data.email !== undefined) setPayload.email = data.email.trim().toLowerCase()
    if (data.avatar !== undefined) setPayload.avatar = data.avatar
    if (data.phone !== undefined) setPayload.phone = data.phone
    if (data.linkedin !== undefined) setPayload.linkedin = data.linkedin
    if (data.background !== undefined) setPayload.background = data.background
    if (data.cohort !== undefined) {
      setPayload.cohort = data.cohort
      setPayload.cohortSlug = data.cohort
    }
    if (data.cohortSlug !== undefined) {
      setPayload.cohortSlug = data.cohortSlug
      setPayload.cohort = data.cohortSlug
    }
    if (data.assignedPod !== undefined) setPayload.assignedPod = data.assignedPod

    // Admissions & Decisions
    if (data.isVerified !== undefined) setPayload.isVerified = data.isVerified
    if (data.status !== undefined) setPayload.status = data.status
    if (data.decisionDate !== undefined) {
      setPayload.decisionDate = data.decisionDate ? new Date(data.decisionDate) : null
    }
    if (data.rejectionReason !== undefined) setPayload.rejectionReason = data.rejectionReason
    if (data.facultyNotes !== undefined) setPayload.facultyNotes = data.facultyNotes
    if (data.feedbackToCandidate !== undefined) setPayload.feedbackToCandidate = data.feedbackToCandidate

    // Selection Stages (1-5)
    if (data.stage1Completed !== undefined) setPayload.stage1Completed = data.stage1Completed
    if (data.speakingTaskStatus !== undefined) setPayload.speakingTaskStatus = data.speakingTaskStatus
    if (data.speakingTaskUrl !== undefined) setPayload.speakingTaskUrl = data.speakingTaskUrl
    if (data.speakingTaskScore !== undefined) setPayload.speakingTaskScore = data.speakingTaskScore
    if (data.speakingTaskNotes !== undefined) setPayload.speakingTaskNotes = data.speakingTaskNotes
    if (data.thinkingTaskStatus !== undefined) setPayload.thinkingTaskStatus = data.thinkingTaskStatus
    if (data.thinkingTaskUrl !== undefined) setPayload.thinkingTaskUrl = data.thinkingTaskUrl
    if (data.thinkingTaskScore !== undefined) setPayload.thinkingTaskScore = data.thinkingTaskScore
    if (data.thinkingTaskNotes !== undefined) setPayload.thinkingTaskNotes = data.thinkingTaskNotes
    if (data.directionPreference !== undefined) setPayload.directionPreference = data.directionPreference
    if (data.conversationStatus !== undefined) setPayload.conversationStatus = data.conversationStatus
    if (data.conversationDate !== undefined) {
      setPayload.conversationDate = data.conversationDate ? new Date(data.conversationDate) : null
    }
    if (data.interviewer !== undefined) setPayload.interviewer = data.interviewer
    if (data.conversationNotes !== undefined) setPayload.conversationNotes = data.conversationNotes

    // Gates
    if (data.gatesProgress !== undefined) setPayload.gatesProgress = data.gatesProgress

    // Pre-flight checklist
    if (data.checklistHardware !== undefined) setPayload.checklistHardware = data.checklistHardware
    if (data.checklistTools !== undefined) setPayload.checklistTools = data.checklistTools
    if (data.checklistAttendance !== undefined) setPayload.checklistAttendance = data.checklistAttendance
    if (data.checklistIntegrity !== undefined) setPayload.checklistIntegrity = data.checklistIntegrity
    if (data.checklistDiscoveryBooked !== undefined) setPayload.checklistDiscoveryBooked = data.checklistDiscoveryBooked
    if (data.checklistSubmittedAt !== undefined) {
      setPayload.checklistSubmittedAt = data.checklistSubmittedAt ? new Date(data.checklistSubmittedAt) : null
    }
    setPayload.checklist = {
      hardware: data.checklistHardware ?? existing.checklistHardware,
      tools: data.checklistTools ?? existing.checklistTools,
      attendance: data.checklistAttendance ?? existing.checklistAttendance,
      integrity: data.checklistIntegrity ?? existing.checklistIntegrity,
    }

    // Credits & Fees
    if (data.creditsEarned !== undefined) setPayload.creditsEarned = data.creditsEarned
    if (data.scholarshipBand !== undefined) setPayload.scholarshipBand = data.scholarshipBand
    if (data.scholarshipAmount !== undefined) setPayload.scholarshipAmount = data.scholarshipAmount
    if (data.additionalDiscount !== undefined) setPayload.additionalDiscount = data.additionalDiscount
    if (data.additionalDiscountReason !== undefined) setPayload.additionalDiscountReason = data.additionalDiscountReason
    if (data.hasUiuxAddon !== undefined) setPayload.hasUiuxAddon = data.hasUiuxAddon
    if (data.uiuxAddonFee !== undefined) setPayload.uiuxAddonFee = data.uiuxAddonFee
    if (data.netPayableFee !== undefined) {
      setPayload.netPayableFee = data.netPayableFee
      setPayload.finalFee = data.netPayableFee
    }
    if (data.finalFee !== undefined) {
      setPayload.finalFee = data.finalFee
      setPayload.netPayableFee = data.finalFee
    }
    if (data.paymentOption !== undefined) setPayload.paymentOption = data.paymentOption
    if (data.paymentGatewayId !== undefined) setPayload.paymentGatewayId = data.paymentGatewayId || null
    if (data.applyCreditsToEmi !== undefined) setPayload.applyCreditsToEmi = data.applyCreditsToEmi
    if (data.applyScholarshipToEmi !== undefined) setPayload.applyScholarshipToEmi = data.applyScholarshipToEmi
    if (data.depositPaid !== undefined) {
      setPayload.depositPaid = data.depositPaid
      if (data.depositPaid && !existing.depositPaid && !data.depositPaidAt) {
        setPayload.depositPaidAt = new Date()
      }
    }
    if (data.depositPaidAt !== undefined) {
      setPayload.depositPaidAt = data.depositPaidAt ? new Date(data.depositPaidAt) : null
    }
    if (data.depositTransactionRef !== undefined) setPayload.depositTransactionRef = data.depositTransactionRef
    if (data.depositNotes !== undefined) setPayload.depositNotes = data.depositNotes
    if (data.remainingPaid !== undefined) {
      setPayload.remainingPaid = data.remainingPaid
      if (data.remainingPaid && !existing.remainingPaid && !data.remainingPaidAt) {
        setPayload.remainingPaidAt = new Date()
      }
    }
    if (data.remainingPaidAt !== undefined) {
      setPayload.remainingPaidAt = data.remainingPaidAt ? new Date(data.remainingPaidAt) : null
    }
    if (data.remainingTransactionRef !== undefined) setPayload.remainingTransactionRef = data.remainingTransactionRef
    if (data.remainingNotes !== undefined) setPayload.remainingNotes = data.remainingNotes
    if (data.installments !== undefined) setPayload.installments = data.installments
    if (data.paymentNotes !== undefined) setPayload.paymentNotes = data.paymentNotes
    if (data.seatConfirmed !== undefined) {
      setPayload.seatConfirmed = data.seatConfirmed
      if (data.seatConfirmed && !existing.seatConfirmed) {
        setPayload.seatConfirmedAt = new Date()
        setPayload.status = 'enrolled'
      }
    }
    if (data.seatConfirmedAt !== undefined) {
      setPayload.seatConfirmedAt = data.seatConfirmedAt ? new Date(data.seatConfirmedAt) : null
    }
    if (data.creditEvents !== undefined) setPayload.creditEvents = data.creditEvents

    // Access & Gating
    if (data.canAccessSyllabus !== undefined) setPayload.canAccessSyllabus = data.canAccessSyllabus
    if (data.canSubmitTasks !== undefined) setPayload.canSubmitTasks = data.canSubmitTasks
    if (data.canViewPodRoster !== undefined) setPayload.canViewPodRoster = data.canViewPodRoster
    if (data.customNotice !== undefined) setPayload.customNotice = data.customNotice
    if (data.isSuspended !== undefined) setPayload.isSuspended = data.isSuspended

    const [updated] = await db
      .update(students)
      .set(setPayload)
      .where(eq(students.id, studentId))
      .returning()

    revalidatePath('/admin/students')
    revalidatePath(`/admin/students/${studentId}`)
    return { success: true, message: 'All student details saved successfully.', student: updated }
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Failed to save student details'
    return { success: false, error: errorMsg }
  }
}

/**
 * Change Student Password
 */
export async function changeStudentPasswordAction(
  studentId: number,
  newPassword: string,
  sendEmailNotification: boolean = false
) {
  if (!newPassword || newPassword.length < 6) {
    return { success: false, error: 'Password must be at least 6 characters long.' }
  }

  try {
    await requireAdminSession()
    const [existing] = await db.select().from(students).where(eq(students.id, studentId))
    if (!existing) {
      return { success: false, error: 'Student not found.' }
    }

    const passwordHash = await bcrypt.hash(newPassword, 10)
    await db
      .update(students)
      .set({
        passwordHash,
        updatedAt: new Date(),
      })
      .where(eq(students.id, studentId))

    if (sendEmailNotification && existing.email) {
      const baseUrl = process.env.NEXT_PUBLIC_APP_URL || process.env.APP_URL || 'https://www.studioincubator.com'
      const cleanBaseUrl = baseUrl.replace(/\/$/, '')

      await sendOutboundEmail({
        to: existing.email,
        subject: 'Your Studio Incubator login password has been updated',
        html: `
          <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; color: #132855;">
            <div style="background: #132855; padding: 18px 24px; border-radius: 12px 12px 0 0; border-bottom: 3px solid #fffc6a;">
              <span style="font-size: 16px; font-weight: 800; color: #ffffff;">Studio Incubator</span>
            </div>
            <div style="padding: 24px; border: 1px solid #e2e8f0; border-top: none; border-radius: 0 0 12px 12px;">
              <h2 style="margin: 0 0 12px; font-size: 18px; color: #132855;">Password Updated</h2>
              <p style="margin: 0 0 16px; font-size: 14px; color: #475569;">Hi ${existing.name.split(' ')[0] || 'Candidate'}, your candidate portal password was updated by the admissions desk.</p>
              <div style="background: #f8fafc; border: 1.5px solid #e2e8f0; border-radius: 10px; padding: 16px; margin: 16px 0;">
                <p style="margin: 0 0 6px; font-size: 13.5px;"><strong>Login URL:</strong> <a href="${cleanBaseUrl}/log-in" style="color: #2563eb;">${cleanBaseUrl}/log-in</a></p>
                <p style="margin: 0 0 6px; font-size: 13.5px;"><strong>Registered Email:</strong> ${existing.email}</p>
                <p style="margin: 0; font-size: 13.5px;"><strong>New Password:</strong> <code style="background: #fff; padding: 3px 8px; border: 1px solid #cbd5e1; border-radius: 4px; font-family: monospace; font-size: 14px; font-weight: bold; color: #132855;">${newPassword}</code></p>
              </div>
              <p style="margin: 20px 0 0;"><a href="${cleanBaseUrl}/log-in" style="display: inline-block; background: #132855; color: #fffc6a; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: bold; font-size: 13px;">Log in now →</a></p>
            </div>
          </div>
        `,
        text: `Your password has been updated. Login: ${cleanBaseUrl}/log-in, Email: ${existing.email}, Password: ${newPassword}`,
        metadata: { studentId, type: 'password_update' },
      }).catch((err) => console.error('Failed to send password update email:', err))
    }

    try {
      revalidatePath(`/admin/students/${studentId}`)
    } catch {
      // ignore outside Next request
    }

    return {
      success: true,
      message: sendEmailNotification
        ? 'Password updated and notification email sent to candidate.'
        : 'Password updated successfully.',
    }
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Failed to update password'
    return { success: false, error: errorMsg }
  }
}

/**
 * Toggle Student Account Suspension / Force Unlock
 */
export async function toggleStudentSuspensionAction(studentId: number) {
  try {
    await requireAdminSession()
    const [existing] = await db.select().from(students).where(eq(students.id, studentId))
    if (!existing) {
      return { success: false, error: 'Student not found.' }
    }

    const nextSuspended = !existing.isSuspended
    await db
      .update(students)
      .set({
        isSuspended: nextSuspended,
        updatedAt: new Date(),
      })
      .where(eq(students.id, studentId))

    try {
      revalidatePath('/admin/students')
      revalidatePath(`/admin/students/${studentId}`)
    } catch {
      // ignore outside Next request
    }

    return {
      success: true,
      isSuspended: nextSuspended,
      message: nextSuspended
        ? 'Account suspended (Student portal access locked).'
        : 'Account unlocked (Student portal access restored).',
    }
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Failed to toggle account suspension'
    return { success: false, error: errorMsg }
  }
}

/**
 * Approve Verification & Send Login
 */
export async function approveStudentVerificationAction(
  studentId: number,
  options?: {
    password?: string
    sendCredentialsEmail?: boolean
  }
) {
  try {
    await requireAdminSession()
    const [existing] = await db.select().from(students).where(eq(students.id, studentId))
    if (!existing) {
      return { success: false, error: 'Student not found.' }
    }

    const nextStatus = existing.status === 'pending_verification' ? 'verified' : existing.status
    const updateData: Record<string, unknown> = {
      isVerified: true,
      status: nextStatus,
      updatedAt: new Date(),
    }

    const rawAssigned = options?.password?.trim()
    const assignedPassword =
      rawAssigned && rawAssigned.length >= 6 ? rawAssigned : generateSecureTemporaryPassword()
    updateData.passwordHash = await bcrypt.hash(assignedPassword, 10)

    await db
      .update(students)
      .set(updateData)
      .where(eq(students.id, studentId))

    // Trigger app_unlocked event with credentials metadata
    if (options?.sendCredentialsEmail !== false) {
      const baseUrl = process.env.NEXT_PUBLIC_APP_URL || process.env.APP_URL || 'https://www.studioincubator.com'
      const cleanBaseUrl = baseUrl.replace(/\/$/, '')

      dispatchStudentJourneyEvent({
        event: 'app_unlocked',
        studentId,
        metadata: {
          approvedAt: new Date().toISOString(),
          password: assignedPassword,
          tempPassword: assignedPassword,
          loginUrl: `${cleanBaseUrl}/log-in`,
        },
      }).catch((e) => console.error('[StudentAdmin] app_unlocked error:', e))
    }

    try {
      revalidatePath('/admin/students')
      revalidatePath(`/admin/students/${studentId}`)
    } catch {
      // ignore outside Next request
    }

    return {
      success: true,
      message: options?.sendCredentialsEmail !== false
        ? 'Applicant verified and login credentials sent via email.'
        : 'Applicant verified and portal access granted.',
    }
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Failed to approve verification'
    return { success: false, error: errorMsg }
  }
}

/**
 * Select Candidate (Issue Offer)
 */
export async function selectCandidateAction(studentId: number, paymentGatewayId?: string) {
  try {
    await requireAdminSession()
    const [existing] = await db.select().from(students).where(eq(students.id, studentId))
    if (!existing) {
      return { success: false, error: 'Student not found.' }
    }

    await db
      .update(students)
      .set({
        status: 'selected',
        decisionDate: existing.decisionDate || new Date(),
        ...(paymentGatewayId !== undefined && { paymentGatewayId: paymentGatewayId || null }),
        updatedAt: new Date(),
      })
      .where(eq(students.id, studentId))

    // Trigger user_selection event (n8n / email / WhatsApp / audit log)
    dispatchStudentJourneyEvent({
      event: 'user_selection',
      studentId,
      metadata: {
        selectedAt: new Date().toISOString(),
        scholarshipBand: existing.scholarshipBand,
        finalFee: existing.finalFee,
        paymentGatewayId: paymentGatewayId || existing.paymentGatewayId || null,
      },
    }).catch((e) => console.error('[StudentAdmin] user_selection error:', e))

    revalidatePath('/admin/students')
    revalidatePath(`/admin/students/${studentId}`)
    return { success: true, message: 'Candidate status updated to Selected (Offer Issued).' }
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Failed to select candidate'
    return { success: false, error: errorMsg }
  }
}

/**
 * Confirm Seat (₹10,000 Deposit)
 */
export async function confirmStudentSeatAction(studentId: number) {
  try {
    await requireAdminSession()
    const [existing] = await db.select().from(students).where(eq(students.id, studentId))
    if (!existing) {
      return { success: false, error: 'Student not found.' }
    }

    await db
      .update(students)
      .set({
        seatConfirmed: true,
        depositPaid: true,
        status: 'enrolled',
        seatConfirmedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(students.id, studentId))

    revalidatePath('/admin/students')
    revalidatePath(`/admin/students/${studentId}`)
    return { success: true, message: 'Seat confirmed! Deposit recorded & status set to Enrolled.' }
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Failed to confirm seat'
    return { success: false, error: errorMsg }
  }
}

/**
 * Revoke Candidate Verification (Undo Verification)
 */
export async function revokeStudentVerificationAction(studentId: number) {
  try {
    await requireAdminSession()
    await db
      .update(students)
      .set({
        isVerified: false,
        status: 'pending_verification',
        updatedAt: new Date(),
      })
      .where(eq(students.id, studentId))

    revalidatePath('/admin/students')
    revalidatePath(`/admin/students/${studentId}`)
    return { success: true, message: 'Verification revoked. Candidate status reverted to Pending Verification.' }
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : 'Failed to revoke verification' }
  }
}

/**
 * Revoke Candidate Offer (Undo Seat Offer)
 */
export async function revokeCandidateOfferAction(studentId: number) {
  try {
    await requireAdminSession()
    await db
      .update(students)
      .set({
        status: 'under_review',
        decisionDate: null,
        updatedAt: new Date(),
      })
      .where(eq(students.id, studentId))

    revalidatePath('/admin/students')
    revalidatePath(`/admin/students/${studentId}`)
    return { success: true, message: 'Seat offer revoked. Candidate status reverted to Under Review.' }
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : 'Failed to revoke offer' }
  }
}

/**
 * Revert Candidate Enrolment (Undo Enrolled)
 */
export async function revertStudentEnrolmentAction(studentId: number) {
  try {
    await requireAdminSession()
    await db
      .update(students)
      .set({
        status: 'selected',
        seatConfirmed: false,
        depositPaid: false,
        updatedAt: new Date(),
      })
      .where(eq(students.id, studentId))

    revalidatePath('/admin/students')
    revalidatePath(`/admin/students/${studentId}`)
    return { success: true, message: 'Enrolment reverted. Status returned to Selected (Deposit Pending).' }
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : 'Failed to revert enrolment' }
  }
}

/**
 * Update Student Status directly
 */
export async function updateStudentStatusAction(
  studentId: number,
  status:
    | 'pending_verification'
    | 'under_review'
    | 'interview_scheduled'
    | 'selected'
    | 'on_hold'
    | 'not_selected'
    | 'enrolled'
    | 'graduated'
) {
  try {
    await requireAdminSession()
    await db
      .update(students)
      .set({
        status,
        updatedAt: new Date(),
      })
      .where(eq(students.id, studentId))

    // Trigger journey event based on new status
    if (status === 'selected') {
      dispatchStudentJourneyEvent({ event: 'user_selection', studentId }).catch(console.error)
    } else if (status === 'not_selected') {
      dispatchStudentJourneyEvent({ event: 'user_not_selection', studentId }).catch(console.error)
    } else if (status === 'on_hold') {
      dispatchStudentJourneyEvent({ event: 'on_hold', studentId }).catch(console.error)
    }

    revalidatePath('/admin/students')
    revalidatePath(`/admin/students/${studentId}`)
    return { success: true, message: `Status updated to ${status}.` }
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Failed to update status'
    return { success: false, error: errorMsg }
  }
}

/**
 * Unlock Next Attempt (resets assessment locks and allows re-attempt)
 */
export async function unlockNextAttemptAction(studentId: number, reason?: string) {
  try {
    await requireAdminSession()
    const [existing] = await db.select().from(students).where(eq(students.id, studentId))
    if (!existing) {
      return { success: false, error: 'Student not found.' }
    }

    await db
      .update(students)
      .set({
        assessmentSubmitted: false,
        status: 'under_review',
        updatedAt: new Date(),
      })
      .where(eq(students.id, studentId))

    // Trigger unlock_next_attempt event
    dispatchStudentJourneyEvent({
      event: 'unlock_next_attempt',
      studentId,
      metadata: { reason: reason || 'Unlocked by admin' },
    }).catch(console.error)

    revalidatePath('/admin/students')
    revalidatePath(`/admin/students/${studentId}`)
    return { success: true, message: 'Next assessment attempt unlocked for student.' }
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Failed to unlock attempt'
    return { success: false, error: errorMsg }
  }
}

/**
 * Update Selection Gates 1–8 Progress
 */
export async function updateStudentGatesAction(
  studentId: number,
  gatesProgress: GatesProgress
) {
  try {
    await requireAdminSession()
    const [existing] = await db.select().from(students).where(eq(students.id, studentId))
    if (!existing) {
      return { success: false, error: 'Student not found.' }
    }

    let gateBonus = 0
    if (gatesProgress.gate1_aptitude) gateBonus += 2000
    if (gatesProgress.gate3_speaking) gateBonus += 2000
    if (gatesProgress.gate5_readiness) gateBonus += 2000

    const settings = await fetchInternalCampusSettings().catch(() => null)
    let cohortRecord = null
    if (existing.cohortSlug) {
      const [foundCohort] = await db.select().from(cohorts).where(eq(cohorts.slug, existing.cohortSlug)).limit(1)
      cohortRecord = foundCohort
    }
    const maxMilestoneCredits = cohortRecord?.maxCredits ?? settings?.maxMilestoneCredits ?? 10000
    // Business rule: All deductions happen through launch offer not standard fee
    const baseFee = cohortRecord?.launchOfferFee ?? settings?.launchOfferFee ?? 130000

    const newCredits = Math.min(maxMilestoneCredits, Math.max(gateBonus, existing.creditsEarned || 0))
    const scholarshipAmount = existing.scholarshipAmount || 0
    const additionalDiscount = existing.additionalDiscount || 0
    const hasUiuxAddon = existing.hasUiuxAddon ?? false
    const uiuxAddonFee = existing.uiuxAddonFee || cohortRecord?.uiuxAddonFee || settings?.uiuxAddonFee || 20000
    const netPayableFee = computeNetPayableFee({
      launchOfferFee: baseFee,
      credits: newCredits,
      scholarshipAmount,
      additionalDiscount,
      hasUiuxAddon,
      uiuxAddonFee,
    })

    await db
      .update(students)
      .set({
        gatesProgress,
        creditsEarned: newCredits,
        netPayableFee,
        finalFee: netPayableFee,
        updatedAt: new Date(),
      })
      .where(eq(students.id, studentId))

    revalidatePath('/admin/students')
    revalidatePath(`/admin/students/${studentId}`)
    return {
      success: true,
      message: 'Gate checklist updated and milestone credits synchronized.',
      creditsEarned: newCredits,
      netPayableFee,
    }
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Failed to update gates progress'
    return { success: false, error: errorMsg }
  }
}

/**
 * Update Fees & Scholarship details
 */
export async function updateStudentFeesAction(
  studentId: number,
  data: {
    creditsEarned: number
    scholarshipBand: string
    scholarshipAmount: number
    netPayableFee: number
    paymentOption: string
    depositPaid: boolean
    seatConfirmed: boolean
    hasUiuxAddon?: boolean
    uiuxAddonFee?: number
    applyCreditsToEmi?: boolean
  }
) {
  try {
    await requireAdminSession()
    const updateData: Record<string, unknown> = {
      creditsEarned: data.creditsEarned,
      scholarshipBand: data.scholarshipBand,
      scholarshipAmount: data.scholarshipAmount,
      netPayableFee: data.netPayableFee,
      finalFee: data.netPayableFee,
      paymentOption: data.paymentOption,
      depositPaid: data.depositPaid,
      seatConfirmed: data.seatConfirmed,
      ...(data.hasUiuxAddon !== undefined && { hasUiuxAddon: data.hasUiuxAddon }),
      ...(data.uiuxAddonFee !== undefined && { uiuxAddonFee: data.uiuxAddonFee }),
      ...(data.applyCreditsToEmi !== undefined && { applyCreditsToEmi: data.applyCreditsToEmi }),
      updatedAt: new Date(),
    }

    if (data.seatConfirmed) {
      updateData.seatConfirmedAt = new Date()
      updateData.status = 'enrolled'
    }

    await db
      .update(students)
      .set(updateData)
      .where(eq(students.id, studentId))

    revalidatePath('/admin/students')
    revalidatePath(`/admin/students/${studentId}`)
    return { success: true, message: 'Fee schedule, credits, and scholarship plan saved successfully.' }
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Failed to update fee details'
    return { success: false, error: errorMsg }
  }
}

/**
 * Update Pre-flight Checklist
 */
export async function updateStudentChecklistAction(
  studentId: number,
  checklist: ChecklistProgress
) {
  try {
    await requireAdminSession()
    await db
      .update(students)
      .set({
        checklist,
        checklistHardware: Boolean(checklist.hardware),
        checklistTools: Boolean(checklist.tools),
        checklistAttendance: Boolean(checklist.attendance),
        checklistIntegrity: Boolean(checklist.integrity),
        updatedAt: new Date(),
      })
      .where(eq(students.id, studentId))

    revalidatePath('/admin/students')
    revalidatePath(`/admin/students/${studentId}`)
    return { success: true, message: 'Pre-flight setup checklist updated.' }
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Failed to update pre-flight checklist'
    return { success: false, error: errorMsg }
  }
}

/**
 * Permanently Delete Candidate Record & Cascading Relations
 */
export async function deleteStudentAction(studentId: number, confirmationEmail?: string) {
  try {
    await requireAdminSession()
    const [existing] = await db
      .select({
        id: students.id,
        uuid: students.uuid,
        name: students.name,
        email: students.email,
      })
      .from(students)
      .where(eq(students.id, studentId))

    if (!existing) {
      return { success: false, error: 'Candidate record not found.' }
    }

    if (confirmationEmail !== undefined && confirmationEmail !== null) {
      if (confirmationEmail.trim().toLowerCase() !== existing.email.trim().toLowerCase()) {
        return {
          success: false,
          error: `Email confirmation mismatch. Expected "${existing.email}", but received "${confirmationEmail}".`,
        }
      }
    }

    // Soft delete: record deletedAt timestamp, mark suspended, and safely preserve all child assessment relations
    await db
      .update(students)
      .set({
        deletedAt: new Date(),
        isSuspended: true,
        updatedAt: new Date(),
      })
      .where(eq(students.id, studentId))

    // Log archive activity for audit trails
    await db.insert(studentActivities).values({
      studentId,
      eventType: 'candidate_soft_deleted',
      title: 'Candidate Dossier Soft-Deleted',
      message: `Candidate dossier for ${existing.name} (${existing.email}) was safely soft-deleted. Historical assessments, videos, and rubrics are preserved in system archives.`,
      eventData: { deletedAt: new Date().toISOString() },
    }).catch(() => {})

    try {
      revalidatePath('/admin/students')
      revalidatePath('/admin')
      if (existing.uuid) {
        revalidatePath(`/admin/students/${existing.uuid}`)
      }
      revalidatePath(`/admin/students/${studentId}`)
    } catch {
      // ignore outside Next request
    }

    return {
      success: true,
      message: `Candidate ${existing.name} (${existing.email}) has been safely soft-deleted and archived.`,
    }
  } catch (err: unknown) {
    console.error('Failed to soft delete student:', err)
    const errorMsg = err instanceof Error ? err.message : 'Failed to delete candidate'
    return { success: false, error: errorMsg }
  }
}

/**
 * Soft Delete Multiple Candidates (Batch Archival)
 */
export async function deleteStudentsBatchAction(studentIds: number[]) {
  try {
    await requireAdminSession()
    if (!studentIds || studentIds.length === 0) {
      return { success: false, error: 'No candidates selected for deletion.' }
    }

    await db
      .update(students)
      .set({
        deletedAt: new Date(),
        isSuspended: true,
        updatedAt: new Date(),
      })
      .where(inArray(students.id, studentIds))

    try {
      revalidatePath('/admin/students')
      revalidatePath('/admin')
    } catch {
      // ignore outside Next request
    }

    return {
      success: true,
      message: `Successfully soft-deleted and archived ${studentIds.length} candidate(s).`,
      count: studentIds.length,
    }
  } catch (err: unknown) {
    console.error('Failed to batch soft delete students:', err)
    const errorMsg = err instanceof Error ? err.message : 'Failed to delete selected candidates'
    return { success: false, error: errorMsg }
  }
}

/**
 * Permanently Erase Candidate Record & All Cascading Data (Hard Delete)
 */
export async function permanentlyDeleteStudentAction(studentId: number, confirmationText?: string) {
  try {
    await requireAdminSession()
    const [existing] = await db
      .select({
        id: students.id,
        uuid: students.uuid,
        name: students.name,
        email: students.email,
      })
      .from(students)
      .where(eq(students.id, studentId))

    if (!existing) {
      return { success: false, error: 'Candidate record not found.' }
    }

    if (confirmationText !== undefined && confirmationText !== null) {
      const clean = confirmationText.trim().toLowerCase()
      if (clean !== 'delete' && clean !== existing.email.trim().toLowerCase()) {
        return {
          success: false,
          error: `Confirmation mismatch. Type 'DELETE' or candidate email to confirm.`,
        }
      }
    }

    // 1. Delete associated mobile assessment sessions
    await db.delete(assessmentMobileSessions).where(eq(assessmentMobileSessions.studentId, studentId))

    // 2. Delete associated student assessments
    await db.delete(studentAssessments).where(eq(studentAssessments.studentId, studentId))

    // 3. Delete associated student activity logs
    await db.delete(studentActivities).where(eq(studentActivities.studentId, studentId))

    // 4. Delete associated Saturday readiness session bookings (by email)
    if (existing.email) {
      await db.delete(readinessBookings).where(eq(readinessBookings.email, existing.email)).catch(() => {})
    }

    // 5. Delete the student record itself
    await db.delete(students).where(eq(students.id, studentId))

    try {
      revalidatePath('/admin/students')
      revalidatePath('/admin')
      if (existing.uuid) {
        revalidatePath(`/admin/students/${existing.uuid}`)
      }
    } catch {
      // ignore
    }

    return {
      success: true,
      message: `Candidate ${existing.name} (${existing.email}) was permanently deleted from the database.`,
    }
  } catch (err: unknown) {
    console.error('Failed to permanently delete student:', err)
    const errorMsg = err instanceof Error ? err.message : 'Failed to permanently delete candidate'
    return { success: false, error: errorMsg }
  }
}

/**
 * Permanently Delete Multiple Candidates from Archive (Batch Hard Delete)
 */
export async function permanentlyDeleteStudentsBatchAction(studentIds: number[]) {
  try {
    await requireAdminSession()
    if (!studentIds || studentIds.length === 0) {
      return { success: false, error: 'No candidates selected for permanent deletion.' }
    }

    // 1. Delete associated mobile assessment sessions
    await db.delete(assessmentMobileSessions).where(inArray(assessmentMobileSessions.studentId, studentIds))

    // 2. Delete associated student assessments
    await db.delete(studentAssessments).where(inArray(studentAssessments.studentId, studentIds))

    // 3. Delete associated student activity logs
    await db.delete(studentActivities).where(inArray(studentActivities.studentId, studentIds))

    // 4. Delete associated Saturday readiness session bookings (by candidate emails)
    const candidatesToDelete = await db
      .select({ email: students.email })
      .from(students)
      .where(inArray(students.id, studentIds))
      .catch(() => [])
    const candidateEmails = candidatesToDelete.map((c) => c.email).filter(Boolean)
    if (candidateEmails.length > 0) {
      await db.delete(readinessBookings).where(inArray(readinessBookings.email, candidateEmails)).catch(() => {})
    }

    // 5. Delete the students
    await db.delete(students).where(inArray(students.id, studentIds))

    try {
      revalidatePath('/admin/students')
      revalidatePath('/admin')
    } catch {
      // ignore
    }

    return {
      success: true,
      message: `Successfully permanently deleted ${studentIds.length} candidate(s) from the database.`,
      count: studentIds.length,
    }
  } catch (err: unknown) {
    console.error('Failed to batch permanently delete students:', err)
    const errorMsg = err instanceof Error ? err.message : 'Failed to permanently delete selected candidates'
    return { success: false, error: errorMsg }
  }
}

/**
 * Restore Soft-Deleted Candidate Record Back to Active Pipeline
 */
export async function restoreStudentAction(studentId: number) {
  try {
    await requireAdminSession()
    const [existing] = await db
      .select({
        id: students.id,
        uuid: students.uuid,
        name: students.name,
        email: students.email,
      })
      .from(students)
      .where(eq(students.id, studentId))

    if (!existing) {
      return { success: false, error: 'Candidate record not found.' }
    }

    await db
      .update(students)
      .set({
        deletedAt: null,
        isSuspended: false,
        updatedAt: new Date(),
      })
      .where(eq(students.id, studentId))

    // Log restore activity for audit trails
    await db.insert(studentActivities).values({
      studentId,
      eventType: 'candidate_restored',
      title: 'Candidate Restored',
      message: `Candidate ${existing.name} (${existing.email}) was restored from archives to the active admissions pipeline.`,
      eventData: { restoredAt: new Date().toISOString() },
    }).catch(() => {})

    try {
      revalidatePath('/admin/students')
      revalidatePath('/admin')
      if (existing.uuid) {
        revalidatePath(`/admin/students/${existing.uuid}`)
      }
      revalidatePath(`/admin/students/${studentId}`)
    } catch {
      // ignore outside Next request
    }

    return {
      success: true,
      message: `Candidate ${existing.name} has been restored to the active admissions pipeline.`,
    }
  } catch (err: unknown) {
    console.error('Failed to restore student:', err)
    const errorMsg = err instanceof Error ? err.message : 'Failed to restore candidate'
    return { success: false, error: errorMsg }
  }
}

const ALL_FOUNDATIONAL_CARDS = ['programme', 'studio', 'selection', 'fees', 'credits']

export type JourneyResetStage =
  | 'stage_1_fresh'         // Stage 1: Fresh 0% / Unverified
  | 'stage_2_cards_0'       // Stage 2: Verified, 0/5 Cards Read
  | 'stage_2_cards_3'       // Stage 2: Verified, 3/5 Cards Read
  | 'stage_3_cards_5'       // Stage 3: Verified, 5/5 Cards Read (Ready for Assessment)
  | 'stage_4_submitted'     // Stage 4: Assessment Submitted (Faculty Evaluation)
  | 'stage_5_selected'      // Stage 5: Selected / Offer Extended

/**
 * Reset / Fast-Forward Candidate Journey Progress
 * Allows setting candidate state directly to any stage or card count for testing and support
 */
export async function resetCandidateJourneyProgressAction(
  studentId: number,
  targetStage: JourneyResetStage,
  customCardsCount?: number
) {
  try {
    await requireAdminSession()
    const [existing] = await db
      .select()
      .from(students)
      .where(eq(students.id, studentId))

    if (!existing) {
      return { success: false, error: 'Candidate record not found.' }
    }

    const hasAddon = Boolean(existing.hasUiuxAddon)
    const addonFee = existing.uiuxAddonFee || 20000
    const stage1to3Fee = computeNetPayableFee({
      credits: 2000,
      scholarshipAmount: existing.scholarshipAmount || 0,
      additionalDiscount: existing.additionalDiscount || 0,
      hasUiuxAddon: hasAddon,
      uiuxAddonFee: addonFee,
    })
    const stage4to5Fee = computeNetPayableFee({
      credits: 6000,
      scholarshipAmount: existing.scholarshipAmount || 0,
      additionalDiscount: existing.additionalDiscount || 0,
      hasUiuxAddon: hasAddon,
      uiuxAddonFee: addonFee,
    })

    let updatePayload: Record<string, any> = {
      updatedAt: new Date(),
    }

    if (targetStage === 'stage_1_fresh') {
      updatePayload = {
        ...updatePayload,
        isVerified: false,
        status: 'pending_verification',
        cardsExplored: [],
        creditsEarned: 2000,
        creditEvents: {
          accountCreated: true,
          applicationSubmitted: false,
          readinessBooked: false,
          socialShareCompleted: false,
          socialShares: { whatsapp: false, linkedin: false, facebook: false, instagram: false, twitter: false },
        },
        finalFee: stage1to3Fee,
        netPayableFee: stage1to3Fee,
        assessmentSubmitted: false,
        assessmentSubmittedAt: null,
        assessmentProgress: null,
        speakingTaskStatus: 'pending',
        speakingTaskUrl: null,
        speakingTaskNotes: null,
        speakingTaskScore: null,
        thinkingTaskStatus: 'pending',
        thinkingTaskUrl: null,
        thinkingTaskNotes: null,
        thinkingTaskScore: null,
        decisionDate: null,
        rejectionReason: null,
        seatConfirmed: false,
        seatConfirmedAt: null,
        activeJourneyStage: 1,
      }
      await db.delete(studentAssessments).where(eq(studentAssessments.studentId, studentId)).catch(() => {})
      await db.delete(assessmentMobileSessions).where(eq(assessmentMobileSessions.studentId, studentId)).catch(() => {})
    } else if (targetStage === 'stage_2_cards_0') {
      const cards = customCardsCount !== undefined ? ALL_FOUNDATIONAL_CARDS.slice(0, customCardsCount) : []
      updatePayload = {
        ...updatePayload,
        isVerified: true,
        status: 'verified',
        cardsExplored: cards,
        creditsEarned: 2000,
        creditEvents: {
          accountCreated: true,
          applicationSubmitted: false,
          readinessBooked: Boolean(existing.creditEvents?.readinessBooked),
          socialShareCompleted: Boolean(existing.creditEvents?.socialShareCompleted),
          socialShares: (existing.creditEvents?.socialShares as any) || { whatsapp: false, linkedin: false, facebook: false, instagram: false, twitter: false },
        },
        finalFee: stage1to3Fee,
        netPayableFee: stage1to3Fee,
        assessmentSubmitted: false,
        assessmentSubmittedAt: null,
        assessmentProgress: null,
        speakingTaskStatus: 'pending',
        speakingTaskUrl: null,
        speakingTaskNotes: null,
        speakingTaskScore: null,
        thinkingTaskStatus: 'pending',
        thinkingTaskUrl: null,
        thinkingTaskNotes: null,
        thinkingTaskScore: null,
        decisionDate: null,
        seatConfirmed: false,
        activeJourneyStage: 2,
      }
      await db.delete(studentAssessments).where(eq(studentAssessments.studentId, studentId)).catch(() => {})
      await db.delete(assessmentMobileSessions).where(eq(assessmentMobileSessions.studentId, studentId)).catch(() => {})
    } else if (targetStage === 'stage_2_cards_3') {
      updatePayload = {
        ...updatePayload,
        isVerified: true,
        status: 'verified',
        cardsExplored: ['programme', 'studio', 'selection'],
        creditsEarned: 2000,
        creditEvents: {
          accountCreated: true,
          applicationSubmitted: false,
          readinessBooked: Boolean(existing.creditEvents?.readinessBooked),
          socialShareCompleted: Boolean(existing.creditEvents?.socialShareCompleted),
          socialShares: (existing.creditEvents?.socialShares as any) || { whatsapp: false, linkedin: false, facebook: false, instagram: false, twitter: false },
        },
        finalFee: stage1to3Fee,
        netPayableFee: stage1to3Fee,
        assessmentSubmitted: false,
        assessmentSubmittedAt: null,
        assessmentProgress: null,
        speakingTaskStatus: 'pending',
        speakingTaskUrl: null,
        speakingTaskNotes: null,
        speakingTaskScore: null,
        thinkingTaskStatus: 'pending',
        thinkingTaskUrl: null,
        thinkingTaskNotes: null,
        thinkingTaskScore: null,
        decisionDate: null,
        seatConfirmed: false,
        activeJourneyStage: 2,
      }
      await db.delete(studentAssessments).where(eq(studentAssessments.studentId, studentId)).catch(() => {})
      await db.delete(assessmentMobileSessions).where(eq(assessmentMobileSessions.studentId, studentId)).catch(() => {})
    } else if (targetStage === 'stage_3_cards_5') {
      updatePayload = {
        ...updatePayload,
        isVerified: true,
        status: 'verified',
        cardsExplored: ALL_FOUNDATIONAL_CARDS,
        creditsEarned: 2000,
        creditEvents: {
          accountCreated: true,
          applicationSubmitted: false,
          readinessBooked: Boolean(existing.creditEvents?.readinessBooked),
          socialShareCompleted: Boolean(existing.creditEvents?.socialShareCompleted),
          socialShares: (existing.creditEvents?.socialShares as any) || { whatsapp: false, linkedin: false, facebook: false, instagram: false, twitter: false },
        },
        finalFee: stage1to3Fee,
        netPayableFee: stage1to3Fee,
        assessmentSubmitted: false,
        assessmentSubmittedAt: null,
        assessmentProgress: null,
        speakingTaskStatus: 'pending',
        speakingTaskUrl: null,
        speakingTaskNotes: null,
        speakingTaskScore: null,
        thinkingTaskStatus: 'pending',
        thinkingTaskUrl: null,
        thinkingTaskNotes: null,
        thinkingTaskScore: null,
        decisionDate: null,
        seatConfirmed: false,
        activeJourneyStage: 3,
      }
      await db.delete(studentAssessments).where(eq(studentAssessments.studentId, studentId)).catch(() => {})
      await db.delete(assessmentMobileSessions).where(eq(assessmentMobileSessions.studentId, studentId)).catch(() => {})
    } else if (targetStage === 'stage_4_submitted') {
      updatePayload = {
        ...updatePayload,
        isVerified: true,
        status: 'under_review',
        cardsExplored: ALL_FOUNDATIONAL_CARDS,
        creditsEarned: 6000,
        creditEvents: {
          accountCreated: true,
          applicationSubmitted: true,
          readinessBooked: Boolean(existing.creditEvents?.readinessBooked),
          socialShareCompleted: Boolean(existing.creditEvents?.socialShareCompleted),
          socialShares: (existing.creditEvents?.socialShares as any) || { whatsapp: false, linkedin: false, facebook: false, instagram: false, twitter: false },
        },
        finalFee: stage4to5Fee,
        netPayableFee: stage4to5Fee,
        assessmentSubmitted: true,
        assessmentSubmittedAt: new Date(),
        decisionDate: null,
        seatConfirmed: false,
        activeJourneyStage: 4,
      }
    } else if (targetStage === 'stage_5_selected') {
      updatePayload = {
        ...updatePayload,
        isVerified: true,
        status: 'selected',
        cardsExplored: ALL_FOUNDATIONAL_CARDS,
        creditsEarned: 6000,
        creditEvents: {
          accountCreated: true,
          applicationSubmitted: true,
          readinessBooked: Boolean(existing.creditEvents?.readinessBooked),
          socialShareCompleted: Boolean(existing.creditEvents?.socialShareCompleted),
          socialShares: (existing.creditEvents?.socialShares as any) || { whatsapp: false, linkedin: false, facebook: false, instagram: false, twitter: false },
        },
        finalFee: stage4to5Fee,
        netPayableFee: stage4to5Fee,
        assessmentSubmitted: true,
        decisionDate: new Date(),
        seatConfirmed: false,
        activeJourneyStage: 5,
      }
    }

    const [updated] = await db
      .update(students)
      .set(updatePayload)
      .where(eq(students.id, studentId))
      .returning()

    // Log activity
    await db.insert(studentActivities).values({
      studentId,
      eventType: 'journey_progress_reset',
      title: 'Journey Progress Reset by Admin',
      message: `Candidate journey progress was reset to ${targetStage.replace(/_/g, ' ')}.`,
      eventData: { targetStage, customCardsCount },
    }).catch(() => {})

    try {
      revalidatePath('/admin/students')
      revalidatePath('/admin/students/[id]', 'page')
      revalidatePath(`/admin/students/${studentId}`)
      if (existing.uuid) {
        revalidatePath(`/admin/students/${existing.uuid}`)
      }
      revalidatePath('/account')
      revalidatePath('/account/assessment')
    } catch {}

    return {
      success: true,
      message: `Candidate progress successfully set to ${targetStage.replace(/_/g, ' ')}.`,
      student: updated,
    }
  } catch (err: unknown) {
    console.error('Failed to reset candidate progress:', err)
    const errorMsg = err instanceof Error ? err.message : 'Failed to reset progress'
    return { success: false, error: errorMsg }
  }
}

/**
 * Remove a dispatched trigger / activity log row so an automated follow-up can be re-evaluated.
 */
export async function deleteStudentActivityAction(
  studentId: number,
  activityId: number
): Promise<{ success: boolean; message?: string; error?: string }> {
  try {
    await requireAdminSession()
    await db
      .delete(studentActivities)
      .where(and(eq(studentActivities.id, activityId), eq(studentActivities.studentId, studentId)))

    try {
      revalidatePath('/admin/students')
      revalidatePath('/admin/students/[id]', 'page')
      revalidatePath(`/admin/students/${studentId}`)
    } catch {}

    return { success: true, message: 'Trigger log entry cleared.' }
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Failed to delete activity log',
    }
  }
}
