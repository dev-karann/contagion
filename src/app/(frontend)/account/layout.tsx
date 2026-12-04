import React from 'react'
import { getAuthenticatedStudent } from '@/app/(frontend)/_actions/studentAuth'
import { getCampusSettingsAction } from '@/app/(admin)/_actions/settingsActions'
import { StudentProvider, StudentData } from '@/components/account/StudentContext'
import { computeNetPayableFee, COHORT_FINANCE_DEFAULTS } from '@/lib/cohortFinance'
import { redirect } from 'next/navigation'

export default async function AccountLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [authStudent, settings] = await Promise.all([
    getAuthenticatedStudent(),
    getCampusSettingsAction().catch(() => null),
  ])

  // Strictly gate all /account routes: unauthenticated or unverified users cannot enter
  if (!authStudent) {
    redirect('/log-in')
  }

  const avatarUrl = authStudent.avatar || undefined

  const studentData: StudentData = {
    id: String(authStudent.id),
    name: authStudent.name,
    email: authStudent.email,
    avatar: avatarUrl,
    phone: authStudent.phone || undefined,
    linkedin: authStudent.linkedin || undefined,
    background: authStudent.background || undefined,
    cohort: authStudent.cohort || undefined,
    assignedPod: authStudent.assignedPod || undefined,
    status: authStudent.status as StudentData['status'],
    creditsEarned: authStudent.creditsEarned || 0,
    scholarshipBand: authStudent.scholarshipBand as StudentData['scholarshipBand'],
    scholarshipAmount: authStudent.scholarshipAmount || 0,
    finalFee: computeNetPayableFee({
      launchOfferFee: settings?.launchOfferFee ?? COHORT_FINANCE_DEFAULTS.launchOfferFee,
      credits: authStudent.creditsEarned ?? COHORT_FINANCE_DEFAULTS.signupCredit,
      scholarshipAmount: authStudent.scholarshipAmount ?? 0,
      additionalDiscount: authStudent.additionalDiscount ?? 0,
      hasUiuxAddon: authStudent.hasUiuxAddon,
      uiuxAddonFee: authStudent.uiuxAddonFee ?? COHORT_FINANCE_DEFAULTS.uiuxAddonFee,
    }),
    paymentOption: authStudent.paymentOption as StudentData['paymentOption'],
    depositPaid: authStudent.depositPaid || false,
    seatConfirmed: authStudent.seatConfirmed || false,
    seatConfirmedAt: authStudent.seatConfirmedAt
      ? new Date(authStudent.seatConfirmedAt).toISOString()
      : undefined,
    checklistHardware: authStudent.checklistHardware || false,
    checklistTools: authStudent.checklistTools || false,
    checklistAttendance: authStudent.checklistAttendance || false,
    checklistIntegrity: authStudent.checklistIntegrity || false,
    checklistDiscoveryBooked: authStudent.checklistDiscoveryBooked || false,
    checklistSubmittedAt: authStudent.checklistSubmittedAt
      ? new Date(authStudent.checklistSubmittedAt).toISOString()
      : undefined,
    canAccessSyllabus: authStudent.canAccessSyllabus || false,
    canSubmitTasks: authStudent.canSubmitTasks ?? true,
    canViewPodRoster: authStudent.canViewPodRoster || false,
    customNotice: authStudent.customNotice || undefined,
    feedbackToCandidate: authStudent.feedbackToCandidate || undefined,
  }

  return (
    <StudentProvider initialStudent={studentData}>
      {/* Optional Admin Custom Broadcast Notice */}
      {studentData.customNotice && (
        <div className="bg-si-yellow/30 border-b border-si-yellow px-4 py-2 text-center text-[13px] font-medium text-ink">
          <span className="font-mono uppercase tracking-wider text-[11px] mr-2 opacity-80">
            Notice:
          </span>
          {studentData.customNotice}
        </div>
      )}

      <main className="min-h-screen bg-[var(--bg)]">{children}</main>
    </StudentProvider>
  )
}
