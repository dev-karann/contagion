import React from 'react'
import { db } from '@/db'
import { students, cohorts } from '@/db/schema'
import { desc, asc, isNull } from 'drizzle-orm'
import { MetricCards, MetricData } from './_components/MetricCards'
import { StudentPipelineTable, StudentRow, CohortOption } from './_components/StudentPipelineTable'
import { StudentsApiDocsModal } from './_components/modals/StudentsApiDocsModal'
import { computeNetPayableFee, toTitleCase } from '@/lib/cohortFinance'

export const dynamic = 'force-dynamic'

export default async function AdminStudentsPage() {
  // Fetch all students (both active and soft-deleted) from custom_students table via Drizzle ORM
  const rawStudents = await db.select().from(students).orderBy(desc(students.createdAt))

  // Fetch available cohorts
  let availableCohorts: CohortOption[] = []
  try {
    const rawCohorts = await db.select().from(cohorts).orderBy(asc(cohorts.startDate))
    availableCohorts = rawCohorts.map((c) => ({
      slug: c.slug,
      name: c.name,
      status: c.status,
    }))
  } catch (err) {
    console.error('Failed to fetch cohorts for pipeline:', err)
  }

  if (availableCohorts.length === 0) {
    availableCohorts = [
      { slug: 'cohort-1', name: 'Cohort 1', status: 'open' },
      { slug: 'cohort-2', name: 'Cohort 2', status: 'draft' },
      { slug: 'cohort-3', name: 'Cohort 3', status: 'draft' },
    ]
  }

  // Active candidates for pipeline metric counters
  const activeStudents = rawStudents.filter((s) => !s.deletedAt)

  // Compute metrics based on active applicants
  const metrics: MetricData = {
    totalApplicants: activeStudents.length,
    pendingVerification: activeStudents.filter(
      (s) => s.status === 'pending_verification' || !s.isVerified
    ).length,
    selectedOrEnrolled: activeStudents.filter(
      (s) => s.status === 'selected' || s.status === 'enrolled'
    ).length,
    totalCreditsAwarded: activeStudents.reduce(
      (sum, s) => sum + (Number(s.creditsEarned) || 0),
      0
    ),
  }

  // Cast for client table
  const formattedStudents: StudentRow[] = rawStudents.map((s) => ({
    id: s.id,
    uuid: s.uuid,
    email: s.email,
    name: toTitleCase(s.name),
    phone: s.phone,
    linkedin: s.linkedin,
    background: s.background,
    status: s.status,
    isVerified: s.isVerified,
    isSuspended: s.isSuspended,
    cohortSlug: s.cohortSlug,
    gatesProgress: s.gatesProgress,
    creditsEarned: s.creditsEarned,
    scholarshipBand: s.scholarshipBand,
    scholarshipAmount: s.scholarshipAmount,
    netPayableFee:
      s.netPayableFee && s.netPayableFee !== 168000 && (s.hasUiuxAddon || s.netPayableFee !== 148000)
        ? s.netPayableFee
        : computeNetPayableFee({
            credits: s.creditsEarned,
            scholarshipAmount: s.scholarshipAmount ?? 0,
            hasUiuxAddon: Boolean(s.hasUiuxAddon),
            uiuxAddonFee: s.uiuxAddonFee ?? 20000,
          }),
    paymentOption: s.paymentOption,
    seatConfirmed: s.seatConfirmed,
    depositPaid: s.depositPaid,
    hasUiuxAddon: s.hasUiuxAddon ?? false,
    createdAt: s.createdAt,
    updatedAt: s.updatedAt,
    deletedAt: s.deletedAt,
  }))

  return (
    <div className="space-y-6 font-sans">
      {/* Page Title & Minimal Studio Header */}
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between pb-1">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--ink)]">
            Admissions Pipeline
          </h1>
          <p className="text-xs sm:text-sm text-[var(--fg-2)] mt-0.5 max-w-2xl">
            Evaluate applicant dossiers, verify access credentials, and score selection gates 1–8.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start md:self-auto">
          <StudentsApiDocsModal />
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-white border border-[var(--line-2)] text-[var(--ink)] shadow-2xs">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            Cohort 1 Active
          </span>
        </div>
      </div>

      {/* Metric summary cards */}
      <MetricCards metrics={metrics} />

      {/* Interactive Data Table */}
      <StudentPipelineTable
        initialStudents={formattedStudents}
        availableCohorts={availableCohorts}
      />
    </div>
  )
}
