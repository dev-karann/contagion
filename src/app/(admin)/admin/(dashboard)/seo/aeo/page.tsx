import React from 'react'
import { getSeoOverviewAction } from '@/app/(admin)/_actions/seoActions'
import { AeoClient } from './_components/AeoClient'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'AEO & AI Search Studio | SEO Studio',
  description:
    'Answer Engine Optimization, AI bot access control (ChatGPT, Claude, Perplexity), and /llms.txt management.',
}

export default async function AdminSeoAeoPage() {
  const overview = await getSeoOverviewAction()

  return <AeoClient overview={overview} />
}
