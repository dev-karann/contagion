import React from 'react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { and, eq } from 'drizzle-orm'
import { db } from '@/db'
import { caseStudies } from '@/db/schema'
import { ensureDatabaseSchema } from '@/db/autoMigrate'
import { CUSTOM_CASE_STUDY_COMPONENTS } from './_components/customRegistry'
import { CaseStudyBlocksRenderer } from './_components/CaseStudyBlocksRenderer'

export const dynamic = 'force-dynamic'

async function getPublishedCaseStudy(slug: string) {
  await ensureDatabaseSchema()
  const [row] = await db
    .select()
    .from(caseStudies)
    .where(and(eq(caseStudies.slug, slug), eq(caseStudies.status, 'published')))
    .limit(1)
  return row ?? null
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const cs = await getPublishedCaseStudy(slug)
  if (!cs) {
    return { title: 'Case Study Not Found' }
  }

  const title = cs.seoTitle || cs.title
  const description = cs.seoDescription || cs.summary || undefined
  const ogImage = cs.ogImage || cs.coverImage || undefined

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: ogImage ? [{ url: ogImage }] : undefined,
    },
  }
}

export default async function CaseStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const cs = await getPublishedCaseStudy(slug)

  if (!cs) {
    notFound()
  }

  if (cs.renderMode === 'custom_component' && cs.componentKey) {
    const CustomComponent = CUSTOM_CASE_STUDY_COMPONENTS[cs.componentKey]
    if (CustomComponent) {
      return <CustomComponent caseStudy={cs} />
    }
  }

  return (
    <main className="min-h-screen bg-[var(--bg)] py-16 px-4 sm:px-6 lg:px-8">
      <article className="max-w-4xl mx-auto space-y-12">
        <header className="space-y-4">
          <div className="flex flex-wrap items-center gap-3 text-xs font-mono uppercase tracking-wider text-[var(--fg-3)]">
            {cs.clientName && <span>{cs.clientName}</span>}
            {cs.clientName && cs.industry && <span>·</span>}
            {cs.industry && <span>{cs.industry}</span>}
          </div>
          <h1 className="text-3xl sm:text-5xl font-semibold text-[var(--ink)] leading-tight">
            {cs.title}
          </h1>
          {cs.summary && (
            <p className="text-lg text-[var(--fg-2)] leading-relaxed">{cs.summary}</p>
          )}
          {cs.coverImage && (
            <img
              src={cs.coverImage}
              alt={cs.coverImageAlt || cs.title}
              className="w-full rounded-2xl border border-[var(--line-2)] object-cover mt-6"
            />
          )}
        </header>

        <CaseStudyBlocksRenderer blocks={cs.blocks || []} />
      </article>
    </main>
  )
}
