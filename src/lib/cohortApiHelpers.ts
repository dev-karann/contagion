import type { cohorts, students } from '@/db/schema'

export const VALID_COHORT_STATUSES = ['draft', 'open', 'waitlist', 'in_session', 'completed'] as const
export type ValidCohortStatus = (typeof VALID_COHORT_STATUSES)[number]

export const DYNAMIC_COHORT_KEYWORDS = new Set([
  'active',
  'upcoming',
  'upcoming_all',
  'inprogress',
  'in_progress',
  'ongoing',
  'in_session',
])

/**
 * Expands semantic cohort lifecycle aliases (`upcoming`, `upcoming_all`, `inprogress`, `ongoing`, `active`)
 * or comma-separated statuses into valid `custom_cohort_status` enum values.
 */
export function expandCohortStatuses(raw: string): ValidCohortStatus[] | null {
  const parts = raw
    .split(',')
    .map((p) => p.trim().toLowerCase())
    .filter(Boolean)

  const expanded = new Set<ValidCohortStatus>()
  for (const part of parts) {
    if (part === 'active') {
      expanded.add('open')
      expanded.add('waitlist')
      expanded.add('in_session')
    } else if (part === 'upcoming' || part === 'upcoming_all') {
      expanded.add('open')
      expanded.add('waitlist')
    } else if (
      part === 'inprogress' ||
      part === 'in_progress' ||
      part === 'ongoing' ||
      part === 'current'
    ) {
      expanded.add('in_session')
    } else if ((VALID_COHORT_STATUSES as readonly string[]).includes(part)) {
      expanded.add(part as ValidCohortStatus)
    } else {
      return null
    }
  }
  return Array.from(expanded)
}

export interface CohortSeatMetrics {
  totalApplicants: number
  verifiedCount: number
  underReviewCount: number
  selectedCount: number
  enrolledCount: number
  seatConfirmedCount: number
  seatsRemaining: number
}

export function formatCohortDetails(
  c: typeof cohorts.$inferSelect,
  metrics?: CohortSeatMetrics
) {
  return {
    id: c.id,
    slug: c.slug,
    name: c.name,
    status: c.status,
    startDate: c.startDate,
    endDate: c.endDate,
    applicationDeadline: c.applicationDeadline,
    balanceDueDate: c.balanceDueDate,
    seatCapacity: c.seatCapacity,
    standardFee: c.standardFee,
    launchOfferFee: c.launchOfferFee,
    depositAmount: c.depositAmount,
    maxCredits: c.maxCredits,
    hasUiuxAddon: c.hasUiuxAddon,
    uiuxAddonFee: c.uiuxAddonFee,
    scholarshipHigher: c.scholarshipHigher,
    scholarshipModerate: c.scholarshipModerate,
    scholarshipBasic: c.scholarshipBasic,
    accountCreatedCredit: c.accountCreatedCredit,
    applicationSubmittedCredit: c.applicationSubmittedCredit,
    readinessSessionCredit: c.readinessSessionCredit,
    socialSharePlatformCredit: c.socialSharePlatformCredit,
    maxSocialShareCredit: c.maxSocialShareCredit,
    ...(metrics ? { metrics } : {}),
    createdAt: c.createdAt,
    updatedAt: c.updatedAt,
  }
}

export function computeCohortMetricsMap(
  cohortRecords: Array<typeof cohorts.$inferSelect>,
  activeStudentRows: Array<
    Pick<
      typeof students.$inferSelect,
      'cohort' | 'cohortSlug' | 'status' | 'isVerified' | 'seatConfirmed' | 'deletedAt'
    >
  >
): Map<string, CohortSeatMetrics> {
  const countsMap = new Map<
    string,
    {
      totalApplicants: number
      verifiedCount: number
      underReviewCount: number
      selectedCount: number
      enrolledCount: number
      seatConfirmedCount: number
    }
  >()

  for (const s of activeStudentRows) {
    if (s.deletedAt) continue
    const slug = s.cohortSlug || s.cohort || 'cohort-1'
    let entry = countsMap.get(slug)
    if (!entry) {
      entry = {
        totalApplicants: 0,
        verifiedCount: 0,
        underReviewCount: 0,
        selectedCount: 0,
        enrolledCount: 0,
        seatConfirmedCount: 0,
      }
      countsMap.set(slug, entry)
    }

    entry.totalApplicants += 1
    if (s.isVerified) entry.verifiedCount += 1
    if (s.status === 'under_review' || s.status === 'submitted') entry.underReviewCount += 1
    if (s.status === 'selected') entry.selectedCount += 1
    if (s.status === 'enrolled') entry.enrolledCount += 1
    if (s.seatConfirmed) entry.seatConfirmedCount += 1
  }

  const metricsMap = new Map<string, CohortSeatMetrics>()
  for (const c of cohortRecords) {
    const counts = countsMap.get(c.slug) || {
      totalApplicants: 0,
      verifiedCount: 0,
      underReviewCount: 0,
      selectedCount: 0,
      enrolledCount: 0,
      seatConfirmedCount: 0,
    }
    const occupiedSeats = Math.max(counts.seatConfirmedCount, counts.enrolledCount)
    metricsMap.set(c.slug, {
      ...counts,
      seatsRemaining: Math.max(0, c.seatCapacity - occupiedSeats),
    })
  }
  return metricsMap
}
