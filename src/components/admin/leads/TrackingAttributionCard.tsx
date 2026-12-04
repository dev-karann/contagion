'use client'

import React from 'react'
import { ChevronDown, Copy, Check } from 'lucide-react'
import {
  buildTrackingEntries,
  extractTouchSummaryItems,
  type TrackingSummaryEntry,
} from '@/lib/analytics/trackingSummaryHtml'

interface TrackingAttributionCardProps {
  leadId: number
  data: Record<string, unknown>
  onCopy?: (text: string, key: string) => void
  copiedKey?: string | null
  defaultOpen?: boolean
}

function TouchBreakdownBox({
  title,
  items,
}: {
  title: string
  items: TrackingSummaryEntry[]
}) {
  if (items.length === 0) return null

  return (
    <div className="p-3 rounded-xl bg-slate-50 border border-[var(--line-2)] space-y-2">
      <span className="text-3xs font-mono font-normal uppercase tracking-wider text-[var(--dim)] block">
        {title}
      </span>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5">
        {items.map((item) => (
          <div key={`${title}-${item.label}`} className="flex items-baseline gap-1.5 text-xs min-w-0">
            <span className="text-[11px] font-normal text-[var(--dim)] shrink-0">
              {item.label}:
            </span>
            <span
              className={`font-normal text-[var(--ink)] break-all min-w-0 ${
                item.mono ? 'font-mono text-[11px]' : ''
              }`}
            >
              {item.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

/**
 * Displays structured UTM, ad click ID, and first/last touch attribution details in regular font weight.
 */
export const TrackingAttributionCard: React.FC<TrackingAttributionCardProps> = ({
  leadId,
  data,
  onCopy,
  copiedKey,
  defaultOpen = false,
}) => {
  const paramEntries = buildTrackingEntries(data, { includeTouchSummaries: false })
  const firstTouchItems = extractTouchSummaryItems(
    data.first_touch_attribution ?? data.firstTouchAttribution
  )
  const lastTouchItems = extractTouchSummaryItems(
    data.last_touch_attribution ?? data.lastTouchAttribution
  )

  const totalCount =
    paramEntries.length +
    (firstTouchItems.length > 0 ? 1 : 0) +
    (lastTouchItems.length > 0 ? 1 : 0)

  if (totalCount === 0) return null

  return (
    <details
      open={defaultOpen || undefined}
      className="rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs group overflow-hidden"
    >
      <summary className="p-3.5 text-xs font-normal text-[var(--fg-2)] flex items-center justify-between cursor-pointer hover:bg-slate-50 select-none">
        <span className="flex items-center gap-2">
          <span className="font-normal">Attribution &amp; UTM Tracking Parameters</span>
          <span className="bg-slate-100 text-[var(--fg-2)] px-1.5 py-0.5 rounded text-3xs font-mono font-normal">
            {totalCount}
          </span>
        </span>
        <ChevronDown className="w-3.5 h-3.5 text-[var(--dim)] transition-transform group-open:rotate-180" />
      </summary>

      <div className="p-3.5 pt-3 border-t border-slate-100 space-y-2.5">
        {paramEntries.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {paramEntries.map((entry) => {
              const copyId = `attr-${leadId}-${entry.label}`
              const isCopied = copiedKey === copyId
              return (
                <div
                  key={entry.label}
                  className="p-2.5 rounded-xl bg-slate-50 border border-[var(--line-2)] space-y-1 min-w-0"
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-3xs font-mono font-normal uppercase tracking-wider text-[var(--dim)] truncate">
                      {entry.label}
                    </span>
                    {entry.mono && onCopy && (
                      <button
                        type="button"
                        onClick={() => onCopy(entry.value, copyId)}
                        className="text-[var(--dim)] hover:text-[var(--ink)] transition-colors cursor-pointer shrink-0"
                        title={`Copy ${entry.label}`}
                      >
                        {isCopied ? (
                          <Check className="w-3 h-3 text-emerald-600" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                      </button>
                    )}
                  </div>
                  <p
                    className={`font-normal text-[var(--ink)] break-all leading-snug ${
                      entry.mono ? 'text-[11.5px] font-mono' : 'text-xs'
                    }`}
                  >
                    {entry.value}
                  </p>
                </div>
              )
            })}
          </div>
        )}

        {(firstTouchItems.length > 0 || lastTouchItems.length > 0) && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-2">
            <TouchBreakdownBox title="First Touch Attribution" items={firstTouchItems} />
            <TouchBreakdownBox title="Last Touch Attribution" items={lastTouchItems} />
          </div>
        )}
      </div>
    </details>
  )
}

export default TrackingAttributionCard
