'use client'

import React from 'react'
import { useRouter } from 'next/navigation'
import { SeoOverviewPayload } from '@/lib/seo/types'
import { SeoSubNav } from '@/app/(admin)/admin/(dashboard)/seo/_components/SeoSubNav'
import { GlobalSeoSettingsSection } from '@/app/(admin)/admin/(dashboard)/seo/_components/GlobalSeoSettingsSection'

interface GlobalClientProps {
  overview: SeoOverviewPayload
}

export function GlobalClient({ overview }: GlobalClientProps) {
  const router = useRouter()

  return (
    <div className="space-y-6">
      <SeoSubNav
        title="Global SEO & Social Defaults"
        description="Configure brand platform name, dynamic title templates, fallback OpenGraph sharing cards, and Google/Bing search verification tokens."
        stats={{
          totalPages: overview.pages.length,
          activeSchemas: overview.schemas.length,
          activeScripts: overview.scripts.length,
        }}
      />

      <GlobalSeoSettingsSection
        initialSettings={overview.globalSettings}
        onSaved={() => router.refresh()}
      />
    </div>
  )
}
