'use client'

import React, { useState } from 'react'
import {
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Search,
  Check,
  ArrowRight,
  ExternalLink,
  Sliders,
  Image as ImageIcon,
} from 'lucide-react'
import { applyAiMetaAction } from '@/app/(admin)/_actions/aiSeoActions'
import type { MetaAuditItem } from '../types'

interface MetaOptimizerTabProps {
  items: MetaAuditItem[]
  siteUrl?: string
  onRefresh: () => void
}

export const MetaOptimizerTab: React.FC<MetaOptimizerTabProps> = ({ items, siteUrl, onRefresh }) => {
  const [searchTerm, setSearchTerm] = useState('')
  const [filterMode, setFilterMode] = useState<'all' | 'needs_attention' | 'optimal'>('all')
  const [applyingRoute, setApplyingRoute] = useState<string | null>(null)
  const [successRoute, setSuccessRoute] = useState<string | null>(null)

  const activeBaseUrl = siteUrl || (typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000')

  const filtered = items.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.routePath.toLowerCase().includes(searchTerm.toLowerCase())

    const needsAttention =
      item.metaTitleStatus !== 'optimal' || item.metaDescStatus !== 'optimal'

    if (filterMode === 'needs_attention') return matchesSearch && needsAttention
    if (filterMode === 'optimal') return matchesSearch && !needsAttention
    return matchesSearch
  })

  const optimalCount = items.filter(
    (i) => i.metaTitleStatus === 'optimal' && i.metaDescStatus === 'optimal'
  ).length
  const needsAttentionCount = items.length - optimalCount

  const handleApplySuggestion = async (item: MetaAuditItem) => {
    if (!item.suggestedTitle && !item.suggestedDescription) return

    setApplyingRoute(item.routePath)
    try {
      const res = await applyAiMetaAction({
        routePath: item.routePath,
        metaTitle: item.suggestedTitle || item.metaTitle,
        metaDescription: item.suggestedDescription || item.metaDescription,
      })

      if (res.success) {
        setSuccessRoute(item.routePath)
        setTimeout(() => setSuccessRoute(null), 3000)
        onRefresh()
      }
    } finally {
      setApplyingRoute(null)
    }
  }

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="p-6 rounded-2xl bg-white border border-[var(--line-2)] shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-ink">Autonomous Meta & SERP Snippet Optimizer</h2>
            <span className="px-2 py-0.5 rounded-full text-2xs font-mono font-bold bg-amber-100 text-amber-800">
              {needsAttentionCount} Needs Optimization
            </span>
          </div>
          <p className="text-xs text-fg-2 max-w-2xl leading-relaxed">
            Ensure high search engine CTR and AI summary fidelity. Audits meta title lengths (30–65 chars) and description lengths (110–165 chars) to prevent Google pixel truncation.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="px-4 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{optimalCount} Snippets Optimal</span>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-fg-3" />
            <input
              type="text"
              placeholder="Search page or route..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-[var(--line-2)] bg-white text-ink placeholder:text-[var(--dim)]"
            />
          </div>
          <select
            value={filterMode}
            onChange={(e) => setFilterMode(e.target.value as any)}
            className="px-2.5 py-1.5 text-xs rounded-xl border border-[var(--line-2)] bg-white text-ink"
          >
            <option value="all">All Content ({items.length})</option>
            <option value="needs_attention">Needs Attention ({needsAttentionCount})</option>
            <option value="optimal">Optimal Snippets ({optimalCount})</option>
          </select>
        </div>
      </div>

      {/* Audit List */}
      <div className="space-y-4">
        {filtered.map((item) => (
          <div
            key={item.routePath}
            className="p-5 rounded-2xl bg-white border border-[var(--line-2)] shadow-xs space-y-4"
          >
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-[var(--line-2)]/60 pb-3">
              <div>
                <div className="font-semibold text-ink text-sm">{item.title}</div>
                <div className="text-2xs font-mono text-fg-3 flex items-center gap-1.5 mt-0.5">
                  <span className="px-1.5 py-0.2 rounded bg-slate-100 text-fg-2">{item.category}</span>
                  <span>{item.routePath}</span>
                </div>
              </div>

              {item.ogImage && (
                <div className="flex items-center gap-1 text-2xs font-mono text-fg-3 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-200">
                  <ImageIcon className="w-3.5 h-3.5 text-fg-2" />
                  <span>OG Image Linked</span>
                </div>
              )}
            </div>

            {/* Google SERP Live Simulation */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1 text-xs">
              <div className="flex items-center gap-2 text-2xs text-fg-3 font-mono flex-wrap">
                <span>{activeBaseUrl}{item.routePath}</span>
                <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-200/80 text-fg-2 font-mono" title="Global token: {{site_url}}">
                  &#123;&#123;site_url&#125;&#125;
                </span>
              </div>
              <div className="text-blue-700 font-medium text-sm hover:underline cursor-pointer">
                {item.metaTitle || item.title}
              </div>
              <div className="text-fg-2 text-xs leading-relaxed">
                {item.metaDescription || 'No meta description provided. Google will auto-extract arbitrary page copy.'}
              </div>
            </div>

            {/* Length Gauges */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              {/* Title Gauge */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-2xs font-mono">
                  <span className="text-fg-3">Meta Title Length</span>
                  <span
                    className={`font-bold ${
                      item.metaTitleStatus === 'optimal'
                        ? 'text-emerald-700'
                        : 'text-amber-700'
                    }`}
                  >
                    {item.metaTitleLength} / 60 chars ({item.metaTitleStatus.replace('_', ' ')})
                  </span>
                </div>
                <div className="w-full bg-slate-200/60 rounded-full h-1.5 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      item.metaTitleStatus === 'optimal' ? 'bg-emerald-500' : 'bg-amber-500'
                    }`}
                    style={{ width: `${Math.min(100, (item.metaTitleLength / 60) * 100)}%` }}
                  />
                </div>
              </div>

              {/* Desc Gauge */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-2xs font-mono">
                  <span className="text-fg-3">Meta Description Length</span>
                  <span
                    className={`font-bold ${
                      item.metaDescStatus === 'optimal'
                        ? 'text-emerald-700'
                        : 'text-amber-700'
                    }`}
                  >
                    {item.metaDescriptionLength} / 160 chars ({item.metaDescStatus.replace('_', ' ')})
                  </span>
                </div>
                <div className="w-full bg-slate-200/60 rounded-full h-1.5 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      item.metaDescStatus === 'optimal' ? 'bg-emerald-500' : 'bg-amber-500'
                    }`}
                    style={{ width: `${Math.min(100, (item.metaDescriptionLength / 160) * 100)}%` }}
                  />
                </div>
              </div>
            </div>

            {/* AI Suggestion Box */}
            {(item.suggestedTitle || item.suggestedDescription) && (
              <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900">
                    <Sparkles className="w-3.5 h-3.5 text-amber-700" />
                    <span>AI Optimization Suggestion</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleApplySuggestion(item)}
                    disabled={applyingRoute === item.routePath}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-yellow text-ink hover:bg-[#fff945] transition-all shadow-xs cursor-pointer select-none active:scale-95 disabled:opacity-50"
                  >
                    {applyingRoute === item.routePath ? (
                      'Applying...'
                    ) : successRoute === item.routePath ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-800" /> Applied!
                      </>
                    ) : (
                      'Apply AI Suggestion'
                    )}
                  </button>
                </div>

                <div className="space-y-1.5 text-xs text-amber-950 font-mono">
                  {item.suggestedTitle && (
                    <div>
                      <span className="text-2xs text-amber-800 uppercase font-semibold">Title: </span>
                      <span>{item.suggestedTitle}</span>
                    </div>
                  )}
                  {item.suggestedDescription && (
                    <div>
                      <span className="text-2xs text-amber-800 uppercase font-semibold">Description: </span>
                      <span>{item.suggestedDescription}</span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
