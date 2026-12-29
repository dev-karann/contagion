'use client'

import React, { useState } from 'react'
import { Monitor, Smartphone, Eye, EyeOff } from 'lucide-react'
import type { CaseStudySectionInstance } from '@/db/schema'
import type { CaseStudyWithCategories } from '@/lib/case-studies/queries'
import { CaseStudySectionsPreview } from '@/components/case-study/sections/CaseStudySectionsPreview'

interface CaseStudyPreviewPaneProps {
  viewMode: 'split' | 'editor' | 'preview'
  splitPercent: number
  caseStudy: CaseStudyWithCategories
  sections: CaseStudySectionInstance[]
  selectedSectionId: string | null
  onSelectSection: (id: string) => void
  onInsertAt?: (index: number) => void
  contentBlocks: Array<{ slug: string; name: string; componentType: string }>
}

export const CaseStudyPreviewPane: React.FC<CaseStudyPreviewPaneProps> = ({
  viewMode,
  splitPercent,
  caseStudy,
  sections,
  selectedSectionId,
  onSelectSection,
  onInsertAt,
  contentBlocks,
}) => {
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop')
  const [showHidden, setShowHidden] = useState(false)

  if (viewMode === 'editor') return null

  return (
    <div
      style={{
        width: viewMode === 'preview' ? '100%' : `${100 - splitPercent}%`,
      }}
      className="flex flex-col min-h-0 bg-slate-100 overflow-hidden select-text"
    >
      {/* Preview Toolbar */}
      <div className="flex items-center justify-between gap-2 px-4 py-2 border-b border-[var(--line-2)] bg-white shrink-0">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-0.5 border border-[var(--line-2)]/60">
            <button
              type="button"
              onClick={() => setDevice('desktop')}
              className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                device === 'desktop'
                  ? 'bg-white text-[var(--ink)] shadow-2xs'
                  : 'text-[var(--fg-3)] hover:text-[var(--ink)]'
              }`}
              title="Desktop preview"
            >
              <Monitor className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setDevice('mobile')}
              className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                device === 'mobile'
                  ? 'bg-white text-[var(--ink)] shadow-2xs'
                  : 'text-[var(--fg-3)] hover:text-[var(--ink)]'
              }`}
              title="Mobile preview"
            >
              <Smartphone className="w-3.5 h-3.5" />
            </button>
          </div>

          <span className="hidden sm:inline-block text-[11px] font-mono text-[var(--fg-3)] px-2 py-0.5 rounded bg-slate-100">
            /case-study/{caseStudy.slug}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setShowHidden((prev) => !prev)}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-semibold transition-colors cursor-pointer ${
            showHidden
              ? 'bg-amber-50 border-amber-300 text-amber-800'
              : 'bg-white border-[var(--line-2)] text-[var(--fg-2)] hover:text-[var(--ink)]'
          }`}
        >
          {showHidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
          <span>{showHidden ? 'Showing Hidden' : 'Show Hidden'}</span>
        </button>
      </div>

      {/* Scrollable Preview Stage */}
      <div className="flex-1 overflow-y-auto p-3 sm:p-4">
        <div
          className={`mx-auto bg-white shadow-sm border border-[var(--line-2)] overflow-hidden transition-all ${
            device === 'mobile' ? 'max-w-[390px] rounded-2xl' : 'w-full rounded-xl'
          }`}
        >
          <CaseStudySectionsPreview
            caseStudy={caseStudy}
            sections={sections}
            selectedSectionId={selectedSectionId}
            onSelectSection={onSelectSection}
            onInsertAt={onInsertAt}
            showHidden={showHidden}
            contentBlocks={contentBlocks}
          />
        </div>
      </div>
    </div>
  )
}
