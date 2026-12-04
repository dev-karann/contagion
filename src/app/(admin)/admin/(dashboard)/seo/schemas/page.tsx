import React from 'react'
import { getSeoOverviewAction } from '@/app/(admin)/_actions/seoActions'
import { SchemasClient } from './_components/SchemasClient'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Multi-Schema Structured Data Studio | SEO Studio',
  description:
    'Manage JSON-LD schemas, Google rich snippets, and Schema.org structured data.',
}

export default async function AdminSeoSchemasPage() {
  const overview = await getSeoOverviewAction()

  return <SchemasClient overview={overview} />
}
