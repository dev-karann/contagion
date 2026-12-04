import React from 'react'
import { getSeoOverviewAction } from '@/app/(admin)/_actions/seoActions'
import { SitemapsClient } from './_components/SitemapsClient'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'XML & HTML Sitemaps | SEO Studio',
  description:
    'Inspect, test, and copy XML sitemap (/sitemap.xml) and HTML sitemap (/sitemap).',
}

export default async function AdminSeoSitemapsPage() {
  const overview = await getSeoOverviewAction()

  return <SitemapsClient overview={overview} />
}
