'use client'

import React from 'react'
import Link from 'next/link'
import { Check, AlertCircle, AlertTriangle } from 'lucide-react'

export interface BlogEditorBannersProps {
  saveSuccess: boolean
  saveError: string | null
  slug: string
  status: 'draft' | 'published' | 'scheduled'
  isScheduled: boolean
  previewUuid?: string | null
  importNotices: string[]
  onDismissImportNotices: () => void
  toastFeedback: { type: 'success' | 'error'; message: string } | null
  onDismissToast: () => void
}

export const BlogEditorBanners: React.FC<BlogEditorBannersProps> = ({
  saveSuccess,
  saveError,
  slug,
  status,
  isScheduled,
  previewUuid,
  importNotices,
  onDismissImportNotices,
  toastFeedback,
  onDismissToast,
}) => {
  return (
    <>
      {saveSuccess && (
        <div className="bg-emerald-50 border-b border-emerald-200 px-4 py-2 text-xs font-medium text-emerald-800 flex items-center justify-between animate-in fade-in duration-150">
          <div className="flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-600" />
            <span>
              {isScheduled
                ? 'Article scheduled successfully!'
                : status === 'draft'
                ? 'Draft saved successfully!'
                : 'Article saved and published to live site!'}
            </span>
          </div>
          {status === 'published' && !isScheduled && slug ? (
            <Link
              href={`/post/${slug}`}
              target="_blank"
              className="underline font-semibold hover:text-emerald-900"
            >
              View on live site →
            </Link>
          ) : previewUuid ? (
            <Link
              href={`/blog/preview/${previewUuid}`}
              target="_blank"
              className="underline font-semibold hover:text-emerald-900"
            >
              Open secret preview →
            </Link>
          ) : null}
        </div>
      )}

      {saveError && (
        <div className="bg-rose-50 border-b border-rose-200 px-4 py-2 text-xs font-medium text-rose-800 flex items-center gap-2 animate-in fade-in duration-150">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{saveError}</span>
        </div>
      )}

      {importNotices.length > 0 && (
        <div className="bg-amber-50 border-b border-amber-300 px-4 py-2.5 text-xs text-amber-950 flex items-start justify-between gap-3 animate-in fade-in duration-150">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-bold text-amber-900">
                Article imported as Draft with {importNotices.length} notice
                {importNotices.length > 1 ? 's' : ''}:
              </p>
              <ul className="list-disc pl-4 space-y-0.5 text-[11.5px] text-amber-900">
                {importNotices.map((notice, idx) => (
                  <li key={idx}>{notice}</li>
                ))}
              </ul>
            </div>
          </div>
          <button
            type="button"
            onClick={onDismissImportNotices}
            className="text-xs font-semibold text-amber-800 hover:text-amber-950 shrink-0 cursor-pointer px-1.5 py-0.5"
          >
            Dismiss ✕
          </button>
        </div>
      )}

      {toastFeedback && (
        <div
          className={`px-4 py-2 text-xs font-semibold flex items-center justify-between border-b animate-in fade-in duration-150 ${
            toastFeedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          <div className="flex items-center gap-2">
            {toastFeedback.type === 'success' ? (
              <Check className="w-4 h-4 text-emerald-600" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-600" />
            )}
            <span>{toastFeedback.message}</span>
          </div>
          <button
            type="button"
            onClick={onDismissToast}
            className="text-xs opacity-70 hover:opacity-100 cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}
    </>
  )
}
