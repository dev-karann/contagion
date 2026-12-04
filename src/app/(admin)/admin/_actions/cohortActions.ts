'use server'

import { revalidatePath } from 'next/cache'
import { eq, sql } from 'drizzle-orm'
import { db } from '@/db'
import { cohorts, students } from '@/db/schema'
import { getCampusSettingsAction } from '@/app/(admin)/_actions/settingsActions'
import { getAdminSession } from '@/lib/adminAuth'

export type CohortStatus = 'draft' | 'open' | 'waitlist' | 'in_session' | 'completed'

export interface CohortActionResult {
  success: boolean
  error?: string
  cohortId?: number
}

function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export async function createCohortAction(formData: FormData): Promise<CohortActionResult> {
  try {
    const session = await getAdminSession()
    if (!session) {
      return { success: false, error: 'Unauthorized: Admin authentication required.' }
    }
    const name = String(formData.get('name') || '').trim()
    let slug = String(formData.get('slug') || '').trim()
    const status = (formData.get('status') as CohortStatus) || 'open'
    const startDateRaw = String(formData.get('startDate') || '').trim()
    const endDateRaw = String(formData.get('endDate') || '').trim()
    const applicationDeadlineRaw = String(formData.get('applicationDeadline') || '').trim()
    const balanceDueDateRaw = String(formData.get('balanceDueDate') || '').trim()
    const settings = await getCampusSettingsAction().catch(() => null)
    const defaultStandardFee = settings?.standardFee ?? 150000
    const defaultLaunchOfferFee = settings?.launchOfferFee ?? 130000
    const defaultDepositAmount = settings?.depositAmount ?? 10000
    const defaultMaxCredits = settings?.maxMilestoneCredits ?? 10000
    const defaultUiuxAddonFee = settings?.uiuxAddonFee ?? 20000

    const seatCapacity = parseInt(String(formData.get('seatCapacity') || '12'), 10) || 12
    const standardFee = parseInt(String(formData.get('standardFee') || defaultStandardFee), 10) || defaultStandardFee
    const launchOfferFee = parseInt(String(formData.get('launchOfferFee') || defaultLaunchOfferFee), 10) || defaultLaunchOfferFee
    const depositAmount = parseInt(String(formData.get('depositAmount') || defaultDepositAmount), 10) || defaultDepositAmount
    const maxCredits = parseInt(String(formData.get('maxCredits') || defaultMaxCredits), 10) || defaultMaxCredits
    const uiuxAddonFee = parseInt(String(formData.get('uiuxAddonFee') || defaultUiuxAddonFee), 10) || defaultUiuxAddonFee
    const hasUiuxAddon = formData.get('hasUiuxAddon') === 'true' || formData.get('hasUiuxAddon') === 'on' || formData.get('hasUiuxAddon') === null
    const scholarshipHigher = parseInt(String(formData.get('scholarshipHigher') || '20000'), 10) || 20000
    const scholarshipModerate = parseInt(String(formData.get('scholarshipModerate') || '10000'), 10) || 10000
    const scholarshipBasic = parseInt(String(formData.get('scholarshipBasic') || '0'), 10) || 0
    const accountCreatedCredit = parseInt(String(formData.get('accountCreatedCredit') || '2000'), 10) || 2000
    const applicationSubmittedCredit = parseInt(String(formData.get('applicationSubmittedCredit') || '4000'), 10) || 4000
    const readinessSessionCredit = parseInt(String(formData.get('readinessSessionCredit') || '2000'), 10) || 2000
    const socialSharePlatformCredit = parseInt(String(formData.get('socialSharePlatformCredit') || '500'), 10) || 500
    const maxSocialShareCredit = parseInt(String(formData.get('maxSocialShareCredit') || '2000'), 10) || 2000

    if (!name) {
      return { success: false, error: 'Cohort name is required' }
    }

    if (!slug) {
      slug = generateSlug(name)
    }

    if (!startDateRaw || !endDateRaw || !applicationDeadlineRaw) {
      return { success: false, error: 'All schedule dates (start, end, deadline) are required' }
    }

    const startDate = new Date(startDateRaw)
    const endDate = new Date(endDateRaw)
    const applicationDeadline = new Date(applicationDeadlineRaw)

    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime()) || isNaN(applicationDeadline.getTime())) {
      return { success: false, error: 'Invalid date values provided' }
    }

    if (endDate <= startDate) {
      return { success: false, error: 'End date must be after start date' }
    }

    const balanceDueDate = balanceDueDateRaw && !isNaN(new Date(balanceDueDateRaw).getTime())
      ? new Date(balanceDueDateRaw)
      : new Date(startDate.getTime() - 8 * 24 * 60 * 60 * 1000)

    const [inserted] = await db
      .insert(cohorts)
      .values({
        slug,
        name,
        status,
        startDate,
        endDate,
        applicationDeadline,
        balanceDueDate,
        seatCapacity,
        standardFee,
        launchOfferFee,
        depositAmount,
        maxCredits,
        hasUiuxAddon,
        uiuxAddonFee,
        scholarshipHigher,
        scholarshipModerate,
        scholarshipBasic,
        accountCreatedCredit,
        applicationSubmittedCredit,
        readinessSessionCredit,
        socialSharePlatformCredit,
        maxSocialShareCredit,
        updatedAt: new Date(),
      })
      .returning({ id: cohorts.id })

    revalidatePath('/admin/cohorts')
    return { success: true, cohortId: inserted?.id }
  } catch (err: unknown) {
    console.error('Error in createCohortAction:', err)
    const message = err instanceof Error ? err.message : 'Failed to create cohort'
    if (message.includes('unique') || message.includes('slug')) {
      return { success: false, error: 'A cohort with this slug already exists. Please pick a unique slug.' }
    }
    return { success: false, error: message }
  }
}

export async function updateCohortAction(formData: FormData): Promise<CohortActionResult> {
  try {
    const session = await getAdminSession()
    if (!session) {
      return { success: false, error: 'Unauthorized: Admin authentication required.' }
    }
    const id = parseInt(String(formData.get('id') || ''), 10)
    if (!id || isNaN(id)) {
      return { success: false, error: 'Cohort ID is missing or invalid' }
    }

    const name = String(formData.get('name') || '').trim()
    const slug = String(formData.get('slug') || '').trim()
    const status = (formData.get('status') as CohortStatus) || 'open'
    const startDateRaw = String(formData.get('startDate') || '').trim()
    const endDateRaw = String(formData.get('endDate') || '').trim()
    const applicationDeadlineRaw = String(formData.get('applicationDeadline') || '').trim()
    const balanceDueDateRaw = String(formData.get('balanceDueDate') || '').trim()
    const settings = await getCampusSettingsAction().catch(() => null)
    const defaultStandardFee = settings?.standardFee ?? 150000
    const defaultLaunchOfferFee = settings?.launchOfferFee ?? 130000
    const defaultDepositAmount = settings?.depositAmount ?? 10000
    const defaultMaxCredits = settings?.maxMilestoneCredits ?? 10000
    const defaultUiuxAddonFee = settings?.uiuxAddonFee ?? 20000

    const seatCapacity = parseInt(String(formData.get('seatCapacity') || '12'), 10) || 12
    const standardFee = parseInt(String(formData.get('standardFee') || defaultStandardFee), 10) || defaultStandardFee
    const launchOfferFee = parseInt(String(formData.get('launchOfferFee') || defaultLaunchOfferFee), 10) || defaultLaunchOfferFee
    const depositAmount = parseInt(String(formData.get('depositAmount') || defaultDepositAmount), 10) || defaultDepositAmount
    const maxCredits = parseInt(String(formData.get('maxCredits') || defaultMaxCredits), 10) || defaultMaxCredits
    const uiuxAddonFee = parseInt(String(formData.get('uiuxAddonFee') || defaultUiuxAddonFee), 10) || defaultUiuxAddonFee
    const hasUiuxAddon = formData.get('hasUiuxAddon') === 'true' || formData.get('hasUiuxAddon') === 'on' || formData.get('hasUiuxAddon') === null
    const scholarshipHigher = parseInt(String(formData.get('scholarshipHigher') || '20000'), 10) || 20000
    const scholarshipModerate = parseInt(String(formData.get('scholarshipModerate') || '10000'), 10) || 10000
    const scholarshipBasic = parseInt(String(formData.get('scholarshipBasic') || '0'), 10) || 0
    const accountCreatedCredit = parseInt(String(formData.get('accountCreatedCredit') || '2000'), 10) || 2000
    const applicationSubmittedCredit = parseInt(String(formData.get('applicationSubmittedCredit') || '4000'), 10) || 4000
    const readinessSessionCredit = parseInt(String(formData.get('readinessSessionCredit') || '2000'), 10) || 2000
    const socialSharePlatformCredit = parseInt(String(formData.get('socialSharePlatformCredit') || '500'), 10) || 500
    const maxSocialShareCredit = parseInt(String(formData.get('maxSocialShareCredit') || '2000'), 10) || 2000

    if (!name || !slug) {
      return { success: false, error: 'Cohort name and slug are required' }
    }

    if (!startDateRaw || !endDateRaw || !applicationDeadlineRaw) {
      return { success: false, error: 'All schedule dates are required' }
    }

    const startDate = new Date(startDateRaw)
    const endDate = new Date(endDateRaw)
    const applicationDeadline = new Date(applicationDeadlineRaw)

    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime()) || isNaN(applicationDeadline.getTime())) {
      return { success: false, error: 'Invalid date values provided' }
    }

    const balanceDueDate = balanceDueDateRaw && !isNaN(new Date(balanceDueDateRaw).getTime())
      ? new Date(balanceDueDateRaw)
      : new Date(startDate.getTime() - 8 * 24 * 60 * 60 * 1000)

    await db
      .update(cohorts)
      .set({
        name,
        slug,
        status,
        startDate,
        endDate,
        applicationDeadline,
        balanceDueDate,
        seatCapacity,
        standardFee,
        launchOfferFee,
        depositAmount,
        maxCredits,
        hasUiuxAddon,
        uiuxAddonFee,
        scholarshipHigher,
        scholarshipModerate,
        scholarshipBasic,
        accountCreatedCredit,
        applicationSubmittedCredit,
        readinessSessionCredit,
        socialSharePlatformCredit,
        maxSocialShareCredit,
        updatedAt: new Date(),
      })
      .where(eq(cohorts.id, id))

    revalidatePath('/admin/cohorts')
    return { success: true, cohortId: id }
  } catch (err: unknown) {
    console.error('Error in updateCohortAction:', err)
    const message = err instanceof Error ? err.message : 'Failed to update cohort'
    return { success: false, error: message }
  }
}

export async function updateCohortStatusAction(
  id: number,
  status: CohortStatus
): Promise<CohortActionResult> {
  try {
    const session = await getAdminSession()
    if (!session) {
      return { success: false, error: 'Unauthorized: Admin authentication required.' }
    }
    await db
      .update(cohorts)
      .set({
        status,
        updatedAt: new Date(),
      })
      .where(eq(cohorts.id, id))

    revalidatePath('/admin/cohorts')
    return { success: true, cohortId: id }
  } catch (err: unknown) {
    console.error('Error in updateCohortStatusAction:', err)
    return { success: false, error: err instanceof Error ? err.message : 'Failed to update status' }
  }
}

export async function deleteCohortAction(id: number): Promise<CohortActionResult> {
  try {
    const session = await getAdminSession()
    if (!session) {
      return { success: false, error: 'Unauthorized: Admin authentication required.' }
    }
    if (!id || isNaN(id)) {
      return { success: false, error: 'Invalid cohort ID' }
    }

    // 1. Fetch cohort
    const [targetCohort] = await db.select().from(cohorts).where(eq(cohorts.id, id))
    if (!targetCohort) {
      return { success: false, error: 'Cohort not found' }
    }

    // 2. Safeguard: Check if any candidates exist for this cohort (including drafts and soft-deleted)
    const [candidateCount] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(students)
      .where(eq(students.cohortSlug, targetCohort.slug))

    if (candidateCount && candidateCount.count > 0) {
      return {
        success: false,
        error: `Cannot delete "${targetCohort.name}": ${candidateCount.count} candidate dossier(s) are assigned to this cohort.`,
      }
    }

    // 3. Safeguard: Prevent deleting the only cohort in the system
    const allRemainingCohorts = await db.select({ id: cohorts.id }).from(cohorts)
    if (allRemainingCohorts.length <= 1) {
      return {
        success: false,
        error: 'Cannot delete the only cohort in the system.',
      }
    }

    // 4. Perform deletion
    await db.delete(cohorts).where(eq(cohorts.id, id))

    revalidatePath('/admin/cohorts')
    revalidatePath('/admin/students')
    revalidatePath('/admin')
    return { success: true }
  } catch (err: unknown) {
    console.error('Error in deleteCohortAction:', err)
    return { success: false, error: err instanceof Error ? err.message : 'Failed to delete cohort' }
  }
}
