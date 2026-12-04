import React from 'react'
import { getSeoOverviewAction } from '@/app/(admin)/_actions/seoActions'
import { PagesClient } from './_components/PagesClient'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Pages & Health Audit Matrix | SEO Studio',
  description:
    'Auto-discovered route matrix with health audits, robots indexing directives, and granular meta tags manager.',
}

export default async function AdminSeoPagesPage() {
  const overview = await getSeoOverviewAction()

  return <PagesClient overview={overview} />
}
