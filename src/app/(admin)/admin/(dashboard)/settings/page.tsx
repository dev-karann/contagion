import React from 'react'
import { getCampusSettingsAction } from '@/app/(admin)/_actions/settingsActions'
import { CampusSettingsClient } from './_components/CampusSettingsClient'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Settings | Studio Incubator Admin',
  description: 'Manage platform preferences, storage drivers, SIA chat AI, outbound webhooks, SMTP, and admissions policies.',
}

export default async function AdminSettingsPage() {
  const settings = await getCampusSettingsAction()

  return (
    <React.Suspense fallback={<div className="p-8 text-xs font-mono text-[var(--dim)]">Loading settings...</div>}>
      <CampusSettingsClient initialSettings={settings} />
    </React.Suspense>
  )
}
