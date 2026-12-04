import React from 'react'
import { getSeoOverviewAction } from '@/app/(admin)/_actions/seoActions'
import { GlobalClient } from './_components/GlobalClient'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Global SEO & Social Defaults | SEO Studio',
  description:
    'Brand platform metadata defaults, title templates, social card assets, and search engine verification.',
}

export default async function AdminSeoGlobalPage() {
  const overview = await getSeoOverviewAction()

  return <GlobalClient overview={overview} />
}
