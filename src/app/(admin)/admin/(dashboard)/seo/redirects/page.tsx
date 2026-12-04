import React from 'react'
import { getRedirectsAction } from '@/app/(admin)/_actions/redirectActions'
import { getSeoOverviewAction } from '@/app/(admin)/_actions/seoActions'
import { RedirectsClient } from './_components/RedirectsClient'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Redirects & URL Aliases Manager | SEO Studio',
  description:
    'Manage 301/302 redirects, canonical URL aliases, 410 content deletions, and auto-generated slug update rules.',
}

export default async function AdminSeoRedirectsPage() {
  const [redirectsRes, overview] = await Promise.all([
    getRedirectsAction(),
    getSeoOverviewAction(),
  ])

  return (
    <RedirectsClient
      initialRedirects={redirectsRes.data || []}
      pages={overview.pages || []}
    />
  )
}
