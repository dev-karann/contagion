import React from 'react'
import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getAuthenticatedStudent } from '@/app/(frontend)/_actions/studentAuth'
import { getCampusSettingsAction } from '@/app/(admin)/_actions/settingsActions'
import { getRandomVideoTopicAction } from '@/app/(admin)/_actions/assessmentBankActions'
import VideoStudioClient from './_components/VideoStudioClient'

export const metadata: Metadata = {
  title: 'Dedicated Video Recording Studio | Studio Incubator',
  description: 'Distraction-free video recording studio for Studio Incubator applicants. Live camera diagnostics, VU audio meter, and QR mobile hand-off.',
}

export default async function VideoStudioPage() {
  const student = await getAuthenticatedStudent()

  if (!student) {
    redirect('/log-in?redirect=/account/assessment/studio')
  }

  if (student.assessmentSubmitted) {
    redirect('/account/status/submitted')
  }

  const [settings, topicRes] = await Promise.all([
    getCampusSettingsAction().catch(() => null),
    getRandomVideoTopicAction(student.background || 'all').catch(() => ({ success: true, topic: null })),
  ])

  return (
    <VideoStudioClient
      student={{
        id: student.id,
        name: student.name,
        email: student.email,
        track: student.background,
        assessmentProgress: student.assessmentProgress,
      }}
      initialTopic={topicRes.topic}
      videoSettings={{
        sessionLimitMinutes: settings?.assessmentVideoSessionLimitMinutes ?? 10,
        minDurationSeconds: settings?.assessmentVideoMinDurationSeconds ?? 120,
        maxDurationSeconds: settings?.assessmentVideoMaxDurationSeconds ?? 150,
      }}
    />
  )
}
