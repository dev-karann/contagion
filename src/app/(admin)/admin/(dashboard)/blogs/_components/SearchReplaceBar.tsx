'use client'

import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react'
import {
  Search,
  Replace,
  ChevronUp,
  ChevronDown,
  X,
  CaseSensitive,
  Check,
} from 'lucide-react'

export interface SearchReplaceBarProps {
  isOpen: boolean
  onClose: () => void
  content: string
  onContentChange: (newContent: string) => void
  textareaRef: React.RefObject<HTMLTextAreaElement | null>
  initialMode?: 'find' | 'replace'
}

interface MatchPosition {
  start: number
  end: number
}

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

export const SearchReplaceBar: React.FC<SearchReplaceBarProps> = ({
  isOpen,
  onClose,
  content,
  onContentChange,
  textareaRef,
  initialMode = 'find',
}) => {
  const [searchTerm, setSearchTerm] = useState('')
  const [replaceTerm, setReplaceTerm] = useState('')
  const [matchCase, setMatchCase] = useState(false)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [showReplace, setShowReplace] = useState(initialMode === 'replace')
  const [notification, setNotification] = useState<string | null>(null)

  const searchInputRef = useRef<HTMLInputElement>(null)
  const replaceInputRef = useRef<HTMLInputElement>(null)

  // Focus search input when bar is opened
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        searchInputRef.current?.focus()
        searchInputRef.current?.select()
      }, 50)
    }
  }, [isOpen])

  // Compute all match positions in content
  const matches = useMemo<MatchPosition[]>(() => {
    if (!searchTerm || !content) return []
    const results: MatchPosition[] = []
    const flags = matchCase ? 'g' : 'gi'
    try {
      const regex = new RegExp(escapeRegex(searchTerm), flags)
      let m: RegExpExecArray | null
      while ((m = regex.exec(content)) !== null) {
        results.push({ start: m.index, end: m.index + m[0].length })
        if (m.index === regex.lastIndex) {
          regex.lastIndex++
        }
      }
    } catch {
      // Regex parsing fallback
    }
    return results
  }, [searchTerm, content, matchCase])

  // Clamp current index when match count changes
  useEffect(() => {
    if (currentIndex >= matches.length) {
      setCurrentIndex(matches.length > 0 ? 0 : 0)
    }
  }, [matches.length, currentIndex])

  // Scroll textarea to the current match and select it
  const highlightMatch = useCallback(
    (index: number) => {
      const match = matches[index]
      const textarea = textareaRef.current
      if (!match || !textarea) return

      textarea.focus({ preventScroll: true })
      textarea.setSelectionRange(match.start, match.end)

      // Calculate vertical scroll position for this match
      const textBefore = content.slice(0, match.start)
      const lineCount = textBefore.split('\n').length
      const totalLines = Math.max(1, content.split('\n').length)
      const targetScroll = (lineCount / totalLines) * textarea.scrollHeight - textarea.clientHeight / 3
      textarea.scrollTop = Math.max(0, targetScroll)
    },
    [matches, content, textareaRef]
  )

  const handleNext = useCallback(() => {
    if (matches.length === 0) return
    const nextIdx = (currentIndex + 1) % matches.length
    setCurrentIndex(nextIdx)
    highlightMatch(nextIdx)
  }, [currentIndex, matches.length, highlightMatch])

  const handlePrev = useCallback(() => {
    if (matches.length === 0) return
    const prevIdx = (currentIndex - 1 + matches.length) % matches.length
    setCurrentIndex(prevIdx)
    highlightMatch(prevIdx)
  }, [currentIndex, matches.length, highlightMatch])

  // Replace active match
  const handleReplaceCurrent = useCallback(() => {
    if (matches.length === 0 || currentIndex >= matches.length) return
    const match = matches[currentIndex]
    const before = content.slice(0, match.start)
    const after = content.slice(match.end)
    const newContent = before + replaceTerm + after
    onContentChange(newContent)

    // Advance to next match or wrap
    const newMatchesCount = matches.length - 1
    if (newMatchesCount > 0) {
      const nextIdx = currentIndex % newMatchesCount
      setCurrentIndex(nextIdx)
      setTimeout(() => highlightMatch(nextIdx), 10)
    }
  }, [matches, currentIndex, content, replaceTerm, onContentChange, highlightMatch])

  // Replace all matches
  const handleReplaceAll = useCallback(() => {
    if (matches.length === 0) return
    const flags = matchCase ? 'g' : 'gi'
    const regex = new RegExp(escapeRegex(searchTerm), flags)
    const count = matches.length
    const newContent = content.replace(regex, replaceTerm)
    onContentChange(newContent)

    setNotification(`Replaced ${count} occurrence${count === 1 ? '' : 's'}`)
    setTimeout(() => setNotification(null), 3000)
  }, [matches.length, matchCase, searchTerm, content, replaceTerm, onContentChange])

  if (!isOpen) return null

  return (
    <div className="bg-slate-50/95 border border-[var(--line-2)] rounded-xl p-2.5 shadow-md space-y-2 mb-2 animate-in fade-in slide-in-from-top-1 duration-150">
      {/* Row 1: Search Input & Controls */}
      <div className="flex items-center gap-2 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-3.5 h-3.5 text-fg-3 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            ref={searchInputRef}
            type="text"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value)
              setCurrentIndex(0)
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                if (e.shiftKey) {
                  handlePrev()
                } else {
                  handleNext()
                }
              } else if (e.key === 'Escape') {
                onClose()
              }
            }}
            placeholder="Find in post content..."
            className="w-full bg-white rounded-lg border border-[var(--line-2)] pl-8 pr-20 py-1.5 text-xs text-ink placeholder:text-[var(--dim)] focus:border-yellow focus:outline-none"
          />

          {/* Match counter badge inside input */}
          <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1 text-[11px] font-mono text-fg-3 select-none">
            {searchTerm ? (
              matches.length > 0 ? (
                <span className="font-semibold text-ink">
                  {currentIndex + 1} of {matches.length}
                </span>
              ) : (
                <span className="text-rose-500 font-semibold">0 matches</span>
              )
            ) : null}
          </div>
        </div>

        {/* Match Case Toggle */}
        <button
          type="button"
          onClick={() => setMatchCase((v) => !v)}
          className={`p-1.5 rounded-lg border text-xs font-mono transition-colors cursor-pointer ${
            matchCase
              ? 'bg-ink text-yellow border-ink shadow-3xs'
              : 'bg-white text-fg-2 border-[var(--line-2)] hover:bg-slate-100'
          }`}
          title="Match Case (Case Sensitive)"
        >
          <CaseSensitive className="w-3.5 h-3.5" />
        </button>

        {/* Previous & Next */}
        <div className="flex items-center rounded-lg border border-[var(--line-2)] bg-white overflow-hidden shadow-3xs">
          <button
            type="button"
            disabled={matches.length === 0}
            onClick={handlePrev}
            className="p-1.5 text-ink hover:bg-slate-100 disabled:opacity-30 transition-colors cursor-pointer"
            title="Previous Match (Shift+Enter)"
          >
            <ChevronUp className="w-3.5 h-3.5" />
          </button>
          <div className="w-px h-3 bg-[var(--line-2)]" />
          <button
            type="button"
            disabled={matches.length === 0}
            onClick={handleNext}
            className="p-1.5 text-ink hover:bg-slate-100 disabled:opacity-30 transition-colors cursor-pointer"
            title="Next Match (Enter)"
          >
            <ChevronDown className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Toggle Replace Row */}
        <button
          type="button"
          onClick={() => setShowReplace((v) => !v)}
          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
            showReplace
              ? 'bg-amber-100/70 border-amber-300 text-amber-900'
              : 'bg-white border-[var(--line-2)] text-ink hover:bg-slate-100'
          }`}
          title="Toggle Replace Mode (Ctrl+H)"
        >
          <Replace className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Replace</span>
        </button>

        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="p-1.5 rounded-lg text-fg-3 hover:text-ink hover:bg-slate-200/60 transition-colors cursor-pointer ml-auto"
          title="Close Search (Esc)"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Row 2: Replace Input & Action Buttons */}
      {showReplace && (
        <div className="flex items-center gap-2 pt-1 border-t border-[var(--line-2)]/60 flex-wrap animate-in fade-in duration-100">
          <div className="relative flex-1 min-w-[200px]">
            <Replace className="w-3.5 h-3.5 text-fg-3 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref={replaceInputRef}
              type="text"
              value={replaceTerm}
              onChange={(e) => setReplaceTerm(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  handleReplaceCurrent()
                } else if (e.key === 'Escape') {
                  onClose()
                }
              }}
              placeholder="Replace with..."
              className="w-full bg-white rounded-lg border border-[var(--line-2)] pl-8 pr-3 py-1.5 text-xs text-ink placeholder:text-[var(--dim)] focus:border-yellow focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={matches.length === 0}
              onClick={handleReplaceCurrent}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[var(--line-2)] bg-white text-xs font-semibold text-ink hover:bg-slate-100 disabled:opacity-40 transition-colors cursor-pointer shadow-3xs"
              title="Replace current match"
            >
              <span>Replace</span>
            </button>

            <button
              type="button"
              disabled={matches.length === 0}
              onClick={handleReplaceAll}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-yellow border border-yellow text-xs font-bold text-ink hover:opacity-90 disabled:opacity-40 transition-opacity cursor-pointer shadow-3xs"
              title="Replace all matches across the article"
            >
              <span>Replace All</span>
            </button>
          </div>

          {notification && (
            <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 flex items-center gap-1">
              <Check className="w-3 h-3 text-emerald-600" />
              {notification}
            </span>
          )}
        </div>
      )}
    </div>
  )
}
