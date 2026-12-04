'use client'

import React from 'react'
import { ExternalLink, Check, AlertTriangle, Trash2 } from 'lucide-react'

interface FormDetailHeaderProps {
  isNew: boolean
  name: string
  slug: string
  status: string
  route: string
  duplicateKeysCount: number
  isSaving: boolean
  onSave: () => void
  onDelete?: () => void
}

export function FormDetailHeader({
  isNew,
  name,
  slug,
  status,
  route,
  duplicateKeysCount,
  isSaving,
  onSave,
  onDelete,
}: FormDetailHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-3 border-b border-[var(--line-2)]">
      <div className="space-y-1">
        <div className="flex items-center gap-2.5 flex-wrap">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--ink)]">
            {isNew ? 'Create New Form' : name}
          </h1>
          <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-slate-100 text-[var(--ink)] font-semibold border border-slate-200">
            {slug}
          </span>
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>{status}</span>
          </span>
        </div>

        <p className="text-xs text-[var(--fg-2)]">
          Manage public endpoint <span className="font-mono text-blue-700">{route}</span>, 2 default email templates, and automated notification webhooks.
        </p>
      </div>

      <div className="flex items-center gap-2 self-start sm:self-auto">
        {route && route !== '#' && (
          <a
            href={route}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--line-2)] hover:bg-slate-50 text-xs font-semibold text-[var(--ink)] transition-colors cursor-pointer"
            title="Open live public page"
          >
            <span>Live Page</span>
            <ExternalLink className="w-3.5 h-3.5 text-[var(--dim)]" />
          </a>
        )}

        {!isNew && onDelete && (
          <button
            type="button"
            onClick={onDelete}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-rose-200 hover:bg-rose-50 text-xs font-semibold text-rose-600 transition-colors cursor-pointer"
            title="Delete this form"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Delete</span>
          </button>
        )}

        <button
          type="button"
          onClick={onSave}
          disabled={isSaving}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-white font-bold text-xs transition-colors cursor-pointer shadow-xs disabled:opacity-50 ${
            duplicateKeysCount > 0
              ? 'bg-[#c2410c] hover:bg-[#9a3412]'
              : 'bg-[var(--ink)] hover:bg-blue-950'
          }`}
          title={
            duplicateKeysCount > 0
              ? 'Resolve duplicate identifier keys before saving'
              : 'Save Changes'
          }
        >
          {duplicateKeysCount > 0 ? (
            <AlertTriangle className="w-3.5 h-3.5 text-white" />
          ) : isSaving ? (
            <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <Check className="w-3.5 h-3.5 text-[var(--yellow)]" />
          )}
          <span>
            {duplicateKeysCount > 0
              ? 'Resolve Duplicates'
              : isSaving
                ? 'Saving...'
                : 'Save Changes'}
          </span>
        </button>
      </div>
    </div>
  )
}
