'use client'

import React, { useState } from 'react'
import { X, Link2, ArrowRight, Sparkles, Check, AlertCircle } from 'lucide-react'
import { injectInternalLinkAction } from '@/app/(admin)/_actions/aiSeoActions'
import type { InternalLinkOpportunity } from '../types'

interface LinkInjectionModalProps {
  isOpen: boolean
  onClose: () => void
  opportunity: InternalLinkOpportunity | null
  onInjected: () => void
}

export const LinkInjectionModal: React.FC<LinkInjectionModalProps> = ({
  isOpen,
  onClose,
  opportunity,
  onInjected,
}) => {
  const [anchorText, setAnchorText] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  React.useEffect(() => {
    if (opportunity) {
      setAnchorText(opportunity.recommendedAnchorText)
      setError(null)
    }
  }, [opportunity])

  if (!isOpen || !opportunity) return null

  const handleInject = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await injectInternalLinkAction({
        sourceSlug: opportunity.sourceSlug,
        anchorText: anchorText.trim() || opportunity.recommendedAnchorText,
        targetUrl: opportunity.targetUrl,
      })

      if (res.success) {
        onInjected()
        onClose()
      } else {
        setError(res.error || 'Failed to inject link.')
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl max-w-lg w-full border border-[var(--line-2)] shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-5 border-b border-[var(--line-2)] flex items-center justify-between bg-slate-50/70">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-700 shrink-0">
              <Link2 className="w-5 h-5 text-blue-700" />
            </div>
            <div>
              <h3 className="font-bold text-ink text-base">Inject Contextual Internal Link</h3>
              <p className="text-xs text-fg-2 font-mono mt-0.5">/blog/{opportunity.sourceSlug}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-fg-3 hover:text-ink hover:bg-slate-200/50 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="p-4 rounded-xl bg-slate-50 border border-[var(--line-2)] space-y-2 text-xs">
            <div className="flex items-center gap-1.5 text-fg-3 font-mono text-2xs uppercase">
              <span>Source</span>
              <ArrowRight className="w-3 h-3" />
              <span>Destination</span>
            </div>
            <div className="font-semibold text-ink">{opportunity.sourceTitle}</div>
            <div className="text-blue-link font-mono flex items-center gap-1">
              <ArrowRight className="w-3 h-3 shrink-0" />
              <span>{opportunity.targetTitle} ({opportunity.targetUrl})</span>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-ink">
              Contextual Anchor Text
            </label>
            <input
              type="text"
              value={anchorText}
              onChange={(e) => setAnchorText(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--line-2)] bg-white text-ink text-sm transition-colors"
            />
            <p className="text-2xs text-fg-3">
              If this phrase appears in the prose, it will be turned into a link. Otherwise, it will be appended as a contextual footnote.
            </p>
          </div>

          <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200 text-amber-900 text-xs flex items-start gap-2 leading-relaxed">
            <Sparkles className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <span>{opportunity.reason}</span>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[var(--line-2)] bg-slate-50 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="px-3.5 py-1.5 rounded-xl border border-[var(--line-2)] bg-white hover:bg-slate-50 text-xs font-semibold text-fg-2 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleInject}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-yellow text-ink hover:bg-[#fff945] transition-all shadow-xs cursor-pointer select-none active:scale-95 disabled:opacity-50 disabled:pointer-events-none"
          >
            <span>{loading ? 'Injecting...' : 'Confirm & Inject Link'}</span>
          </button>
        </div>
      </div>
    </div>
  )
}
