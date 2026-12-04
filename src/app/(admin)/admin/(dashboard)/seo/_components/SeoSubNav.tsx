'use client'

import React, { useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Globe, RotateCw } from 'lucide-react'

interface SeoSubNavProps {
  title?: string
  description?: string
  stats?: {
    totalPages?: number
    activeSchemas?: number
    activeScripts?: number
  }
}

/**
 * Clean Top Header for SEO Suite pages without redundant tab bars
 */
export function SeoSubNav({
  title = 'SEO, AEO & Tracking Control Center',
  description = 'Manage search metadata, AI answer engine citations, multiple JSON-LD schemas, and code placement across Header, Body, and Footer.',
}: SeoSubNavProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  const handleRefresh = () => {
    startTransition(() => {
      router.refresh()
    })
  }

  return (
    <div className="font-sans">
      {/* Header & Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-[var(--line-2)]/50">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[var(--dim)] mb-1">
            <Globe className="w-3.5 h-3.5 text-ink" />
            <span>Growth & Search Engine Optimization</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-ink tracking-tight">
            {title}
          </h1>
          <p className="text-xs sm:text-sm text-[var(--fg-2)] mt-1 max-w-3xl leading-relaxed">
            {description}
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={isPending}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white border border-[var(--line-2)] text-[var(--fg-2)] hover:text-ink hover:bg-slate-50 transition-colors shadow-2xs disabled:opacity-50 cursor-pointer"
            title="Refresh latest SEO data"
          >
            <RotateCw className={`w-3.5 h-3.5 ${isPending ? 'animate-spin text-ink' : ''}`} />
            <span>{isPending ? 'Refreshing...' : 'Refresh Data'}</span>
          </button>
        </div>
      </div>
    </div>
  )
}

export default SeoSubNav
