import React from 'react'
import { eq } from 'drizzle-orm'
import { db } from '@/db'
import { seoGlobalSettings } from '@/db/schema'
import { getCampusSettingsAction } from '@/app/(admin)/_actions/settingsActions'
import { CampusSettingsClient } from './_components/CampusSettingsClient'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Settings | Contagion Admin',
  description: 'Manage platform preferences, storage drivers, AI chat, outbound webhooks, SMTP, and site policies.',
}

export default async function AdminSettingsPage() {
  const [settings, seoRows] = await Promise.all([
    getCampusSettingsAction(),
    db
      .select({ defaultCanonicalBase: seoGlobalSettings.defaultCanonicalBase })
      .from(seoGlobalSettings)
      .where(eq(seoGlobalSettings.id, 1))
      .limit(1)
      .catch(() => []),
  ])

  const initialSiteBaseUrl = seoRows?.[0]?.defaultCanonicalBase || ''

  return (
    <React.Suspense fallback={<div className="p-8 text-xs font-mono text-[var(--dim)]">Loading settings...</div>}>
      <CampusSettingsClient initialSettings={settings} initialSiteBaseUrl={initialSiteBaseUrl} />
    </React.Suspense>
  )
}
