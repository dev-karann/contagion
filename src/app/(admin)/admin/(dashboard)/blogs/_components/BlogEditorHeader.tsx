'use client'

import React from 'react'
import Link from 'next/link'
import {
  X,
  Columns,
  FileText,
  Eye,
  PanelRight,
  Sparkles,
  ExternalLink,
  Save,
  Check,
  Sliders,
  History,
} from 'lucide-react'
import { type BlogPost } from '@/db/schema'
import { isBlogScheduled } from './types'

export interface BlogEditorHeaderProps {
  title: string
  onTitleChange?: (val: string) => void
  slug: string
  status: 'draft' | 'published' | 'scheduled'
  publishedDateIso?: string
  publishedTimeIst?: string
  isDirty: boolean
  isSaving: boolean
  viewMode: 'split' | 'editor' | 'preview'
  setViewMode: (mode: 'split' | 'editor' | 'preview') => void
  showPreviewSidebars: boolean
  setShowPreviewSidebars: (val: boolean) => void
  onCancelClick: () => void
  onOpenImport: () => void
  onOpenDesignSystem?: () => void
  onOpenRevisions?: () => void
  revisionsCount?: number
  autoSaveStatus?: 'saved' | 'saving' | 'unsaved' | 'idle'
  lastAutoSavedText?: string
  lastSavedText?: string
  onSave: (targetStatus: 'draft' | 'published' | 'scheduled') => void
  initialPost?: BlogPost | null
}

export const BlogEditorHeader: React.FC<BlogEditorHeaderProps> = ({
  title,
  onTitleChange,
  slug,
  status,
  publishedDateIso,
  publishedTimeIst,
  isDirty,
  isSaving,
  viewMode,
  setViewMode,
  showPreviewSidebars,
  setShowPreviewSidebars,
  onCancelClick,
  onOpenImport,
  onOpenDesignSystem,
  onOpenRevisions,
  revisionsCount,
  autoSaveStatus,
  lastAutoSavedText,
  lastSavedText,
  onSave,
  initialPost,
}) => {
  const isScheduled = isBlogScheduled(status, publishedDateIso, publishedTimeIst)

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line-2)] bg-slate-50/90 px-4 py-2.5 shrink-0">
      {/* Left: Cancel Button + Article Title + Status Badge */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onCancelClick}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--line-2)] bg-white text-xs font-semibold text-fg-2 hover:text-rose-600 hover:border-rose-300 hover:bg-rose-50/50 transition-colors cursor-pointer shadow-3xs active:scale-[0.98]"
          title="Cancel and close tab"
        >
          <X className="w-3.5 h-3.5" />
          <span>Cancel</span>
        </button>

        <div className="h-4 w-px bg-[var(--line-2)]" />

        <div className="flex items-center gap-2 truncate">
          <input
            type="text"
            value={title}
            onChange={(e) => onTitleChange?.(e.target.value)}
            placeholder="Untitled Article"
            className="text-xs font-bold text-ink truncate max-w-[180px] sm:max-w-[320px] bg-transparent hover:bg-white focus:bg-white px-2 py-1 rounded-lg border border-transparent hover:border-[var(--line-2)] focus:border-yellow focus:outline-none transition-colors"
            title="Click to edit article title"
          />
          {isScheduled ? (
            <span className="rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider shrink-0 bg-purple-100 text-purple-800 border border-purple-300">
              Scheduled
            </span>
          ) : status === 'published' ? (
            <span className="rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider shrink-0 bg-emerald-100 text-emerald-800 border border-emerald-300">
              Published
            </span>
          ) : (
            <span className="rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider shrink-0 bg-amber-100 text-amber-800 border border-amber-300">
              Draft
            </span>
          )}
          {autoSaveStatus === 'saving' || isSaving ? (
            <span className="flex items-center gap-1 text-[11px] font-medium text-blue-700 bg-blue-50 border border-blue-200/80 px-2 py-0.5 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-spin" />
              {isSaving ? 'Saving...' : 'Auto-saving...'}
            </span>
          ) : isDirty ? (
            <span className="flex items-center gap-1 text-[11px] font-medium text-amber-700 bg-amber-50 border border-amber-200/80 px-2 py-0.5 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
              Unsaved
            </span>
          ) : lastSavedText || lastAutoSavedText ? (
            <span className="hidden md:flex items-center gap-1 text-[11px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-full font-mono">
              <Check className="w-3 h-3 text-emerald-600" />
              {lastSavedText || lastAutoSavedText}
            </span>
          ) : null}
        </div>
      </div>

      {/* Center: Prominent View Mode Tabs + Live Preview Sidebars Toggle */}
      <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-[var(--line-2)] shadow-2xs">
        <button
          type="button"
          onClick={() => setViewMode('split')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
            viewMode === 'split'
              ? 'bg-ink text-white shadow-2xs'
              : 'text-fg-2 hover:text-ink hover:bg-slate-50'
          }`}
          title="Side by side split view"
        >
          <Columns className="w-3.5 h-3.5" />
          <span>Split View</span>
        </button>

        <button
          type="button"
          onClick={() => setViewMode('editor')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
            viewMode === 'editor'
              ? 'bg-ink text-white shadow-2xs'
              : 'text-fg-2 hover:text-ink hover:bg-slate-50'
          }`}
          title="Full-width markdown editing"
        >
          <FileText className="w-3.5 h-3.5" />
          <span>Write Mode</span>
        </button>

        <button
          type="button"
          onClick={() => setViewMode('preview')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
            viewMode === 'preview'
              ? 'bg-ink text-white shadow-2xs'
              : 'text-fg-2 hover:text-ink hover:bg-slate-50'
          }`}
          title="Full reading preview"
        >
          <Eye className="w-3.5 h-3.5" />
          <span>Live Preview</span>
        </button>

        {viewMode !== 'editor' && (
          <button
            type="button"
            onClick={() => setShowPreviewSidebars(!showPreviewSidebars)}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ml-1 ${
              showPreviewSidebars
                ? 'border-ink bg-slate-100 text-ink font-semibold'
                : 'border-transparent text-slate-500 hover:text-ink'
            }`}
            title="Toggle Left TOC and Right sidebars in preview"
          >
            <PanelRight className="w-3.5 h-3.5" />
            <span className="text-[11px]">{showPreviewSidebars ? 'Hide Sidebars' : 'Show Sidebars'}</span>
          </button>
        )}
      </div>

      {/* Right Actions: Design System, 1-Click Import, View Live, Save Draft, Publish */}
      <div className="flex items-center gap-2 shrink-0">
        {onOpenRevisions && (
          <button
            type="button"
            onClick={onOpenRevisions}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--line-2)] bg-white px-2.5 py-1.5 text-xs font-semibold text-ink shadow-2xs hover:bg-slate-50 transition-colors cursor-pointer"
            title="View article revision history and restore previous versions"
          >
            <History className="w-3.5 h-3.5 text-purple-600" />
            <span className="hidden sm:inline">Revisions</span>
            {revisionsCount !== undefined && revisionsCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-slate-100 font-mono text-[10px] text-fg-2">
                {revisionsCount}
              </span>
            )}
          </button>
        )}

        <button
          type="button"
          onClick={onOpenDesignSystem}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--line-2)] bg-white px-2.5 py-1.5 text-xs font-semibold text-ink shadow-2xs hover:bg-slate-50 transition-colors cursor-pointer"
          title="Configure Blog Design System & Typography"
        >
          <Sliders className="w-3.5 h-3.5 text-blue-600" />
          <span className="hidden sm:inline">Design System</span>
        </button>

        <button
          type="button"
          onClick={onOpenImport}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--line-2)] bg-white px-2.5 py-1.5 text-xs font-semibold text-ink shadow-2xs hover:bg-slate-50 transition-colors cursor-pointer"
          title="1-Click AI Import (replaces current article with pasted JSON or Markdown)"
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-500" />
          <span>1-Click AI Import</span>
        </button>

        {initialPost?.uuid && (
          <Link
            href={`/blog/preview/${initialPost.uuid}`}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-amber-300/80 bg-amber-50/70 text-xs font-semibold text-amber-900 hover:bg-amber-100 transition-colors shadow-3xs"
            title="Open secret draft preview link (shareable before publish)"
          >
            <Eye className="w-3.5 h-3.5 text-amber-600" />
            <span>Draft Preview</span>
          </Link>
        )}

        {slug && status === 'published' && !isScheduled && (
          <Link
            href={`/post/${slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden lg:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-[var(--line-2)] bg-white text-xs font-semibold text-fg-2 hover:text-ink transition-colors"
            title="Open article on live public website"
          >
            <span>Live Site</span>
            <ExternalLink className="w-3 h-3 text-blue-link" />
          </Link>
        )}

        <button
          type="button"
          onClick={() => onSave('draft')}
          disabled={isSaving}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--line-2)] bg-white px-3 py-1.5 text-xs font-semibold text-ink shadow-2xs hover:bg-slate-50 disabled:opacity-50 transition-colors cursor-pointer"
        >
          <Save className="w-3.5 h-3.5 text-slate-500" />
          <span>{isSaving && status === 'draft' ? 'Saving...' : 'Save Draft'}</span>
        </button>

        <button
          type="button"
          onClick={() => onSave(isScheduled ? 'scheduled' : 'published')}
          disabled={isSaving}
          className="inline-flex items-center gap-1.5 rounded-xl bg-yellow border border-yellow px-4 py-1.5 text-xs font-bold text-ink shadow-2xs hover:opacity-90 disabled:opacity-50 transition-opacity cursor-pointer"
        >
          <Check className="w-3.5 h-3.5" />
          <span>
            {isSaving
              ? isScheduled
                ? 'Scheduling...'
                : 'Publishing...'
              : isScheduled
              ? 'Schedule'
              : 'Publish'}
          </span>
        </button>
      </div>
    </div>
  )
}
