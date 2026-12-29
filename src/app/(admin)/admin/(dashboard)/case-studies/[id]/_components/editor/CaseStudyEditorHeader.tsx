'use client'

import React from 'react'
import Link from 'next/link'
import {
  X,
  Columns,
  FileText,
  Eye,
  ExternalLink,
  Save,
  Check,
  Loader2,
  History,
} from 'lucide-react'
import type { CaseStudyStatus } from '../../../_components/types'

export interface CaseStudyEditorHeaderProps {
  title: string
  onTitleChange: (val: string) => void
  slug: string
  uuid?: string | null
  status: CaseStudyStatus
  isDirty: boolean
  isSaving: boolean
  lastSavedText?: string
  viewMode: 'split' | 'editor' | 'preview'
  setViewMode: (mode: 'split' | 'editor' | 'preview') => void
  onOpenRevisions?: () => void
  onSave: (targetStatus: CaseStudyStatus) => void
}

export const CaseStudyEditorHeader: React.FC<CaseStudyEditorHeaderProps> = ({
  title,
  onTitleChange,
  slug,
  uuid,
  status,
  isDirty,
  isSaving,
  lastSavedText,
  viewMode,
  setViewMode,
  onOpenRevisions,
  onSave,
}) => {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line-2)] bg-slate-50/90 px-4 py-2.5 shrink-0">
      {/* Left: Back/Close + Title + Status + Save State */}
      <div className="flex items-center gap-3 min-w-0">
        <Link
          href="/admin/case-studies"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--line-2)] bg-white text-xs font-semibold text-[var(--fg-2)] hover:text-[var(--ink)] hover:bg-slate-50 transition-colors shadow-2xs"
          title="Back to Case Studies"
        >
          <X className="w-3.5 h-3.5" />
          <span>Close</span>
        </Link>

        <div className="h-4 w-px bg-[var(--line-2)]" />

        <div className="flex items-center gap-2 min-w-0">
          <input
            type="text"
            value={title}
            onChange={(e) => onTitleChange(e.target.value)}
            placeholder="Untitled Case Study"
            className="text-xs font-bold text-[var(--ink)] truncate max-w-[180px] sm:max-w-[280px] bg-transparent hover:bg-white focus:bg-white px-2 py-1 rounded-lg border border-transparent hover:border-[var(--line-2)] focus:border-[var(--yellow)] focus:outline-none transition-colors"
            title="Click to edit case study title"
          />

          <span
            className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider shrink-0 border ${
              status === 'published'
                ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                : status === 'archived'
                  ? 'bg-slate-100 text-slate-700 border-slate-300'
                  : 'bg-amber-100 text-amber-800 border-amber-300'
            }`}
          >
            {status}
          </span>

          {isSaving ? (
            <span className="flex items-center gap-1 text-[11px] font-medium text-blue-700 bg-blue-50 border border-blue-200/80 px-2 py-0.5 rounded-full">
              <Loader2 className="w-3 h-3 animate-spin" />
              Saving...
            </span>
          ) : isDirty ? (
            <span className="flex items-center gap-1 text-[11px] font-medium text-amber-700 bg-amber-50 border border-amber-200/80 px-2 py-0.5 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
              Unsaved
            </span>
          ) : lastSavedText ? (
            <span className="hidden sm:flex items-center gap-1 text-[11px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-full">
              <Check className="w-3 h-3" />
              Saved {lastSavedText}
            </span>
          ) : null}
        </div>
      </div>

      {/* Center: View Mode Switcher */}
      <div className="flex items-center gap-1 rounded-xl bg-slate-200/70 p-1">
        {[
          { id: 'split' as const, label: 'Split', icon: Columns },
          { id: 'editor' as const, label: 'Editor', icon: FileText },
          { id: 'preview' as const, label: 'Preview', icon: Eye },
        ].map((mode) => {
          const Icon = mode.icon
          const active = viewMode === mode.id
          return (
            <button
              key={mode.id}
              type="button"
              onClick={() => setViewMode(mode.id)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                active
                  ? 'bg-white text-[var(--ink)] shadow-2xs'
                  : 'text-[var(--fg-3)] hover:text-[var(--ink)]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span className="hidden md:inline">{mode.label}</span>
            </button>
          )
        })}
      </div>

      {/* Right: External Links + Revisions + Save Draft / Publish */}
      <div className="flex items-center gap-2">
        {onOpenRevisions && (
          <button
            type="button"
            onClick={onOpenRevisions}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-[var(--line-2)] bg-white text-xs font-semibold text-[var(--fg-2)] hover:text-[var(--ink)] hover:bg-slate-50 transition-colors cursor-pointer"
            title="View Revision History"
          >
            <History className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">Revisions</span>
          </button>
        )}
        {uuid && (
          <a
            href={`/case-study/preview/${uuid}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-[var(--line-2)] bg-white text-xs font-semibold text-[var(--fg-2)] hover:text-[var(--ink)] hover:bg-slate-50 transition-colors"
            title="Open full-page secret preview"
          >
            <Eye className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">Preview</span>
          </a>
        )}

        {status === 'published' && (
          <a
            href={`/case-study/${slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-[var(--line-2)] bg-white text-xs font-semibold text-[var(--fg-2)] hover:text-[var(--ink)] hover:bg-slate-50 transition-colors"
            title="Open live published page"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">Live</span>
          </a>
        )}

        <button
          type="button"
          onClick={() => onSave('draft')}
          disabled={isSaving}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--line-2)] bg-white text-xs font-semibold text-[var(--ink)] hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
        >
          <Save className="w-3.5 h-3.5" />
          <span>Save Draft</span>
        </button>

        <button
          type="button"
          onClick={() => onSave('published')}
          disabled={isSaving}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[var(--ink)] text-white text-xs font-semibold hover:opacity-90 disabled:opacity-50 cursor-pointer"
        >
          {status === 'published' ? 'Update' : 'Publish'}
        </button>
      </div>
    </div>
  )
}
