import React from 'react'
import { getSeoOverviewAction } from '@/app/(admin)/_actions/seoActions'
import { ScriptsClient } from './_components/ScriptsClient'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Tracking, Pixels & Script Injection | SEO Studio',
  description:
    'Inject analytics tags, conversion pixels, and scripts across Head, Body Start, and Footer.',
}

export default async function AdminSeoScriptsPage() {
  const overview = await getSeoOverviewAction()

  return <ScriptsClient overview={overview} />
}
