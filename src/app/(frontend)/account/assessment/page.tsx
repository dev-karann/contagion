import React from 'react'
import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getAuthenticatedStudent } from '@/app/(frontend)/_actions/studentAuth'
import { getCampusSettingsAction } from '@/app/(admin)/_actions/settingsActions'
import AssessmentEngine from './_components/AssessmentEngine'

export const metadata: Metadata = {
  title: 'Application assessment | Studio Incubator',
  description:
    '16-step adaptive assessment for Studio Incubator AI design programme. Problem-solving scenarios, critical observation, and speaking task.',
}

interface AssessmentPageProps {
  searchParams?: Promise<{ step?: string }>
}

export default async function AssessmentPage({ searchParams }: AssessmentPageProps) {
  const resolvedParams = searchParams ? await searchParams : {}
  const student = await getAuthenticatedStudent()

  const stepParam = resolvedParams.step ? parseInt(resolvedParams.step, 10) : undefined
  const loginRedirectPath = stepParam ? `/account/assessment?step=${stepParam}` : '/account/assessment'

  if (!student) {
    redirect(`/log-in?redirect=${encodeURIComponent(loginRedirectPath)}`)
  }

  // Enforce single attempt: if already submitted, send directly to submitted status
  if (student.assessmentSubmitted) {
    redirect('/account/status/submitted')
  }

  const settings = await getCampusSettingsAction().catch(() => null)

  return (
    <div className="wrap pt-6 pb-20">
      <AssessmentEngine
        student={{
          id: student.id,
          name: student.name,
          email: student.email,
          phone: student.phone,
          background: student.background,
          speakingTaskUrl: student.speakingTaskUrl,
          speakingTaskStatus: student.speakingTaskStatus,
          speakingTaskNotes: student.speakingTaskNotes,
        }}
        initialProgress={student.assessmentProgress}
        requestedStep={stepParam}
        videoSettings={{
          sessionLimitMinutes: settings?.assessmentVideoSessionLimitMinutes ?? 10,
          minDurationSeconds: settings?.assessmentVideoMinDurationSeconds ?? 120,
          maxDurationSeconds: settings?.assessmentVideoMaxDurationSeconds ?? 150,
        }}
      />
    </div>
  )
}
