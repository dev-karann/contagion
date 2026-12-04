import React from 'react'
import Link from 'next/link'
import { db } from '@/db'
import { students, cohorts, studentAssessments, readinessBookings, studentActivities } from '@/db/schema'
import { eq, asc, desc, isNull, and } from 'drizzle-orm'
import { ensureDatabaseSchema } from '@/db/autoMigrate'
import { EvaluationControlRoom, type StudentDetail } from './_components/EvaluationControlRoom'
import { CandidateCompact } from '../_components/StudentSwitcherCombobox'
import { getCampusSettingsAction } from '@/app/(admin)/_actions/settingsActions'

export const dynamic = 'force-dynamic'

interface StudentDetailPageProps {
  params: Promise<{
    id: string
  }>
}

export default async function StudentDetailPage({ params }: StudentDetailPageProps) {
  // Await params promise in Next.js 16+
  const { id } = await params
  await ensureDatabaseSchema()

  // 1. Fetch student dossier by numeric ID or UUID
  let student
  if (/^\d+$/.test(id)) {
    const [s] = await db.select().from(students).where(eq(students.id, parseInt(id, 10)))
    student = s
  } else {
    const [s] = await db.select().from(students).where(eq(students.uuid, id))
    student = s
  }

  // 2. Fetch all candidates list for the quick combobox switcher and campus financial defaults
  const [allCandidates, settings] = await Promise.all([
    db
      .select({
        id: students.id,
        uuid: students.uuid,
        name: students.name,
        email: students.email,
        status: students.status,
        cohort: students.cohort,
        avatar: students.avatar,
      })
      .from(students)
      .where(and(eq(students.isSuspended, false), isNull(students.deletedAt)))
      .orderBy(asc(students.name)),
    getCampusSettingsAction().catch(() => null),
  ])

  if (!student) {
    return (
      <div className="py-16 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-[#7f8699] mb-4">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
        </div>
        <h1 className="text-2xl font-bold text-[#132855]">Applicant Dossier Not Found</h1>
        <p className="text-xs text-[#7f8699] mt-2">
          Could not locate student candidate record with identifier &ldquo;{id}&rdquo; in the admissions database.
        </p>
        <Link
          href="/admin/students"
          className="mt-6 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#132855] text-white hover:bg-[#fffc6a] hover:text-[#132855] font-bold text-xs transition-colors"
        >
          <span>← Back to Admissions Pipeline</span>
        </Link>
      </div>
    )
  }

  // 3. Fetch candidate's assigned cohort, assessment submissions, readiness booking, and activity logs
  const studentCohortSlug = student.cohortSlug || student.cohort || 'cohort-1'
  const [[cohort], assessments, [booking], activities] = await Promise.all([
    db
      .select()
      .from(cohorts)
      .where(eq(cohorts.slug, studentCohortSlug))
      .limit(1),
    db
      .select()
      .from(studentAssessments)
      .where(eq(studentAssessments.studentId, student.id))
      .orderBy(desc(studentAssessments.submittedAt)),
    db
      .select()
      .from(readinessBookings)
      .where(eq(readinessBookings.email, student.email))
      .limit(1),
    db
      .select({
        id: studentActivities.id,
        eventType: studentActivities.eventType,
        title: studentActivities.title,
        message: studentActivities.message,
        eventData: studentActivities.eventData,
        dispatchedToEmail: studentActivities.dispatchedToEmail,
        dispatchedToWebhook: studentActivities.dispatchedToWebhook,
        createdAt: studentActivities.createdAt,
      })
      .from(studentActivities)
      .where(eq(studentActivities.studentId, student.id))
      .orderBy(desc(studentActivities.createdAt)),
  ])

  const studentDetail: StudentDetail = {
    id: student.id,
    uuid: student.uuid,
    email: student.email,
    name: student.name,
    avatar: student.avatar || null,
    phone: student.phone || null,
    linkedin: student.linkedin || null,
    background: student.background || null,
    cohort: student.cohort || 'cohort-1',
    cohortSlug: student.cohortSlug || 'cohort-1',
    assignedPod: student.assignedPod || 'unassigned',
    status: student.status,
    isVerified: student.isVerified,
    isSuspended: student.isSuspended,
    appliedDate: student.appliedDate,
    decisionDate: student.decisionDate,
    rejectionReason: student.rejectionReason,
    facultyNotes: student.facultyNotes,
    feedbackToCandidate: student.feedbackToCandidate,

    // Selection Stages (1-5)
    stage1Completed: student.stage1Completed ?? true,
    speakingTaskStatus: student.speakingTaskStatus || 'pending',
    speakingTaskUrl: student.speakingTaskUrl || null,
    speakingTaskScore: student.speakingTaskScore || null,
    speakingTaskNotes: student.speakingTaskNotes || null,
    thinkingTaskStatus: student.thinkingTaskStatus || 'pending',
    thinkingTaskUrl: student.thinkingTaskUrl || null,
    thinkingTaskScore: student.thinkingTaskScore || null,
    thinkingTaskNotes: student.thinkingTaskNotes || null,
    directionPreference: student.directionPreference || null,
    conversationStatus: student.conversationStatus || 'not_scheduled',
    conversationDate: student.conversationDate,
    interviewer: student.interviewer || 'Juily & JB',
    conversationNotes: student.conversationNotes || null,

    // Gates 1-8
    gatesProgress: student.gatesProgress,

    // Pre-flight checklist
    checklistHardware: student.checklistHardware ?? false,
    checklistTools: student.checklistTools ?? false,
    checklistAttendance: student.checklistAttendance ?? false,
    checklistIntegrity: student.checklistIntegrity ?? false,
    checklistDiscoveryBooked: student.checklistDiscoveryBooked ?? false,
    checklistSubmittedAt: student.checklistSubmittedAt,
    checklist: student.checklist,

    // Credits & Fees
    creditsEarned: student.creditsEarned,
    scholarshipBand: student.scholarshipBand,
    scholarshipAmount: student.scholarshipAmount,
    additionalDiscount: student.additionalDiscount ?? 0,
    additionalDiscountReason: student.additionalDiscountReason || null,
    hasUiuxAddon: student.hasUiuxAddon ?? false,
    uiuxAddonFee: student.uiuxAddonFee ?? settings?.uiuxAddonFee ?? 20000,
    netPayableFee: student.netPayableFee,
    finalFee: student.finalFee,
    paymentOption: student.paymentOption,
    paymentGatewayId: student.paymentGatewayId || null,
    applyCreditsToEmi: student.applyCreditsToEmi ?? false,
    applyScholarshipToEmi: student.applyScholarshipToEmi ?? false,
    depositPaid: student.depositPaid,
    depositPaidAt: student.depositPaidAt,
    remainingPaid: student.remainingPaid ?? false,
    remainingPaidAt: student.remainingPaidAt,
    installments: (student.installments as Array<{
      number: number
      label: string
      amount: number
      dueDate?: string
      paid: boolean
      paidAt?: string
    }>) || [],
    paymentNotes: student.paymentNotes || null,
    seatConfirmed: student.seatConfirmed,
    seatConfirmedAt: student.seatConfirmedAt,
    creditEvents: student.creditEvents,

    // Access & Gating
    canAccessSyllabus: student.canAccessSyllabus ?? false,
    canSubmitTasks: student.canSubmitTasks ?? true,
    canViewPodRoster: student.canViewPodRoster ?? false,
    customNotice: student.customNotice || null,

    // Journey Lifecycle & Assessment Progress
    cardsExplored: (student.cardsExplored as string[]) || [],
    activeJourneyStage: student.activeJourneyStage ?? 1,
    assessmentProgress: student.assessmentProgress as StudentDetail['assessmentProgress'],
    assessmentSubmitted: student.assessmentSubmitted ?? false,
    assessmentSubmittedAt: student.assessmentSubmittedAt,

    createdAt: student.createdAt,
    updatedAt: student.updatedAt,
    deletedAt: student.deletedAt,
  }

  return (
    <div className="space-y-6">
      <EvaluationControlRoom
        student={studentDetail}
        candidates={allCandidates}
        financialDefaults={{
          standardFee: cohort?.standardFee ?? settings?.standardFee ?? 150000,
          launchOfferFee: cohort?.launchOfferFee ?? settings?.launchOfferFee ?? 130000,
          depositAmount: cohort?.depositAmount ?? settings?.depositAmount ?? 10000,
          maxMilestoneCredits: cohort?.maxCredits ?? settings?.maxMilestoneCredits ?? 10000,
          uiuxAddonFee: cohort?.uiuxAddonFee ?? settings?.uiuxAddonFee ?? 20000,
          scholarshipHigher: cohort?.scholarshipHigher ?? 20000,
          scholarshipModerate: cohort?.scholarshipModerate ?? 10000,
          scholarshipBasic: cohort?.scholarshipBasic ?? 0,
          hasUiuxAddon: cohort?.hasUiuxAddon ?? true,
          accountCreatedCredit: cohort?.accountCreatedCredit ?? 2000,
          applicationSubmittedCredit: cohort?.applicationSubmittedCredit ?? 4000,
          readinessSessionCredit: cohort?.readinessSessionCredit ?? 2000,
          socialSharePlatformCredit: cohort?.socialSharePlatformCredit ?? 500,
          maxSocialShareCredit: cohort?.maxSocialShareCredit ?? 2000,
        }}
        assessments={assessments}
        readinessBooking={booking || null}
        paymentGateways={settings?.paymentGateways || []}
        activities={activities}
      />
    </div>
  )
}
