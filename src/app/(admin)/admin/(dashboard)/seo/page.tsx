import React from 'react'
import { getSeoOverviewAction } from '@/app/(admin)/_actions/seoActions'
import { SeoSubNav } from './_components/SeoSubNav'
import { SeoDashboardOverview } from './_components/SeoDashboardOverview'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'SEO Dashboard & Overview | Studio Incubator Admin',
  description:
    'Executive overview of search engine optimization, AI answer engine crawlers, structured data schemas, and tracking scripts.',
}

export default async function AdminSeoOverviewPage() {
  const overview = await getSeoOverviewAction()

  return (
    <div className="space-y-6">
      <SeoSubNav
        title="SEO Dashboard & Overview"
        description="Executive visibility metrics, route health audit distribution, live endpoint feeds, and priority action items."
        stats={{
          totalPages: overview.pages.length,
          activeSchemas: overview.schemas.length,
          activeScripts: overview.scripts.length,
        }}
      />
      <SeoDashboardOverview overview={overview} />
    </div>
  )
}
