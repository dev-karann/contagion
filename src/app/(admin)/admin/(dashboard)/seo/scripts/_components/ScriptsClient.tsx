'use client'

import React from 'react'
import { useRouter } from 'next/navigation'
import { SeoOverviewPayload } from '@/lib/seo/types'
import { SeoSubNav } from '@/app/(admin)/admin/(dashboard)/seo/_components/SeoSubNav'
import { TrackingScriptsSection } from '@/app/(admin)/admin/(dashboard)/seo/_components/TrackingScriptsSection'

interface ScriptsClientProps {
  overview: SeoOverviewPayload
}

export function ScriptsClient({ overview }: ScriptsClientProps) {
  const router = useRouter()

  return (
    <div className="space-y-6">
      <SeoSubNav
        title="Tracking, Pixels & Script Injection"
        description="Inject Google Tag Manager, GA4, Meta Pixel, Microsoft Clarity, and custom JavaScript with granular placement in Header (<head>), Body Start (top of <body>), and Footer (before </body>)."
        stats={{
          totalPages: overview.pages.length,
          activeSchemas: overview.schemas.length,
          activeScripts: overview.scripts.length,
        }}
      />

      <TrackingScriptsSection
        scripts={overview.scripts}
        pages={overview.pages}
        globalSettings={overview.globalSettings}
        onUpdated={() => router.refresh()}
      />
    </div>
  )
}
