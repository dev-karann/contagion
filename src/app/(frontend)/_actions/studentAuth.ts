'use server'

import { cookies } from 'next/headers'
import { revalidatePath } from 'next/cache'
import * as jose from 'jose'
import bcrypt from 'bcryptjs'
import { redirect } from 'next/navigation'
import { eq, and } from 'drizzle-orm'
import { db } from '@/db'
import { students, cohorts, studentActivities } from '@/db/schema'
import { ensureDatabaseSchema } from '@/db/autoMigrate'
import { dispatchStudentJourneyEvent } from '@/lib/events/journeyDispatcher'
import { computeInitialStudentFee, computeNetPayableFee, toTitleCase } from '@/lib/cohortFinance'
import { generateSecureTemporaryPassword, validateNewPassword } from '@/lib/passwordUtils'
import { getStudentJwtSecret } from '@/lib/security/jwtSecrets'

export interface StudentAuthResponse {
  success: boolean
  error?: string
  student?: Record<string, unknown>
}

const STUDENT_COOKIE_NAME = 'studio-student-session'
const LEGACY_STUDENT_COOKIE_NAME = 'payload-student-token'

/**
 * Log in a student using custom_students table
 */
export async function loginStudentAction(
  prevState: unknown,
  formData: FormData
): Promise<StudentAuthResponse> {
  const email = (formData.get('email') as string)?.trim().toLowerCase()
  const password = formData.get('password') as string

  if (!email || !password) {
    return { success: false, error: 'Email and password are required.' }
  }

  try {
    await ensureDatabaseSchema()
    const [student] = await db
      .select()
      .from(students)
      .where(eq(students.email, email))
      .limit(1)

    if (!student) {
      return { success: false, error: 'Invalid email or password.' }
    }

    // Verify password with bcrypt
    const isPasswordValid = await bcrypt.compare(password, student.passwordHash)
    if (!isPasswordValid) {
      return { success: false, error: 'Invalid email or password.' }
    }

    // Check if account is suspended
    if (student.isSuspended) {
      return {
        success: false,
        error: 'Your student account is temporarily suspended. Please contact studio support.',
      }
    }

    // Check if account is verified by admin
    if (!student.isVerified) {
      return {
        success: false,
        error:
          'Your access request is currently being verified by our team (usually within 1 working hour). Once approved, we will email your password to log in.',
      }
    }

    // Sign JWT token
    const token = await new jose.SignJWT({
      id: student.id,
      uuid: student.uuid,
      email: student.email,
    })
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt()
      .setExpirationTime('7d')
      .sign(getStudentJwtSecret())

    const cookieStore = await cookies()
    cookieStore.set(STUDENT_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7, // 7 days
    })

    try {
      revalidatePath('/', 'layout')
    } catch {}

    return {
      success: true,
      student: student as unknown as Record<string, unknown>,
    }
  } catch (error: unknown) {
    console.error('[StudentAuth] Login error:', error)
    return {
      success: false,
      error: 'Unable to sign in at this moment. Please check your credentials or try again shortly.',
    }
  }
}

/**
 * Register a new student applicant from /create-account
 */
export async function registerStudentAction(
  prevState: unknown,
  formData: FormData
): Promise<StudentAuthResponse> {
  const firstName = (formData.get('firstName') as string)?.trim() || ''
  const lastName = (formData.get('lastName') as string)?.trim() || ''
  const email = (formData.get('email') as string)?.trim().toLowerCase() || ''
  const phone = (formData.get('phone') as string)?.trim() || ''
  const linkedin = (formData.get('linkedin') as string)?.trim() || ''
  const background = (formData.get('background') as string)?.trim() || ''
  const password = (formData.get('password') as string) || generateSecureTemporaryPassword()
  const rawAddon = formData.get('hasUiuxAddon')
  const hasUiuxAddon = rawAddon === 'true' || rawAddon === 'on' || rawAddon === '1'
  // Launch offer baseline: ₹1,30,000 - ₹2,000 initial bonus credits (Create Account) = ₹1,28,000 (or ₹1,48,000 with UI/UX addon)
  const initialBaseFee = computeInitialStudentFee({ hasUiuxAddon })

  const fullName = toTitleCase(`${firstName} ${lastName}`.trim())

  if (!fullName || !email) {
    return { success: false, error: 'Name and email are required.' }
  }

  const backgroundMap: Record<string, string> = {
    ux_ui_designers: 'UX and UI designers',
    engineering_graduates: 'Engineering graduates',
    developers_ai_ml: 'Developers and AI/ML',
    product_managers: 'Product managers',
    between_roles: 'Between roles',
    qualified_freshers: 'Qualified freshers',
    ready_for_change: 'Ready for a change',
    business_analysts: 'Business analysts',
    graphic_visual_designers: 'Graphic and visual designers',
    qa_test_engineers: 'QA and test engineers',
    founders_business_owners: 'Founders and business owners',
    elearning_instructional: 'eLearning and instructional designers',
    career_returners: 'Career returners',
    marketing_content: 'Marketing and content professionals',
    something_else: 'Something else',
  }
  const normalizedBackground = backgroundMap[background] || background || 'UX and UI designers'

  try {
    await ensureDatabaseSchema()
    // Check if email already registered
    const [existing] = await db
      .select({ id: students.id })
      .from(students)
      .where(eq(students.email, email))
      .limit(1)

    if (existing) {
      return {
        success: false,
        error: 'An account with this email already exists. Please log in instead.',
      }
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10)

    // Insert student with initial account creation bonus (+₹2,000)
    const [newStudent] = await db
      .insert(students)
      .values({
        uuid: crypto.randomUUID(),
        name: fullName,
        email,
        passwordHash,
        phone,
        linkedin,
        background: normalizedBackground,
        status: 'pending_verification',
        isVerified: false,
        cohortSlug: 'cohort-1',
        creditsEarned: 2000,
        creditEvents: {
          accountCreated: true,
          applicationSubmitted: false,
          readinessBooked: false,
          socialShareCompleted: false,
          socialShares: {
            linkedin: false,
            twitter: false,
            facebook: false,
            instagram: false,
          },
        },
        gatesProgress: {
          gate1_aptitude: true,
          gate2_creative: false,
          gate3_speaking: false,
          gate4_literacy: false,
          gate5_readiness: false,
          gate6_interview: false,
          gate7_technical: false,
          gate8_board: false,
        },
        checklist: {
          hardware: false,
          tools: false,
          attendance: false,
          integrity: false,
        },
        seatConfirmed: false,
        depositPaid: false,
        hasUiuxAddon,
        uiuxAddonFee: 20000,
        netPayableFee: initialBaseFee,
        finalFee: initialBaseFee,
      })
      .returning()

    // Trigger 'welcome' journey event (n8n / email / audit log)
    if (newStudent?.id) {
      dispatchStudentJourneyEvent({
        event: 'welcome',
        studentId: newStudent.id,
        metadata: {
          bonusCredits: 2000,
          registeredAt: new Date().toISOString(),
        },
      }).catch((err) => console.error('[StudentAuth] Welcome event error:', err))
    }

    return {
      success: true,
      student: newStudent as unknown as Record<string, unknown>,
    }
  } catch (error: unknown) {
    console.error('[StudentAuth] Registration error:', error)
    return {
      success: false,
      error: 'Registration could not be completed at this moment. Please try again shortly.',
    }
  }
}

/**
 * Retrieve the currently authenticated student from request cookies
 */
export async function getAuthenticatedStudent() {
  try {
    const cookieStore = await cookies()
    const token =
      cookieStore.get(STUDENT_COOKIE_NAME)?.value ||
      cookieStore.get(LEGACY_STUDENT_COOKIE_NAME)?.value

    if (!token) return null

    const { payload } = await jose.jwtVerify(token, getStudentJwtSecret())
    if (!payload?.id && !payload?.uuid) return null

    const studentEmail = typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : ''
    if (!studentEmail) return null

    let query = db.select().from(students)
    if (payload.uuid && typeof payload.uuid === 'string') {
      query = query.where(
        and(eq(students.uuid, payload.uuid), eq(students.email, studentEmail))
      ) as typeof query
    } else {
      const studentId = Number(payload.id)
      if (isNaN(studentId)) return null
      query = query.where(
        and(eq(students.id, studentId), eq(students.email, studentEmail))
      ) as typeof query
    }

    const [student] = await query.limit(1)

    if (!student || student.deletedAt || student.isSuspended || !student.isVerified) return null

    return student
  } catch {
    return null
  }
}

/**
 * Log out current student
 */
export async function logoutStudentAction() {
  const cookieStore = await cookies()
  // Explicitly clear cookies with path and expiration
  cookieStore.set(STUDENT_COOKIE_NAME, '', {
    path: '/',
    maxAge: 0,
    expires: new Date(0),
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
  })
  cookieStore.set(LEGACY_STUDENT_COOKIE_NAME, '', {
    path: '/',
    maxAge: 0,
    expires: new Date(0),
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
  })
  cookieStore.delete(STUDENT_COOKIE_NAME)
  cookieStore.delete(LEGACY_STUDENT_COOKIE_NAME)

  try {
    revalidatePath('/', 'layout')
  } catch {}

  redirect('/log-in')
}

/**
 * Update checklist progress for the authenticated student
 */
export async function updateStudentChecklistAction(checklistData: {
  hardware?: boolean
  tools?: boolean
  attendance?: boolean
  integrity?: boolean
  checklistHardware?: boolean
  checklistTools?: boolean
  checklistAttendance?: boolean
  checklistIntegrity?: boolean
  checklistDiscoveryBooked?: boolean
}) {
  const student = await getAuthenticatedStudent()
  if (!student) {
    return { success: false, error: 'Not authenticated' }
  }

  try {
    const hardware = checklistData.checklistHardware ?? checklistData.hardware ?? student.checklistHardware
    const tools = checklistData.checklistTools ?? checklistData.tools ?? student.checklistTools
    const attendance = checklistData.checklistAttendance ?? checklistData.attendance ?? student.checklistAttendance
    const integrity = checklistData.checklistIntegrity ?? checklistData.integrity ?? student.checklistIntegrity
    const discovery = checklistData.checklistDiscoveryBooked ?? student.checklistDiscoveryBooked

    const updatedChecklistJson = {
      hardware: Boolean(hardware),
      tools: Boolean(tools),
      attendance: Boolean(attendance),
      integrity: Boolean(integrity),
    }

    const [updated] = await db
      .update(students)
      .set({
        checklist: updatedChecklistJson,
        checklistHardware: Boolean(hardware),
        checklistTools: Boolean(tools),
        checklistAttendance: Boolean(attendance),
        checklistIntegrity: Boolean(integrity),
        checklistDiscoveryBooked: Boolean(discovery),
        checklistSubmittedAt: student.checklistSubmittedAt || new Date(),
        updatedAt: new Date(),
      })
      .where(eq(students.id, student.id))
      .returning()

    // Track checklist confirmation in student activities audit log
    await db
      .insert(studentActivities)
      .values({
        studentId: student.id,
        eventType: 'checklist_confirmed',
        title: 'Pre-assessment checklist confirmed',
        message: 'Candidate confirmed all 5 prerequisites before starting the assessment.',
        eventData: {
          hardware: Boolean(hardware),
          tools: Boolean(tools),
          attendance: Boolean(attendance),
          integrity: Boolean(integrity),
          discovery: Boolean(discovery),
          submittedAt: new Date().toISOString(),
        },
      })
      .catch(() => {})

    revalidatePath('/account/before-you-begin')
    revalidatePath('/account/assessment')
    revalidatePath('/account')

    return { success: true, student: updated }
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to update checklist'
    return { success: false, error: message }
  }
}

/**
 * Confirm seat acceptance from /account/status/selected
 */
export async function confirmStudentSeatAction() {
  const student = await getAuthenticatedStudent()
  if (!student) {
    return { success: false, error: 'Not authenticated' }
  }

  try {
    const [updated] = await db
      .update(students)
      .set({
        seatConfirmed: true,
        seatConfirmedAt: new Date(),
        status: 'enrolled',
        updatedAt: new Date(),
      })
      .where(eq(students.id, student.id))
      .returning()

    return { success: true, student: updated }
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to confirm seat'
    return { success: false, error: message }
  }
}

/**
 * Submits UPI transaction UTR / bank reference number from /account/status/selected
 */
export async function submitDepositUtrAction(utr: string) {
  const student = await getAuthenticatedStudent()
  if (!student) {
    return { success: false, error: 'Not authenticated' }
  }

  const cleanUtr = utr.trim()
  if (!cleanUtr || cleanUtr.length < 6) {
    return { success: false, error: 'Please enter a valid UPI / Bank transaction reference number (UTR).' }
  }

  try {
    const [updated] = await db
      .update(students)
      .set({
        depositTransactionRef: cleanUtr,
        depositPaidAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(students.id, student.id))
      .returning()

    return { success: true, student: updated }
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to save transaction reference'
    return { success: false, error: message }
  }
}

/**
 * Updates candidate's chosen payment schedule (One-time vs 4x EMI)
 * Note: Once chosen and confirmed by candidate, it is locked and can only be changed by admin.
 */
export async function updateStudentPaymentPlanAction(paymentOption: 'one_time' | 'instalments_4x') {
  const student = await getAuthenticatedStudent()
  if (!student) {
    return { success: false, error: 'Not authenticated' }
  }

  // Prevent changing if plan has already been locked
  if (
    (student.paymentOption === 'one_time' || student.paymentOption === 'instalments_4x') &&
    student.paymentOption !== paymentOption
  ) {
    return {
      success: false,
      error: 'Your payment plan is locked. Please contact the admissions desk to request a plan change.',
    }
  }

  try {
    const [updated] = await db
      .update(students)
      .set({
        paymentOption,
        updatedAt: new Date(),
      })
      .where(eq(students.id, student.id))
      .returning()

    return { success: true, paymentOption: updated.paymentOption }
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to update payment option'
    return { success: false, error: message }
  }
}

/**
 * Tracks when a logged-in student reads one of the five onboarding cards
 */
export async function trackCardReadAction(cardId: string): Promise<{ success: boolean; cardsExplored: string[] }> {
  try {
    const student = await getAuthenticatedStudent()
    if (!student) return { success: false, cardsExplored: [] }

    const validCards = ['programme', 'studio', 'selection', 'fees', 'credits']
    if (!validCards.includes(cardId)) {
      return { success: false, cardsExplored: [] }
    }

    const currentCards: string[] = Array.isArray(student.cardsExplored)
      ? (student.cardsExplored as string[])
      : []

    if (!currentCards.includes(cardId)) {
      const updatedCards = [...currentCards, cardId]
      await db
        .update(students)
        .set({
          cardsExplored: updatedCards,
          updatedAt: new Date(),
        })
        .where(eq(students.id, student.id))

      return { success: true, cardsExplored: updatedCards }
    }

    return { success: true, cardsExplored: currentCards }
  } catch (error) {
    console.error('[StudentAuth] trackCardReadAction error:', error)
    return { success: false, cardsExplored: [] }
  }
}

export type SocialPlatform = 'whatsapp' | 'linkedin' | 'facebook' | 'instagram'

/**
 * Record a social share milestone and credit ₹500 per platform (up to ₹2,000)
 */
export async function recordSocialShareAction(platform: SocialPlatform | 'twitter'): Promise<{
  success: boolean
  error?: string
  creditsEarned?: number
  socialShares?: Record<string, boolean>
}> {
  const student = await getAuthenticatedStudent()
  if (!student) {
    return { success: false, error: 'Not authenticated' }
  }

  const validPlatforms: (SocialPlatform | 'twitter')[] = ['whatsapp', 'linkedin', 'facebook', 'instagram', 'twitter']
  if (!validPlatforms.includes(platform)) {
    return { success: false, error: 'Invalid platform' }
  }

  const currentEvents: Record<string, any> = (student.creditEvents as Record<string, any>) || {}
  const currentShares = (currentEvents.socialShares as Record<string, boolean>) || {
    whatsapp: Boolean(currentEvents.socialShareCompleted),
    linkedin: Boolean(currentEvents.socialShareCompleted),
    facebook: Boolean(currentEvents.socialShareCompleted),
    instagram: Boolean(currentEvents.socialShareCompleted),
  }

  // If already shared on this platform (or whatsapp already covered by legacy twitter), return current state
  const isAlreadyShared = platform === 'whatsapp'
    ? Boolean(currentShares.whatsapp || currentShares.twitter)
    : Boolean(currentShares[platform])

  if (isAlreadyShared) {
    return {
      success: true,
      creditsEarned: student.creditsEarned,
      socialShares: currentShares,
    }
  }

  const updatedShares = {
    ...currentShares,
    [platform]: true,
  }

  const uniquePlatformCount = [
    Boolean(updatedShares.whatsapp || updatedShares.twitter),
    Boolean(updatedShares.linkedin),
    Boolean(updatedShares.facebook),
    Boolean(updatedShares.instagram),
  ].filter(Boolean).length

  const allFourShared = uniquePlatformCount === 4

  const updatedEvents: Record<string, any> = {
    ...currentEvents,
    socialShares: updatedShares,
    socialShareCompleted: allFourShared,
  }

  let cohortRecord = null
  if (student.cohortSlug) {
    const [foundCohort] = await db.select().from(cohorts).where(eq(cohorts.slug, student.cohortSlug)).limit(1)
    cohortRecord = foundCohort
  }

  const accAmt = cohortRecord?.accountCreatedCredit ?? 2000
  const appAmt = cohortRecord?.applicationSubmittedCredit ?? 4000
  const readAmt = cohortRecord?.readinessSessionCredit ?? 2000
  const shareAmt = cohortRecord?.socialSharePlatformCredit ?? 500
  const maxShareAmt = cohortRecord?.maxSocialShareCredit ?? 2000

  // Calculate new credits from cohort configuration:
  let totalCredits = 0
  if (updatedEvents.accountCreated ?? true) totalCredits += accAmt
  if (updatedEvents.applicationSubmitted || student.assessmentSubmitted) totalCredits += appAmt
  if (updatedEvents.readinessBooked) totalCredits += readAmt

  const shareCount = uniquePlatformCount
  totalCredits += Math.min(maxShareAmt, shareCount * shareAmt)

  const maxCredits = cohortRecord?.maxCredits ?? 10000
  totalCredits = Math.min(maxCredits, totalCredits)

  const launchOfferFee = cohortRecord?.launchOfferFee ?? 130000
  const scholarship = student.scholarshipAmount || 0
  const additionalDiscount = student.additionalDiscount || 0
  const hasUiuxAddon = student.hasUiuxAddon ?? false
  const uiuxAddonFee = student.uiuxAddonFee || cohortRecord?.uiuxAddonFee || 20000
  const fullFeeWithAddon = launchOfferFee + (hasUiuxAddon ? uiuxAddonFee : 0)
  const discountedFee = computeNetPayableFee({
    launchOfferFee,
    credits: totalCredits,
    scholarshipAmount: scholarship,
    additionalDiscount,
    hasUiuxAddon,
    uiuxAddonFee,
  })
  const newFinalFee = discountedFee
  const newNetPayableFee = discountedFee

  try {
    await db
      .update(students)
      .set({
        creditEvents: updatedEvents,
        creditsEarned: totalCredits,
        finalFee: newFinalFee,
        netPayableFee: newNetPayableFee,
        updatedAt: new Date(),
      })
      .where(eq(students.id, student.id))

    revalidatePath('/account')
    revalidatePath('/account/status/selected')
    revalidatePath('/account/fees')
    revalidatePath('/account/credits')

    return {
      success: true,
      creditsEarned: totalCredits,
      socialShares: updatedShares,
    }
  } catch (err: unknown) {
    console.error('[recordSocialShareAction] Error updating social share:', err)
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Failed to record share',
    }
  }
}

/**
 * Allows an authenticated candidate to update / change their portal password
 */
export async function changeStudentPasswordAction(payload: {
  currentPassword?: string
  newPassword: string
  confirmPassword?: string
}): Promise<{ success: boolean; error?: string }> {
  try {
    const student = await getAuthenticatedStudent()
    if (!student) {
      return { success: false, error: 'You must be signed in to change your password.' }
    }

    const { currentPassword, newPassword, confirmPassword } = payload

    if (!newPassword || newPassword.trim().length === 0) {
      return { success: false, error: 'New password cannot be empty.' }
    }

    if (confirmPassword !== undefined && newPassword !== confirmPassword) {
      return { success: false, error: 'New password and confirmation do not match.' }
    }

    const validation = validateNewPassword(newPassword)
    if (!validation.isValid) {
      return { success: false, error: validation.reason || 'Password does not meet criteria.' }
    }

    // Verify current password if student has an existing passwordHash
    if (student.passwordHash) {
      if (!currentPassword) {
        return { success: false, error: 'Please enter your current temporary password.' }
      }
      const isMatch = await bcrypt.compare(currentPassword, student.passwordHash)
      if (!isMatch) {
        return { success: false, error: 'Current password does not match our records.' }
      }
    }

    const newHash = await bcrypt.hash(newPassword, 10)

    await db
      .update(students)
      .set({
        passwordHash: newHash,
        updatedAt: new Date(),
      })
      .where(eq(students.id, student.id))

    try {
      await db.insert(studentActivities).values({
        studentId: student.id,
        eventType: 'password_changed',
        title: 'Password Updated',
        message: 'Your candidate portal password was updated successfully.',
        eventData: { changedAt: new Date().toISOString() },
      })
    } catch {
      // ignore activity log failures
    }

    try {
      revalidatePath('/account')
    } catch {
      // ignore outside request
    }

    return { success: true }
  } catch (err) {
    console.error('Failed to change student password:', err)
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Failed to update password',
    }
  }
}
