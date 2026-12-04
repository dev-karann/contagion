'use client'

import React, { useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { SeoOverviewPayload } from '@/lib/seo/types'
import { SeoSubNav } from '@/app/(admin)/admin/(dashboard)/seo/_components/SeoSubNav'
import { SitemapsRobotsSection } from '@/app/(admin)/admin/(dashboard)/seo/_components/SitemapsRobotsSection'

interface SitemapsClientProps {
  overview: SeoOverviewPayload
}

export function SitemapsClient({ overview }: SitemapsClientProps) {
  const router = useRouter()
  const [, startTransition] = useTransition()

  const handleRefresh = () => {
    startTransition(() => {
      router.refresh()
    })
  }

  return (
    <div className="space-y-6">
      <SeoSubNav
        title="XML & HTML Sitemaps"
        description="Inspect, test, and copy the automated machine XML sitemap (/sitemap.xml) and human-navigable HTML sitemap (/sitemap)."
        stats={{
          totalPages: overview.pages.length,
          activeSchemas: overview.schemas.length,
          activeScripts: overview.scripts.length,
        }}
      />

      <SitemapsRobotsSection
        pages={overview.pages}
        globalSettings={overview.globalSettings}
        onRefresh={handleRefresh}
      />
    </div>
  )
}
