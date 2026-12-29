'use client'

import React, { useEffect, useState } from 'react'
import { History, RotateCcw, Loader2, Layers } from 'lucide-react'
import { Drawer } from '@/components/ui/Drawer'
import { getCaseStudyRevisionsAction } from '@/app/(admin)/_actions/caseStudyActions'
import type { CaseStudyRevision } from '@/db/schema'

interface CaseStudyRevisionsDrawerProps {
  isOpen: boolean
  onClose: () => void
  caseStudyId: number
  onRestore: (revision: CaseStudyRevision) => void
}

export function CaseStudyRevisionsDrawer({
  isOpen,
  onClose,
  caseStudyId,
  onRestore,
}: CaseStudyRevisionsDrawerProps) {
  const [revisions, setRevisions] = useState<CaseStudyRevision[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!isOpen) return
    let active = true
    setIsLoading(true)
    setError(null)
    getCaseStudyRevisionsAction(caseStudyId)
      .then((res) => {
        if (!active) return
        if (res.success) {
          setRevisions(res.data)
        } else {
          setError(res.error || 'Failed to load revisions.')
        }
      })
      .catch(() => {
        if (active) setError('Failed to load revisions.')
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })
    return () => {
      active = false
    }
  }, [isOpen, caseStudyId])

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      title="Revision History"
    >
      <div className="space-y-3">
        {isLoading ? (
          <div className="flex items-center justify-center py-12 text-xs text-[var(--fg-3)] gap-2">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Loading revisions...</span>
          </div>
        ) : error ? (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
            {error}
          </div>
        ) : revisions.length === 0 ? (
          <div className="text-center py-12 space-y-2">
            <History className="w-7 h-7 text-[var(--dim)] mx-auto" />
            <p className="text-xs font-semibold text-[var(--ink)]">No revisions yet</p>
            <p className="text-[11px] text-[var(--fg-3)]">
              A snapshot is saved automatically every time you click Save Draft or Publish.
            </p>
          </div>
        ) : (
          revisions.map((rev, idx) => {
            const sectionCount = Array.isArray(rev.sections) ? rev.sections.length : 0
            return (
              <div
                key={rev.id}
                className="p-3.5 rounded-xl border border-[var(--line-2)] bg-white space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold uppercase border ${
                          rev.status === 'published'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-amber-50 text-amber-700 border-amber-200'
                        }`}
                      >
                        {rev.status}
                      </span>
                      {idx === 0 && (
                        <span className="text-[10px] font-mono text-[var(--fg-3)]">Latest</span>
                      )}
                    </div>
                    <p className="text-xs font-bold text-[var(--ink)] truncate mt-1">
                      {rev.title}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      onRestore(rev)
                      onClose()
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--line-2)] bg-slate-50 hover:bg-[var(--ink)] hover:text-white text-[11px] font-semibold text-[var(--ink)] transition-colors cursor-pointer shrink-0"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Restore</span>
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono text-[var(--fg-3)]">
                  <span>{new Date(rev.createdAt).toLocaleString()}</span>
                  <span className="inline-flex items-center gap-1">
                    <Layers className="w-3 h-3" />
                    {sectionCount} sections
                  </span>
                  {rev.changeSummary && <span>· {rev.changeSummary}</span>}
                  {rev.authorName && <span>· {rev.authorName}</span>}
                </div>
              </div>
            )
          })
        )}
      </div>
    </Drawer>
  )
}
