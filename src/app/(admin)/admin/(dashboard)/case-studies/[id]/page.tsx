import React from 'react'
import { notFound } from 'next/navigation'
import { eq } from 'drizzle-orm'
import { db } from '@/db'
import { pageMetadata } from '@/db/schema'
import { getCaseStudyById, getCaseStudyCategoriesWithCounts } from '@/lib/case-studies/queries'
import { getContentBlocksAction } from '@/app/(admin)/_actions/blogComponentActions'
import { CaseStudyEditorClient } from './_components/editor/CaseStudyEditorClient'

export const dynamic = 'force-dynamic'

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function CaseStudyEditorPage({ params }: PageProps) {
  const { id } = await params
  const numericId = Number(id)
  if (!Number.isInteger(numericId) || numericId <= 0) {
    notFound()
  }

  const [caseStudy, categories, blocksRes] = await Promise.all([
    getCaseStudyById(numericId),
    getCaseStudyCategoriesWithCounts(),
    getContentBlocksAction().catch(() => ({ success: false, data: [] })),
  ])

  if (!caseStudy) {
    notFound()
  }

  const [pageMeta] = await db
    .select({
      metaTitle: pageMetadata.metaTitle,
      metaDescription: pageMetadata.metaDescription,
      ogImage: pageMetadata.ogImage,
      canonicalUrl: pageMetadata.canonicalUrl,
      keywords: pageMetadata.keywords,
    })
    .from(pageMetadata)
    .where(eq(pageMetadata.routePath, `/case-study/${caseStudy.slug}`))
    .limit(1)
    .catch(() => [])

  const contentBlocks =
    blocksRes.success && Array.isArray(blocksRes.data)
      ? blocksRes.data.map((b) => ({ slug: b.slug, name: b.name, componentType: b.componentType }))
      : []

  return (
    <CaseStudyEditorClient
      initialCaseStudy={caseStudy}
      categories={categories}
      contentBlocks={contentBlocks}
      initialPageSeo={pageMeta || null}
    />
  )
}
