'use client'

import React, { useRef, useEffect } from 'react'
import {
  Search,
  Replace,
  ChevronUp,
  ChevronDown,
  X,
  CaseSensitive,
} from 'lucide-react'

export interface CodeEditorFindReplaceProps {
  isOpen: boolean
  onClose: () => void
  findQuery: string
  setFindQuery: (val: string) => void
  replaceQuery: string
  setReplaceQuery: (val: string) => void
  matchCount: number
  activeMatchIndex: number
  onNextMatch: () => void
  onPrevMatch: () => void
  onReplace: () => void
  onReplaceAll: () => void
  caseSensitive: boolean
  setCaseSensitive: (val: boolean) => void
  showReplaceMode: boolean
  setShowReplaceMode: (val: boolean) => void
  theme?: 'dark' | 'light'
}

export function CodeEditorFindReplace({
  isOpen,
  onClose,
  findQuery,
  setFindQuery,
  replaceQuery,
  setReplaceQuery,
  matchCount,
  activeMatchIndex,
  onNextMatch,
  onPrevMatch,
  onReplace,
  onReplaceAll,
  caseSensitive,
  setCaseSensitive,
  showReplaceMode,
  setShowReplaceMode,
  theme = 'dark',
}: CodeEditorFindReplaceProps) {
  const searchInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        searchInputRef.current?.focus()
        searchInputRef.current?.select()
      }, 50)
    }
  }, [isOpen])

  if (!isOpen) return null

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      if (e.shiftKey) {
        onPrevMatch()
      } else {
        onNextMatch()
      }
    } else if (e.key === 'Escape') {
      e.preventDefault()
      onClose()
    }
  }

  return (
    <div
      className={`absolute top-2 right-2 z-20 w-[95%] max-w-[420px] backdrop-blur-md rounded-xl shadow-xl p-2.5 text-xs font-sans animate-in fade-in zoom-in-95 duration-150 ${
        theme === 'light'
          ? 'bg-white/95 border border-[var(--line-2)] text-[var(--ink)]'
          : 'bg-slate-900/95 border border-slate-700 text-slate-100'
      }`}
    >
      {/* Search Row */}
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => setShowReplaceMode(!showReplaceMode)}
          className={`p-1 rounded-md transition-colors cursor-pointer shrink-0 ${
            showReplaceMode
              ? theme === 'light'
                ? 'bg-amber-100 text-amber-900 border border-amber-300'
                : 'bg-amber-500/20 text-amber-400'
              : theme === 'light'
                ? 'text-[var(--fg-2)] hover:text-[var(--ink)]'
                : 'text-slate-400 hover:text-white'
          }`}
          title={showReplaceMode ? 'Hide Replace' : 'Show Replace'}
        >
          <Replace className="w-3.5 h-3.5" />
        </button>

        <div className="relative flex-1 flex items-center">
          <input
            ref={searchInputRef}
            type="text"
            value={findQuery}
            onChange={(e) => setFindQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Find in code..."
            className={`w-full rounded-lg py-1 px-2.5 text-xs focus:outline-none pr-16 ${
              theme === 'light'
                ? 'bg-slate-50 border border-[var(--line-2)] text-[var(--ink)] placeholder:text-[var(--dim)] focus:border-[var(--yellow)]'
                : 'bg-slate-800 border border-slate-700 text-white placeholder:text-slate-500 focus:border-yellow-400/80'
            }`}
          />
          <div className="absolute right-1.5 flex items-center gap-1">
            <button
              type="button"
              onClick={() => setCaseSensitive(!caseSensitive)}
              className={`p-0.5 rounded text-[10px] font-mono transition-colors cursor-pointer ${
                caseSensitive
                  ? theme === 'light'
                    ? 'bg-[var(--ink)] text-[var(--yellow)] font-bold'
                    : 'bg-yellow-400 text-slate-950 font-bold'
                  : theme === 'light'
                    ? 'text-[var(--dim)] hover:text-[var(--ink)]'
                    : 'text-slate-400 hover:text-white'
              }`}
              title="Match Case (Aa)"
            >
              <CaseSensitive className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Match Count Badge */}
        <span
          className={`text-[10px] font-mono px-1.5 shrink-0 whitespace-nowrap ${
            theme === 'light' ? 'text-[var(--dim)]' : 'text-slate-400'
          }`}
        >
          {findQuery ? (
            matchCount > 0 ? (
              <span className={theme === 'light' ? 'text-amber-800 font-bold' : 'text-yellow-300'}>
                {activeMatchIndex + 1}/{matchCount}
              </span>
            ) : (
              <span className="text-rose-600 font-semibold">0 matches</span>
            )
          ) : (
            'No query'
          )}
        </span>

        {/* Nav Buttons */}
        <div className="flex items-center gap-0.5 shrink-0">
          <button
            type="button"
            onClick={onPrevMatch}
            disabled={matchCount === 0}
            className={`p-1 rounded disabled:opacity-40 transition-colors cursor-pointer ${
              theme === 'light'
                ? 'hover:bg-slate-100 text-[var(--fg-2)] hover:text-[var(--ink)]'
                : 'hover:bg-slate-800 text-slate-300 hover:text-white'
            }`}
            title="Previous Match (Shift+Enter)"
          >
            <ChevronUp className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onNextMatch}
            disabled={matchCount === 0}
            className={`p-1 rounded disabled:opacity-40 transition-colors cursor-pointer ${
              theme === 'light'
                ? 'hover:bg-slate-100 text-[var(--fg-2)] hover:text-[var(--ink)]'
                : 'hover:bg-slate-800 text-slate-300 hover:text-white'
            }`}
            title="Next Match (Enter)"
          >
            <ChevronDown className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onClose}
            className={`p-1 rounded transition-colors cursor-pointer ml-1 ${
              theme === 'light'
                ? 'hover:bg-slate-100 text-[var(--dim)] hover:text-[var(--ink)]'
                : 'hover:bg-slate-800 text-slate-400 hover:text-white'
            }`}
            title="Close (Esc)"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Replace Row (if active) */}
      {showReplaceMode && (
        <div
          className={`flex items-center gap-1.5 mt-2 pt-2 border-t ${
            theme === 'light' ? 'border-[var(--line-2)]' : 'border-slate-800'
          }`}
        >
          <div className="w-5 shrink-0" />
          <input
            type="text"
            value={replaceQuery}
            onChange={(e) => setReplaceQuery(e.target.value)}
            placeholder="Replace with..."
            className={`flex-1 rounded-lg py-1 px-2.5 text-xs focus:outline-none ${
              theme === 'light'
                ? 'bg-slate-50 border border-[var(--line-2)] text-[var(--ink)] placeholder:text-[var(--dim)] focus:border-[var(--yellow)]'
                : 'bg-slate-800 border border-slate-700 text-white placeholder:text-slate-500 focus:border-yellow-400/80'
            }`}
          />
          <button
            type="button"
            onClick={onReplace}
            disabled={matchCount === 0}
            className={`px-2 py-1 rounded disabled:opacity-40 text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
              theme === 'light'
                ? 'bg-slate-100 hover:bg-slate-200 border border-[var(--line-2)] text-[var(--ink)]'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
            }`}
            title="Replace Current Match"
          >
            Replace
          </button>
          <button
            type="button"
            onClick={onReplaceAll}
            disabled={matchCount === 0}
            className={`px-2 py-1 rounded disabled:opacity-40 text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
              theme === 'light'
                ? 'bg-slate-100 hover:bg-slate-200 border border-[var(--line-2)] text-[var(--ink)]'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
            }`}
            title="Replace All Matches"
          >
            All
          </button>
        </div>
      )}
    </div>
  )
}
