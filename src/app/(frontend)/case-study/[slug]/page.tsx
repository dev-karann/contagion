import React from 'react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { eq } from 'drizzle-orm'
import { db } from '@/db'
import { pageMetadata } from '@/db/schema'
import { getPublishedCaseStudyBySlug } from '@/lib/case-studies/queries'
import { getAllWebsiteSectionsAction } from '@/app/(admin)/_actions/websiteSectionActions'
import { CaseStudySectionsRenderer } from '@/components/case-study/sections/CaseStudySectionsRenderer'
import { cdnAsset } from '@/lib/cdn'

export const dynamic = 'force-dynamic'

interface PageProps {
  params: Promise<{ slug: string }>
}

const SITE_BASE = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  process.env.NEXT_PUBLIC_APP_URL ||
  'https://contagion.com'
).replace(/\/+$/, '')

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const [caseStudy, pageMetaRows] = await Promise.all([
    getPublishedCaseStudyBySlug(slug),
    db
      .select()
      .from(pageMetadata)
      .where(eq(pageMetadata.routePath, `/case-study/${slug}`))
      .limit(1)
      .catch(() => []),
  ])

  if (!caseStudy) {
    return {
      title: 'Case Study Not Found | Contagion',
    }
  }

  const pageMeta = pageMetaRows?.[0]
  const title =
    pageMeta?.metaTitle?.trim() ||
    caseStudy.metaTitle?.trim() ||
    `${caseStudy.title} | Case Study | Contagion`
  const description =
    pageMeta?.metaDescription?.trim() ||
    caseStudy.metaDescription?.trim() ||
    caseStudy.excerpt?.trim() ||
    `Explore the ${caseStudy.title} case study by Contagion.`
  const canonical =
    pageMeta?.canonicalUrl?.trim() ||
    caseStudy.canonicalUrl?.trim() ||
    `${SITE_BASE}/case-study/${caseStudy.slug}`
  const rawImage =
    pageMeta?.ogImage?.trim() ||
    caseStudy.ogImage?.trim() ||
    caseStudy.coverImage?.trim() ||
    '/images/Home_Banner.webp'
  const ogImage = cdnAsset(rawImage)

  return {
    title,
    description,
    ...(pageMeta?.keywords ? { keywords: pageMeta.keywords } : {}),
    ...(pageMeta && pageMeta.robotsIndex === false
      ? { robots: { index: false, follow: false } }
      : {}),
    alternates: { canonical },
    openGraph: {
      title: pageMeta?.ogTitle?.trim() || title,
      description: pageMeta?.ogDescription?.trim() || description,
      url: canonical,
      siteName: 'Contagion',
      type: 'article',
      images: [{ url: ogImage, width: 1200, height: 630, alt: caseStudy.coverImageAlt || caseStudy.title }],
    },
    twitter: {
      card: 'summary_large_image',
      title: pageMeta?.ogTitle?.trim() || title,
      description: pageMeta?.ogDescription?.trim() || description,
      images: [ogImage],
    },
  }
}

export default async function CaseStudyDetailPage({ params }: PageProps) {
  const { slug } = await params
  const [caseStudy, sectionsData] = await Promise.all([
    getPublishedCaseStudyBySlug(slug),
    getAllWebsiteSectionsAction().catch(() => null),
  ])

  if (!caseStudy) {
    notFound()
  }

  return (
    <CaseStudySectionsRenderer
      caseStudy={caseStudy}
      sections={caseStudy.sections || []}
      fallbackLogos={sectionsData?.hiredBy?.items}
    />
  )
}
