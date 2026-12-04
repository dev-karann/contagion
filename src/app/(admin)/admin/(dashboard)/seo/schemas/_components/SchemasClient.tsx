'use client'

import React from 'react'
import { useRouter } from 'next/navigation'
import { SeoOverviewPayload } from '@/lib/seo/types'
import { SeoSubNav } from '@/app/(admin)/admin/(dashboard)/seo/_components/SeoSubNav'
import { MultiSchemaStudioSection } from '@/app/(admin)/admin/(dashboard)/seo/_components/MultiSchemaStudioSection'

interface SchemasClientProps {
  overview: SeoOverviewPayload
}

export function SchemasClient({ overview }: SchemasClientProps) {
  const router = useRouter()

  return (
    <div className="space-y-6">
      <SeoSubNav
        title="Multi-Schema Structured Data Studio"
        description="Attach multiple rich JSON-LD schemas (Course, FAQPage, Organization, LocalBusiness, Event, BreadcrumbList) sitewide or to specific pages to power Google rich snippets and AI knowledge cards."
        stats={{
          totalPages: overview.pages.length,
          activeSchemas: overview.schemas.length,
          activeScripts: overview.scripts.length,
        }}
      />

      <MultiSchemaStudioSection
        schemas={overview.schemas}
        pages={overview.pages}
        onUpdated={() => router.refresh()}
      />
    </div>
  )
}
