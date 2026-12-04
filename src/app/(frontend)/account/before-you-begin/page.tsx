import React from 'react'
import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getAuthenticatedStudent } from '@/app/(frontend)/_actions/studentAuth'
import { getPublicAdmissionDetailsAction } from '@/app/(admin)/_actions/settingsActions'
import BeforeYouBeginHeroSection from './_components/BeforeYouBeginHeroSection'
import AssessmentRulesSection from './_components/AssessmentRulesSection'
import AssessmentChecklistSection from './_components/AssessmentChecklistSection'

export const metadata: Metadata = {
  title: 'Before you begin: application assessment | Studio Incubator',
  description:
    'In-person AI course in Pune: 12 weeks, 320 hours, AI Product Design and Agentic AI. Build and defend a real AI capstone. No coding needed.',
  alternates: {
    canonical: 'https://www.studioincubator.com/account/before-you-begin',
  },
  openGraph: {
    title: 'Before you begin: application assessment | Studio Incubator',
    description:
      'In-person AI course in Pune: 12 weeks, 320 hours, AI Product Design and Agentic AI. Build and defend a real AI capstone. No coding needed.',
    url: 'https://www.studioincubator.com/account/before-you-begin',
    siteName: 'Studio Incubator',
    locale: 'en_IN',
    type: 'website',
  },
}

export const dynamic = 'force-dynamic'

export default async function BeforeYouBeginPage() {
  const [student, admissionDetails] = await Promise.all([
    getAuthenticatedStudent(),
    getPublicAdmissionDetailsAction().catch(() => null),
  ])

  if (!student) {
    redirect('/log-in')
  }

  const startDateLabel = admissionDetails?.activeCohort?.startDateLabel ?? 'TBA'

  const isAssessmentSubmitted = Boolean(
    student.assessmentSubmitted ||
      student.status === 'selected' ||
      student.status === 'enrolled'
  )

  if (isAssessmentSubmitted) {
    redirect('/account')
  }

  const inProgressStep =
    student?.assessmentProgress?.step !== undefined && student.assessmentProgress.step !== null
      ? Number(student.assessmentProgress.step) + 1
      : undefined

  const isAssessmentInProgress = Boolean(
    inProgressStep && inProgressStep > 0 && !isAssessmentSubmitted
  )

  const isChecklistAlreadyAccepted = Boolean(
    student?.checklistSubmittedAt ||
      (student?.checklistHardware &&
        student?.checklistTools &&
        student?.checklistAttendance &&
        student?.checklistIntegrity &&
        student?.checklistDiscoveryBooked)
  )

  // If candidate already accepted the checklist or assessment is already in progress, redirect straight to assessment
  if (isChecklistAlreadyAccepted || isAssessmentInProgress) {
    redirect('/account/assessment')
  }

  const initialChecked = {
    c1: Boolean(student?.checklistHardware),
    c2: Boolean(student?.checklistTools),
    c3: Boolean(student?.checklistAttendance),
    c4: Boolean(student?.checklistIntegrity),
    c5: Boolean(student?.checklistDiscoveryBooked),
  }

  return (
    <>
      <div className="wrap pt-10 pb-24">
        {/* SECTION 1: HERO & CONTEXT */}
        <BeforeYouBeginHeroSection />

        {/* SECTION 2: SIX ASSESSMENT RULES */}
        <AssessmentRulesSection />

        {/* SECTION 3: FIVE-POINT CONFIRMATION CHECKLIST & START CTA */}
        <AssessmentChecklistSection
          isAssessmentInProgress={isAssessmentInProgress}
          inProgressStep={inProgressStep}
          isAssessmentSubmitted={isAssessmentSubmitted}
          startDateLabel={startDateLabel}
          initialChecked={initialChecked}
        />
      </div>
    </>
  )
}
