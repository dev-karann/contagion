import React from 'react'
import { asc, eq, sql } from 'drizzle-orm'
import { db } from '@/db'
import { cohorts, students } from '@/db/schema'
import CohortStatsBar from './_components/CohortStatsBar'
import CohortManagerClient, { CohortWithConfirmed } from './_components/CohortManagerClient'
import { formatDate, getDaysRemaining } from '@/app/(admin)/admin/_utils/formatters'
import { CohortStatus } from '@/app/(admin)/admin/_actions/cohortActions'
import { getCampusSettingsAction } from '@/app/(admin)/_actions/settingsActions'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Cohorts & Pricing | Studio Incubator',
  description: 'Manage cohort admissions, seat capacities, schedule deadlines, and tuition offers.',
}

export default async function CohortsPage() {
  // 1. Fetch campus settings for global tuition & milestone financial defaults
  const settings = await getCampusSettingsAction().catch(() => null)

  // 2. Fetch all cohorts from custom_cohorts
  let rawCohorts: Array<{
    id: number
    slug: string
    name: string
    status: CohortStatus
    startDate: Date
    endDate: Date
    applicationDeadline: Date
    balanceDueDate?: Date | null
    seatCapacity: number
    standardFee: number
    launchOfferFee: number
    depositAmount: number
    maxCredits: number
    createdAt: Date
    updatedAt: Date
  }> = []

  try {
    rawCohorts = await db.select().from(cohorts).orderBy(asc(cohorts.startDate))
  } catch (err) {
    console.error('Failed to fetch cohorts from database:', err)
  }

  // 2. Fetch student counts per cohort slug (both confirmed & total candidates)
  let confirmedCountsBySlug: Record<string, number> = {}
  let totalCandidatesBySlug: Record<string, number> = {}
  try {
    const totalStudentCounts = await db
      .select({
        cohortSlug: students.cohortSlug,
        count: sql<number>`count(*)::int`,
      })
      .from(students)
      .groupBy(students.cohortSlug)

    totalCandidatesBySlug = totalStudentCounts.reduce((acc, row) => {
      acc[row.cohortSlug] = row.count
      return acc
    }, {} as Record<string, number>)

    const studentCounts = await db
      .select({
        cohortSlug: students.cohortSlug,
        count: sql<number>`count(*)::int`,
      })
      .from(students)
      .where(sql`(${students.seatConfirmed} = true OR ${students.depositPaid} = true) AND ${students.deletedAt} IS NULL`)
      .groupBy(students.cohortSlug)

    confirmedCountsBySlug = studentCounts.reduce((acc, row) => {
      acc[row.cohortSlug] = row.count
      return acc
    }, {} as Record<string, number>)
  } catch (err) {
    console.error('Failed to query student enrolled counts:', err)
  }

  // 3. Format cohorts with confirmed counts & delete permission
  const cohortList: CohortWithConfirmed[] = rawCohorts.map((c) => {
    const totalCandidates = totalCandidatesBySlug[c.slug] || 0
    const confirmedSeats = confirmedCountsBySlug[c.slug] || 0
    // Only future / mistakenly added cohorts with 0 candidates can be deleted (and must not be the only cohort)
    const canDelete = totalCandidates === 0 && rawCohorts.length > 1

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
      hasUiuxAddon: (c as any).hasUiuxAddon ?? true,
      uiuxAddonFee: (c as any).uiuxAddonFee ?? settings?.uiuxAddonFee ?? 20000,
      scholarshipHigher: (c as any).scholarshipHigher ?? 20000,
      scholarshipModerate: (c as any).scholarshipModerate ?? 10000,
      scholarshipBasic: (c as any).scholarshipBasic ?? 0,
      accountCreatedCredit: (c as any).accountCreatedCredit ?? 2000,
      applicationSubmittedCredit: (c as any).applicationSubmittedCredit ?? 4000,
      readinessSessionCredit: (c as any).readinessSessionCredit ?? 2000,
      socialSharePlatformCredit: (c as any).socialSharePlatformCredit ?? 500,
      maxSocialShareCredit: (c as any).maxSocialShareCredit ?? 2000,
      confirmedSeats,
      totalCandidates,
      canDelete,
    }
  })

  // 4. Calculate Summary Metrics
  const totalCohorts = cohortList.length
  const openCohorts = cohortList.filter((c) => c.status === 'open').length
  const totalSeats = cohortList.reduce((acc, c) => acc + c.seatCapacity, 0)
  const totalConfirmed = cohortList.reduce((acc, c) => acc + c.confirmedSeats, 0)

  // Find next upcoming deadline
  const openCohortWithDeadline = cohortList
    .filter((c) => c.status === 'open')
    .sort((a, b) => new Date(a.applicationDeadline).getTime() - new Date(b.applicationDeadline).getTime())[0]

  const deadlineDate = openCohortWithDeadline
    ? formatDate(openCohortWithDeadline.applicationDeadline)
    : 'No open cohorts'
  const deadlineLabel = openCohortWithDeadline
    ? getDaysRemaining(openCohortWithDeadline.applicationDeadline).label
    : undefined
  const deadlineCohortName = openCohortWithDeadline?.name

  const fallbackStandardFee = openCohortWithDeadline?.standardFee ?? 150000
  const fallbackLaunchOfferFee = openCohortWithDeadline?.launchOfferFee ?? 130000

  const standardFee = settings?.standardFee ?? fallbackStandardFee
  const launchOfferFee = settings?.launchOfferFee ?? fallbackLaunchOfferFee
  const depositAmount = settings?.depositAmount ?? 10000
  const maxMilestoneCredits = settings?.maxMilestoneCredits ?? 10000

  return (
    <div className="space-y-6 font-sans">
      {/* Top Header & Metrics: Left = Title & Subtitle (1/3); Right = Stat Cards (2/3) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-center">
        {/* Left Column: Title & Description (1/3 space) */}
        <div className="lg:col-span-4 flex flex-col justify-center">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-[var(--ink)] tracking-tight">
              Cohorts &amp; Pricing
            </h1>
            <p className="text-xs text-[var(--fg-2)] mt-1 leading-relaxed">
              Configure cohort terms, admissions schedules, and cohort-specific tuition rates. All candidate milestone deductions apply directly against the Launch Offer.
            </p>
          </div>
        </div>

        {/* Right Column: 4 Summary Stats in a row (2/3 space) */}
        <div className="lg:col-span-8 flex flex-col">
          <CohortStatsBar
            totalCohorts={totalCohorts}
            openCohorts={openCohorts}
            totalSeats={totalSeats}
            confirmedSeats={totalConfirmed}
            deadlineDate={deadlineDate}
            deadlineLabel={deadlineLabel}
            deadlineCohortName={deadlineCohortName}
            standardFee={standardFee}
            launchOfferFee={launchOfferFee}
          />
        </div>
      </div>

      {/* Main Client Workspace (Unified Toolbar, Cohort Grid/List, Modal Actions) */}
      <CohortManagerClient
        initialCohorts={cohortList}
        financialDefaults={{
          standardFee,
          launchOfferFee,
          depositAmount,
          maxCredits: maxMilestoneCredits,
          hasUiuxAddon: true,
          uiuxAddonFee: settings?.uiuxAddonFee ?? 20000,
          scholarshipHigher: 20000,
          scholarshipModerate: 10000,
          scholarshipBasic: 0,
        }}
      />
    </div>
  )
}
