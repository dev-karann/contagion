import React from 'react'
import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getAdminSession } from '@/lib/adminAuth'
import {
  getQuestionsAction,
  getVideoTopicsAction,
  getQuizPresetsAction,
} from '@/app/(admin)/_actions/assessmentBankActions'
import { getCampusSettingsAction } from '@/app/(admin)/_actions/settingsActions'
import QuizManagerClient from './_components/QuizManagerClient'

export const metadata: Metadata = {
  title: 'Quiz & Question Bank Manager | Studio Incubator Admin',
  description: 'Manage adaptive assessment questions, scoring keys, video topics, and process shuffle configurations.',
}

export default async function QuizzesPage() {
  const session = await getAdminSession()
  if (!session) {
    redirect('/admin/login')
  }

  const [questionsRes, topicsRes, presetRes, campusSettings] = await Promise.all([
    getQuestionsAction(),
    getVideoTopicsAction(),
    getQuizPresetsAction(),
    getCampusSettingsAction().catch(() => null),
  ])

  return (
    <QuizManagerClient
      initialQuestions={questionsRes.data || []}
      initialTopics={topicsRes.data || []}
      initialPreset={presetRes.data || null}
      initialCampusSettings={campusSettings}
    />
  )
}
