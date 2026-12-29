import React from 'react'
import type { CaseStudyWithCategories } from '@/lib/case-studies/queries'

interface ProjectMetaStripSectionProps {
  caseStudy: CaseStudyWithCategories
  data: Record<string, unknown>
}

export const ProjectMetaStripSection: React.FC<ProjectMetaStripSectionProps> = ({
  caseStudy,
  data,
}) => {
  const summary = typeof data.summary === 'string' ? data.summary.trim() : ''
  const credits = typeof data.credits === 'string' ? data.credits.trim() : ''
  const showClient = data.showClient !== false
  const showYear = data.showYear !== false
  const showWorkType = data.showWorkType !== false
  const showCategories = data.showCategories !== false
  const showDeliverables = data.showDeliverables !== false

  const deliverables = Array.isArray(caseStudy.deliverables) ? caseStudy.deliverables : []

  return (
    <section
      data-nav-theme="light"
      className="w-full bg-white border-b border-[var(--line-2)] py-12 md:py-16"
      aria-label="Project details"
    >
      <div className="wrap">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left: Summary & Credits */}
          <div className="lg:col-span-5 space-y-5">
            {showWorkType && (
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--bg)] border border-[var(--line-2)] text-[11px] font-mono uppercase tracking-wider text-[var(--ink)]">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--ink)]" aria-hidden="true" />
                <span>
                  {caseStudy.workType === 'concept' ? 'Concept Exploration' : 'Commissioned Work'}
                </span>
              </div>
            )}

            {(summary || caseStudy.excerpt) && (
              <p className="text-[17px] md:text-[19px] text-[var(--ink)] leading-relaxed">
                {summary || caseStudy.excerpt}
              </p>
            )}

            {credits && (
              <p className="text-xs font-mono text-[var(--fg-3)] pt-1">{credits}</p>
            )}
          </div>

          {/* Right: Structured Metadata Grid */}
          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-6 lg:pl-8">
            {showClient && caseStudy.clientName && (
              <div>
                <p className="text-[11px] font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1.5">
                  Client
                </p>
                <p className="text-sm font-medium text-[var(--ink)]">{caseStudy.clientName}</p>
              </div>
            )}

            {showYear && caseStudy.year && (
              <div>
                <p className="text-[11px] font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1.5">
                  Year
                </p>
                <p className="text-sm font-medium text-[var(--ink)]">{caseStudy.year}</p>
              </div>
            )}

            {showCategories && caseStudy.categories.length > 0 && (
              <div className="col-span-2 sm:col-span-1">
                <p className="text-[11px] font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1.5">
                  Disciplines
                </p>
                <p className="text-sm font-medium text-[var(--ink)]">
                  {caseStudy.categories.map((c) => c.name).join(', ')}
                </p>
              </div>
            )}

            {showDeliverables && deliverables.length > 0 && (
              <div className="col-span-2 sm:col-span-3 pt-2 border-t border-[var(--line-2)]">
                <p className="text-[11px] font-mono uppercase tracking-wider text-[var(--fg-3)] mb-2.5">
                  Deliverables
                </p>
                <div className="flex flex-wrap gap-2">
                  {deliverables.map((item, idx) => (
                    <span
                      key={`${item}-${idx}`}
                      className="px-3 py-1 rounded-full bg-[var(--bg)] border border-[var(--line-2)] text-xs font-medium text-[var(--fg-2)]"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

export default ProjectMetaStripSection
