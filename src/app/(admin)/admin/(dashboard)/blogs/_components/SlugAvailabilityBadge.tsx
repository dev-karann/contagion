'use client'

import React, { useEffect, useRef, useState } from 'react'
import { AlertTriangle, CheckCircle2, Loader2, Unlock } from 'lucide-react'
import {
  checkBlogSlugAvailabilityAction,
  type SlugAvailabilityResult,
} from '@/app/(admin)/_actions/blogImportActions'

export interface SlugAvailabilityBadgeProps {
  slug: string
  excludePostId?: number
  isLocked?: boolean
  onUnlockAndEdit?: () => void
  onSuggestedSlugClick?: (suggestedSlug: string) => void
  onAvailabilityChange?: (result: SlugAvailabilityResult | null) => void
  className?: string
}

export function SlugAvailabilityBadge({
  slug,
  excludePostId,
  isLocked = false,
  onUnlockAndEdit,
  onSuggestedSlugClick,
  onAvailabilityChange,
  className = '',
}: SlugAvailabilityBadgeProps) {
  const [checking, setChecking] = useState(false)
  const [result, setResult] = useState<SlugAvailabilityResult | null>(null)
  const requestIdRef = useRef(0)

  useEffect(() => {
    const trimmed = slug.trim()
    if (!trimmed) {
      setResult(null)
      setChecking(false)
      onAvailabilityChange?.(null)
      return
    }

    const reqId = ++requestIdRef.current
    setChecking(true)

    const timer = setTimeout(async () => {
      const res = await checkBlogSlugAvailabilityAction(trimmed, excludePostId)
      if (requestIdRef.current !== reqId) return
      setResult(res)
      setChecking(false)
      onAvailabilityChange?.(res)
    }, 280)

    return () => clearTimeout(timer)
  }, [slug, excludePostId])

  if (!slug.trim()) return null

  if (checking) {
    return (
      <div className={`flex items-center gap-1.5 text-[11px] text-fg-3 font-medium ${className}`}>
        <Loader2 className="w-3 h-3 animate-spin text-fg-3 shrink-0" />
        <span>Checking URL availability...</span>
      </div>
    )
  }

  if (!result || !result.success) return null

  if (result.available) {
    return (
      <div className={`flex items-center gap-1.5 text-[11px] text-emerald-700 font-medium ${className}`}>
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-600" />
        <span>
          Available: <code className="font-mono">/blog/{result.normalizedSlug}</code>
        </span>
      </div>
    )
  }

  if (result.conflictPost) {
    const statusLabel =
      result.conflictPost.status === 'trash' ? 'in Trash' : result.conflictPost.status

    return (
      <div
        className={`rounded-xl border border-amber-300 bg-amber-50/90 px-3 py-2 text-[11px] text-amber-900 space-y-1.5 ${className}`}
      >
        <div className="flex items-start gap-1.5 leading-snug">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold">Slug already exists</span> on{' '}
            <span className="font-semibold">&ldquo;{result.conflictPost.title}&rdquo;</span>{' '}
            <span className="text-amber-700">({statusLabel})</span>.
            {result.conflictPost.status === 'trash' && (
              <span className="block text-[10.5px] text-amber-800 mt-0.5">
                Tip: Trashed articles keep their slug until permanently deleted from Trash.
              </span>
            )}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          {result.suggestedSlug && onSuggestedSlugClick && (
            <button
              type="button"
              onClick={() => onSuggestedSlugClick(result.suggestedSlug!)}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white border border-amber-300 hover:border-amber-500 text-amber-950 font-mono font-semibold text-[10.5px] transition-colors cursor-pointer"
            >
              Use /{result.suggestedSlug}
            </button>
          )}
          {isLocked && onUnlockAndEdit && (
            <button
              type="button"
              onClick={onUnlockAndEdit}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-ink text-white hover:bg-ink/90 font-medium text-[10.5px] transition-colors cursor-pointer"
            >
              <Unlock className="w-2.5 h-2.5" />
              Change slug
            </button>
          )}
        </div>
      </div>
    )
  }

  if (result.error) {
    return (
      <div className={`flex items-center gap-1.5 text-[11px] text-amber-700 font-medium ${className}`}>
        <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-amber-600" />
        <span>{result.error}</span>
      </div>
    )
  }

  return null
}
