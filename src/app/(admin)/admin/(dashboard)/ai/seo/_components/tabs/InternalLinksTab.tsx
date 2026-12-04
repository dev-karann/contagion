'use client'

import React, { useState } from 'react'
import {
  Link2,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Search,
  Filter,
  Plus,
} from 'lucide-react'
import { LinkInjectionModal } from '../modals/LinkInjectionModal'
import type { InternalLinkOpportunity } from '../types'

interface InternalLinksTabProps {
  opportunities: InternalLinkOpportunity[]
  onRefresh: () => void
}

export const InternalLinksTab: React.FC<InternalLinksTabProps> = ({
  opportunities,
  onRefresh,
}) => {
  const [selectedOpp, setSelectedOpp] = useState<InternalLinkOpportunity | null>(null)
  const [filterType, setFilterType] = useState<'all' | 'programme_cta' | 'cross_article' | 'session_booking'>('all')

  const filtered = opportunities.filter((o) => filterType === 'all' || o.opportunityType === filterType)

  const programmeCount = opportunities.filter((o) => o.opportunityType === 'programme_cta').length
  const crossArticleCount = opportunities.filter((o) => o.opportunityType === 'cross_article').length
  const sessionCount = opportunities.filter((o) => o.opportunityType === 'session_booking').length

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="p-6 rounded-2xl bg-white border border-[var(--line-2)] shadow-xs space-y-1">
        <div className="flex items-center gap-2">
          <h2 className="text-base font-bold text-ink">Semantic Internal Linking & Cannibalization Radar</h2>
          <span className="px-2 py-0.5 rounded-full text-2xs font-mono font-bold bg-blue-100 text-blue-800">
            {opportunities.length} Actionable Recommendations
          </span>
        </div>
        <p className="text-xs text-fg-2 max-w-3xl leading-relaxed">
          AI search engines and Google reward tightly linked topical clusters. Detect missing links between related Pune cohort articles and inject contextual anchor text without degrading editorial tone.
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 flex-wrap">
        <button
          onClick={() => setFilterType('all')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
            filterType === 'all'
              ? 'bg-ink text-white'
              : 'bg-white border border-[var(--line-2)] text-fg-2 hover:text-ink'
          }`}
        >
          All Recommendations ({opportunities.length})
        </button>
        <button
          onClick={() => setFilterType('programme_cta')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
            filterType === 'programme_cta'
              ? 'bg-ink text-white'
              : 'bg-white border border-[var(--line-2)] text-fg-2 hover:text-ink'
          }`}
        >
          Flagship Programme Links ({programmeCount})
        </button>
        <button
          onClick={() => setFilterType('cross_article')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
            filterType === 'cross_article'
              ? 'bg-ink text-white'
              : 'bg-white border border-[var(--line-2)] text-fg-2 hover:text-ink'
          }`}
        >
          Cross-Article Links ({crossArticleCount})
        </button>
        <button
          onClick={() => setFilterType('session_booking')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
            filterType === 'session_booking'
              ? 'bg-ink text-white'
              : 'bg-white border border-[var(--line-2)] text-fg-2 hover:text-ink'
          }`}
        >
          Saturday Walk-in Links ({sessionCount})
        </button>
      </div>

      {/* Opportunities Grid */}
      {filtered.length === 0 ? (
        <div className="p-8 text-center bg-white rounded-2xl border border-[var(--line-2)] space-y-2">
          <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
          <h3 className="font-bold text-ink text-sm">All Internal Links Synchronized!</h3>
          <p className="text-xs text-fg-2">Every article maintains active cross-links and programme CTAs.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((opp) => (
            <div
              key={opp.id}
              className="p-5 rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs hover:border-amber-300 transition-colors flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between text-2xs font-mono">
                  <span
                    className={`px-2 py-0.5 rounded-md font-bold ${
                      opp.opportunityType === 'programme_cta'
                        ? 'bg-amber-100 text-amber-900'
                        : opp.opportunityType === 'session_booking'
                        ? 'bg-purple-100 text-purple-900'
                        : 'bg-blue-100 text-blue-900'
                    }`}
                  >
                    {opp.opportunityType === 'programme_cta'
                      ? 'Flagship Programme CTA'
                      : opp.opportunityType === 'session_booking'
                      ? 'Walk-in Session Link'
                      : 'Cross-Article Reading'}
                  </span>
                  <span className="text-fg-3">/blog/{opp.sourceSlug}</span>
                </div>

                <div>
                  <div className="text-xs text-fg-3 font-mono">Source Article:</div>
                  <div className="font-semibold text-ink text-sm line-clamp-1">{opp.sourceTitle}</div>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5 text-xs">
                  <div className="flex items-center gap-1.5 text-blue-link font-medium">
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                    <span>Link Target: {opp.targetTitle}</span>
                  </div>
                  <div className="text-2xs text-fg-3 font-mono">
                    Destination: <span className="text-ink font-semibold">{opp.targetUrl}</span>
                  </div>
                  <div className="text-2xs text-fg-2 pt-1">
                    Recommended Anchor: <span className="font-semibold text-ink underline">&ldquo;{opp.recommendedAnchorText}&rdquo;</span>
                  </div>
                </div>

                <p className="text-2xs text-fg-2 leading-relaxed">{opp.reason}</p>
              </div>

              <div className="pt-2 border-t border-[var(--line-2)]/60 flex items-center justify-between">
                <span className="text-2xs font-mono text-fg-3">1-Click Insertion</span>
                <button
                  type="button"
                  onClick={() => setSelectedOpp(opp)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-yellow text-ink hover:bg-[#fff945] transition-all shadow-xs cursor-pointer select-none active:scale-95"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Inject Link</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedOpp && (
        <LinkInjectionModal
          isOpen={Boolean(selectedOpp)}
          onClose={() => setSelectedOpp(null)}
          opportunity={selectedOpp}
          onInjected={onRefresh}
        />
      )}
    </div>
  )
}
