'use client'

import React from 'react'
import { ChevronDown, ChevronRight, AlertCircle } from 'lucide-react'
import { FoldableRegion } from './codeEditorUtils'

export interface CodeEditorGutterProps {
  totalLines: number
  activeLine?: number | null
  errorLine?: number | null
  foldableRegions: FoldableRegion[]
  foldedLines: Set<number>
  onToggleFold: (startLine: number) => void
  visibleLineIndices?: number[] // if lines are folded, maps display line to actual line
  /** Dynamic pixel heights per visible line when Word Wrap is active */
  lineHeights?: number[]
  theme?: 'dark' | 'light'
}

export function CodeEditorGutter({
  totalLines,
  activeLine,
  errorLine,
  foldableRegions,
  foldedLines,
  onToggleFold,
  visibleLineIndices,
  lineHeights,
  theme = 'dark',
}: CodeEditorGutterProps) {
  // Map of startLine -> region for quick lookup
  const regionMap = React.useMemo(() => {
    const map = new Map<number, FoldableRegion>()
    for (const r of foldableRegions) {
      if (!map.has(r.startLine)) {
        map.set(r.startLine, r)
      }
    }
    return map
  }, [foldableRegions])

  const linesToRender = visibleLineIndices || Array.from({ length: totalLines }, (_, i) => i + 1)

  return (
    <div
      aria-hidden="true"
      className={`select-none py-3.5 pl-3 pr-2 text-right text-[11px] font-mono leading-6 shrink-0 min-w-[52px] ${
        theme === 'light' ? 'text-slate-400 bg-slate-50/70' : 'text-slate-500'
      }`}
    >
      {linesToRender.map((lineNum, idx) => {
        const isActive = activeLine === lineNum
        const isError = errorLine === lineNum
        const region = regionMap.get(lineNum)
        const isFolded = region ? foldedLines.has(region.startLine) : false
        const rowHeight = lineHeights && lineHeights[idx] ? lineHeights[idx] : 24

        const lineClasses = isError
          ? theme === 'light'
            ? 'text-rose-600 font-bold'
            : 'text-rose-400 font-bold'
          : isActive
            ? theme === 'light'
              ? 'text-[var(--ink)] font-bold'
              : 'text-yellow-400 font-medium'
            : theme === 'light'
              ? 'text-slate-400 hover:text-slate-700'
              : 'text-slate-500 hover:text-slate-400'

        const chevronClasses = isFolded
          ? theme === 'light'
            ? 'text-amber-900 bg-amber-100 hover:bg-amber-200 border border-amber-300 shadow-3xs'
            : 'text-yellow-300 bg-yellow-400/25 hover:bg-yellow-400/40 border border-yellow-400/50 shadow-xs'
          : theme === 'light'
            ? 'text-slate-500 hover:text-[var(--ink)] hover:bg-slate-200/80'
            : 'text-slate-300 hover:text-yellow-300 hover:bg-slate-800'

        return (
          <div
            key={`line-${lineNum}`}
            style={{ height: `${rowHeight}px` }}
            className={`flex items-start justify-end gap-1.5 group ${lineClasses}`}
          >
            {/* Top row alignment pinned at 24px (h-6) to match first visual line of text */}
            <div className="flex items-center justify-end gap-1.5 h-6 shrink-0">
              {/* Error Indicator Dot */}
              {isError && (
                <span title={`Syntax error on line ${lineNum}`} className="flex items-center">
                  <AlertCircle className="w-3 h-3 text-rose-500 shrink-0 animate-pulse" />
                </span>
              )}

              {/* Fold Toggle Chevron - always visible, bold stroke */}
              {region ? (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    onToggleFold(region.startLine)
                  }}
                  className={`p-0.5 rounded transition-all cursor-pointer flex items-center justify-center ${chevronClasses}`}
                  title={
                    isFolded
                      ? `Expand ${region.lineCount} folded lines`
                      : `Collapse ${region.lineCount} lines`
                  }
                >
                  {isFolded ? (
                    <ChevronRight className="w-3.5 h-3.5 shrink-0 stroke-[2.2]" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5 shrink-0 stroke-[2.2]" />
                  )}
                </button>
              ) : (
                <span className="w-3.5 h-3.5 shrink-0" />
              )}

              {/* Line Number */}
              <span className="tabular-nums font-mono min-w-[20px] text-right">
                {lineNum}
              </span>
            </div>
          </div>
        )
      })}
    </div>
  )
}
