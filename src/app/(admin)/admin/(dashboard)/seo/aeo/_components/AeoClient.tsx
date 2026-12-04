'use client'

import React from 'react'
import { useRouter } from 'next/navigation'
import { SeoOverviewPayload } from '@/lib/seo/types'
import { SeoSubNav } from '@/app/(admin)/admin/(dashboard)/seo/_components/SeoSubNav'
import { AeoAiSearchSection } from '@/app/(admin)/admin/(dashboard)/seo/_components/AeoAiSearchSection'

interface AeoClientProps {
  overview: SeoOverviewPayload
}

export function AeoClient({ overview }: AeoClientProps) {
  const router = useRouter()

  return (
    <div className="space-y-6">
      <SeoSubNav
        title="AEO & AI Search Studio"
        description="Optimize visibility for AI answer engines (ChatGPT Search, Perplexity, Claude, Gemini). Manage crawler permissions, AI directives, and edit /llms.txt."
        stats={{
          totalPages: overview.pages.length,
          activeSchemas: overview.schemas.length,
          activeScripts: overview.scripts.length,
        }}
      />

      <AeoAiSearchSection
        initialSettings={overview.globalSettings}
        pages={overview.pages}
        onSaved={() => router.refresh()}
      />
    </div>
  )
}
