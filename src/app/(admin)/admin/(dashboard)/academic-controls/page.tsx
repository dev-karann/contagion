import React from 'react'
import { Metadata } from 'next'
import { getCampusSettingsAction } from '@/app/(admin)/_actions/settingsActions'
import { AcademicControlsClient } from './_components/AcademicControlsClient'
import { AcademicControlsTabKey } from './_components/types'

export const metadata: Metadata = {
  title: 'Academic Controls & Gated Journey | Admin Hub',
  description:
    'Manage candidate video retake limits, tuition defaults, admissions gating rules, and dynamic student dashboard journey copy.',
}

interface AcademicControlsPageProps {
  searchParams: Promise<{ tab?: string }>
}

export default async function AcademicControlsPage({ searchParams }: AcademicControlsPageProps) {
  const resolvedParams = await searchParams
  const initialTab = (resolvedParams?.tab as AcademicControlsTabKey) || 'process_controls'
  const settings = await getCampusSettingsAction().catch(() => null)

  return <AcademicControlsClient initialSettings={settings} initialTab={initialTab} />
}
