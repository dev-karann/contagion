'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { PageMetadataData, SeoOverviewPayload } from '@/lib/seo/types'
import { SeoSubNav } from '@/app/(admin)/admin/(dashboard)/seo/_components/SeoSubNav'
import { PagesDirectoryTable } from '@/app/(admin)/admin/(dashboard)/seo/_components/PagesDirectoryTable'
import { EditPageSeoDrawer } from '@/app/(admin)/admin/(dashboard)/seo/_components/EditPageSeoDrawer'

interface PagesClientProps {
  overview: SeoOverviewPayload
}

export function PagesClient({ overview }: PagesClientProps) {
  const router = useRouter()
  const [selectedPageForEdit, setSelectedPageForEdit] = useState<PageMetadataData | null>(null)

  return (
    <div className="space-y-6">
      <SeoSubNav
        title="Pages & Health Audit Matrix"
        description="Inspect all auto-discovered frontend routes, filter by section category, view health grades, and edit per-page meta tags, canonicals, and robots indexing."
        stats={{
          totalPages: overview.pages.length,
          activeSchemas: overview.schemas.length,
          activeScripts: overview.scripts.length,
        }}
      />

      <PagesDirectoryTable
        pages={overview.pages}
        onEditPage={(page: PageMetadataData) => setSelectedPageForEdit(page)}
      />

      {selectedPageForEdit && (
        <EditPageSeoDrawer
          page={selectedPageForEdit}
          onClose={() => setSelectedPageForEdit(null)}
          onSaved={() => {
            setSelectedPageForEdit(null)
            router.refresh()
          }}
        />
      )}
    </div>
  )
}
