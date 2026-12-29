import React from 'react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Eye, EyeOff, Pencil } from 'lucide-react'
import { getCaseStudyByUuid } from '@/lib/case-studies/queries'
import { getAllWebsiteSectionsAction } from '@/app/(admin)/_actions/websiteSectionActions'
import { getAdminSession } from '@/lib/adminAuth'
import { CaseStudySectionsRenderer } from '@/components/case-study/sections/CaseStudySectionsRenderer'

export const dynamic = 'force-dynamic'

interface PageProps {
  params: Promise<{ uuid: string }>
  searchParams: Promise<{ showHidden?: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { uuid } = await params
  const caseStudy = await getCaseStudyByUuid(uuid)

  if (!caseStudy) {
    return {
      title: 'Preview Not Found | Contagion',
      robots: { index: false, follow: false },
    }
  }

  return {
    title: `[Preview] ${caseStudy.title} | Contagion`,
    robots: {
      index: false,
      follow: false,
      nocache: true,
      googleBot: { index: false, follow: false },
    },
  }
}

export default async function CaseStudyPreviewPage({ params, searchParams }: PageProps) {
  const { uuid } = await params
  const sp = await searchParams

  const [caseStudy, sectionsData, session] = await Promise.all([
    getCaseStudyByUuid(uuid),
    getAllWebsiteSectionsAction().catch(() => null),
    getAdminSession().catch(() => null),
  ])

  const showHidden = Boolean(session) && sp?.showHidden === '1'

  if (!caseStudy) {
    notFound()
  }

  return (
    <>
      <div className="sticky top-0 z-50 bg-black text-white px-4 py-2.5 shadow-md flex flex-wrap items-center justify-between gap-3 text-xs border-b border-white/15">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 bg-[var(--yellow)] text-[var(--ink)] font-bold px-2.5 py-0.5 rounded-full text-[11px] uppercase tracking-wider">
            <Eye className="w-3.5 h-3.5" />
            Secret Preview
          </span>
          <span className="text-white/80">
            Status: <strong className="capitalize text-white">{caseStudy.status}</strong> · Route:{' '}
            <code className="font-mono text-white/90">/case-study/{caseStudy.slug}</code>
          </span>
        </div>

        <div className="flex items-center gap-2">
          {session && (
            <>
              <Link
                href={
                  showHidden
                    ? `/case-study/preview/${caseStudy.uuid}`
                    : `/case-study/preview/${caseStudy.uuid}?showHidden=1`
                }
                className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-white px-2.5 py-1 rounded-lg font-medium transition-colors"
              >
                {showHidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                <span>{showHidden ? 'Hide Disabled Sections' : 'Show Hidden Sections'}</span>
              </Link>

              <Link
                href={`/admin/case-studies/${caseStudy.id}`}
                className="inline-flex items-center gap-1.5 bg-[var(--yellow)] text-[var(--ink)] px-3 py-1 rounded-lg font-semibold hover:opacity-90 transition-opacity"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Edit Sections</span>
              </Link>
            </>
          )}
        </div>
      </div>

      <CaseStudySectionsRenderer
        caseStudy={caseStudy}
        sections={caseStudy.sections || []}
        fallbackLogos={sectionsData?.hiredBy?.items}
        previewShowHidden={showHidden}
      />
    </>
  )
}
