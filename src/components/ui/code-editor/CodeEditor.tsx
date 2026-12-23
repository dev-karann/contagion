'use client'

import React, { useState, useRef, useMemo, useEffect, useCallback } from 'react'
import {
  Code,
  Search,
  Copy,
  Check,
  FoldVertical,
  UnfoldVertical,
  Sparkles,
  Minimize2,
  Maximize2,
  AlertCircle,
  FileCode,
  WrapText,
} from 'lucide-react'
import {
  findFoldableRegions,
  findMatches,
  formatJson,
  formatHtml,
  minifyJson,
  getJsonErrorDetails,
  FoldableRegion,
  collapseCode,
  expandCode,
} from './codeEditorUtils'
import { CodeEditorGutter } from './CodeEditorGutter'
import { CodeEditorFindReplace } from './CodeEditorFindReplace'

export interface CodeEditorProps {
  value: string
  onChange: (val: string) => void
  language?: 'json' | 'javascript' | 'html' | 'text' | 'markdown'
  theme?: 'dark' | 'light'
  placeholder?: string
  height?: string | number
  minHeight?: string | number
  maxHeight?: string | number
  className?: string
  readOnly?: boolean
  error?: string | null
  showLineNumbers?: boolean
  showFolding?: boolean
  showFindReplace?: boolean
  showFormatButtons?: boolean
  defaultWordWrap?: boolean
  autoFocus?: boolean
  toolbarExtra?: React.ReactNode
  footerSlot?: React.ReactNode
  onSelect?: (e: React.SyntheticEvent<HTMLTextAreaElement>) => void
  onClick?: (e: React.MouseEvent<HTMLTextAreaElement>) => void
  onKeyUp?: (e: React.KeyboardEvent<HTMLTextAreaElement>) => void
}

export const CodeEditor = React.forwardRef<HTMLTextAreaElement, CodeEditorProps>(
  function CodeEditor(
    {
      value,
      onChange,
      language = 'json',
      theme,
      placeholder = '{\n  "@context": "https://schema.org",\n  ...\n}',
      height,
      minHeight = '420px',
      maxHeight,
      className = '',
      readOnly = false,
      error: propError,
      showLineNumbers = true,
      showFolding = true,
      showFindReplace = true,
      showFormatButtons = true,
      defaultWordWrap,
      autoFocus = false,
      toolbarExtra,
      footerSlot,
      onSelect: propOnSelect,
      onClick: propOnClick,
      onKeyUp: propOnKeyUp,
    },
    ref
  ) {
    const effectiveTheme = theme ?? (language === 'markdown' ? 'light' : 'dark')
    const internalTextareaRef = useRef<HTMLTextAreaElement | null>(null)
    const containerRef = useRef<HTMLDivElement>(null)

    const setTextareaRef = useCallback(
      (el: HTMLTextAreaElement | null) => {
        internalTextareaRef.current = el
        if (typeof ref === 'function') {
          ref(el)
        } else if (ref) {
          ;(ref as React.MutableRefObject<HTMLTextAreaElement | null>).current = el
        }
      },
      [ref]
    )

    // Find & Replace State
    const [isFindOpen, setIsFindOpen] = useState(false)
    const [findQuery, setFindQuery] = useState('')
    const [replaceQuery, setReplaceQuery] = useState('')
    const [activeMatchIndex, setActiveMatchIndex] = useState(0)
    const [caseSensitive, setCaseSensitive] = useState(false)
    const [showReplaceMode, setShowReplaceMode] = useState(false)

    // Code Folding State
    const [foldedLines, setFoldedLines] = useState<Set<number>>(new Set())

    // Cursor & Active Line State
    const [activeLine, setActiveLine] = useState<number | null>(1)
    const [activeCol, setActiveCol] = useState<number | null>(1)

    // UI Feedback State
    const [copied, setCopied] = useState(false)
    const [actionFeedback, setActionFeedback] = useState<string | null>(null)
    const [isFullscreen, setIsFullscreen] = useState(false)
    const [isWordWrap, setIsWordWrap] = useState(
      defaultWordWrap ?? (language === 'markdown')
    )
    const [scrollTop, setScrollTop] = useState(0)
    const [lineHeights, setLineHeights] = useState<number[]>([])
    const [textareaWidth, setTextareaWidth] = useState<number>(0)
    const lineMeasureRefs = useRef<(HTMLDivElement | null)[]>([])

    // Parse lines & foldable regions from true raw value (normalized line endings)
    const lines = useMemo(() => value.split(/\r\n|\r|\n/), [value])
    const totalLines = lines.length

    const foldableRegions = useMemo(() => {
      if (!showFolding) return []
      return findFoldableRegions(value, language)
    }, [value, showFolding, language])

    // Code Folding state & real-time collapse transformation
    const { displayCode, visibleLineNumbers, foldedBlocks } = useMemo(() => {
      if (!showFolding || foldedLines.size === 0) {
        return {
          displayCode: value,
          visibleLineNumbers: lines.map((_, i) => i + 1),
          foldedBlocks: new Map<string, string>(),
        }
      }
      return collapseCode(value, foldedLines, language, foldableRegions)
    }, [value, foldedLines, language, foldableRegions, showFolding, lines])

    const displayCodeLines = useMemo(
      () => (displayCode ? displayCode.split(/\r\n|\r|\n/) : ['']),
      [displayCode]
    )

    // Measure textarea usable text width on resize or wrap toggle
    useEffect(() => {
      const textarea = internalTextareaRef.current
      if (!textarea) return

      const updateWidth = () => {
        if (!isWordWrap) {
          setLineHeights([])
          return
        }
        // Exclude 14px left and 14px right padding (p-3.5)
        const textWidth = Math.max(80, textarea.clientWidth - 28)
        setTextareaWidth(textWidth)
      }

      updateWidth()

      if (typeof ResizeObserver !== 'undefined') {
        const observer = new ResizeObserver(() => {
          updateWidth()
        })
        observer.observe(textarea)
        return () => observer.disconnect()
      }
    }, [isWordWrap])

    // Measure line heights from hidden DOM nodes to sync gutter with wrapped textarea
    const useIsomorphicLayoutEffect =
      typeof window !== 'undefined' ? React.useLayoutEffect : React.useEffect

    useIsomorphicLayoutEffect(() => {
      if (!isWordWrap || !textareaWidth) {
        setLineHeights([])
        return
      }

      const heights: number[] = []
      for (let i = 0; i < displayCodeLines.length; i++) {
        const el = lineMeasureRefs.current[i]
        heights.push(el ? Math.round(el.offsetHeight) : 24)
      }
      setLineHeights(heights)
    }, [displayCodeLines, isWordWrap, textareaWidth])

    const handleTextareaChange = (newVal: string) => {
      if (foldedBlocks.size > 0) {
        const restored = expandCode(newVal, foldedBlocks)
        onChange(restored)
      } else {
        onChange(newVal)
      }
    }

  // Automatic JSON Error Details (if language === 'json')
  const jsonErrorDetails = useMemo(() => {
    if (language !== 'json') return null
    return getJsonErrorDetails(value)
  }, [value, language])

  const effectiveError = propError || jsonErrorDetails?.message || null
  const errorLine = jsonErrorDetails?.line || null

  // Find Matches
  const matches = useMemo(() => {
    if (!findQuery) return []
    return findMatches(value, findQuery, caseSensitive)
  }, [value, findQuery, caseSensitive])

  // Synchronize active match when matches array changes
  useEffect(() => {
    if (matches.length === 0) {
      setActiveMatchIndex(0)
    } else if (activeMatchIndex >= matches.length) {
      setActiveMatchIndex(0)
    }
  }, [matches, activeMatchIndex])

  // Select active match in textarea
  const selectMatch = useCallback(
    (index: number) => {
      const textarea = internalTextareaRef.current
      if (!matches[index] || !textarea) return
      const m = matches[index]
      textarea.focus()
      textarea.setSelectionRange(m.start, m.end)

      // Scroll cursor into view
      const linePercent = m.line / Math.max(totalLines, 1)
      const scrollTarget = linePercent * textarea.scrollHeight - 60
      textarea.scrollTop = Math.max(0, scrollTarget)
    },
    [matches, totalLines]
  )

  const handleNextMatch = () => {
    if (matches.length === 0) return
    const nextIdx = (activeMatchIndex + 1) % matches.length
    setActiveMatchIndex(nextIdx)
    selectMatch(nextIdx)
  }

  const handlePrevMatch = () => {
    if (matches.length === 0) return
    const prevIdx = (activeMatchIndex - 1 + matches.length) % matches.length
    setActiveMatchIndex(prevIdx)
    selectMatch(prevIdx)
  }

  const handleReplace = () => {
    if (matches.length === 0 || !matches[activeMatchIndex]) return
    const m = matches[activeMatchIndex]
    const before = value.slice(0, m.start)
    const after = value.slice(m.end)
    const updated = before + replaceQuery + after
    onChange(updated)
  }

  const handleReplaceAll = () => {
    if (matches.length === 0) return
    const regex = new RegExp(
      findQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
      caseSensitive ? 'g' : 'gi'
    )
    const updated = value.replace(regex, replaceQuery)
    const count = matches.length
    onChange(updated)
    setActionFeedback(`Replaced ${count} occurrences`)
    setTimeout(() => setActionFeedback(null), 2500)
  }

  // Code Folding Handlers
  const handleToggleFold = (startLine: number) => {
    setFoldedLines((prev) => {
      const next = new Set(prev)
      if (next.has(startLine)) {
        next.delete(startLine)
      } else {
        next.add(startLine)
      }
      return next
    })
  }

  const handleFoldAll = () => {
    const allStartLines = new Set<number>()
    for (const r of foldableRegions) {
      allStartLines.add(r.startLine)
    }
    setFoldedLines(allStartLines)
    setActionFeedback(`Folded ${allStartLines.size} sections`)
    setTimeout(() => setActionFeedback(null), 2000)
  }

  const handleUnfoldAll = () => {
    setFoldedLines(new Set())
    setActionFeedback('Expanded all sections')
    setTimeout(() => setActionFeedback(null), 2000)
  }

  // Prettify / Format Code
  const handlePrettify = () => {
    if (language === 'html') {
      const { formatted, error } = formatHtml(value)
      if (error) {
        setActionFeedback(`Format error: ${error}`)
        setTimeout(() => setActionFeedback(null), 3000)
      } else {
        onChange(formatted)
        setActionFeedback('Prettified HTML')
        setTimeout(() => setActionFeedback(null), 2000)
      }
    } else {
      const { formatted, error } = formatJson(value)
      if (error) {
        setActionFeedback(`Format error: ${error}`)
        setTimeout(() => setActionFeedback(null), 3000)
      } else {
        onChange(formatted)
        setActionFeedback('Prettified with 2-space indentation')
        setTimeout(() => setActionFeedback(null), 2000)
      }
    }
  }

  // Minify JSON
  const handleMinify = () => {
    const { minified, error } = minifyJson(value)
    if (error) {
      setActionFeedback(`Minify error: ${error}`)
      setTimeout(() => setActionFeedback(null), 3000)
    } else {
      onChange(minified)
      setActionFeedback('Minified JSON')
      setTimeout(() => setActionFeedback(null), 2000)
    }
  }

  // Copy Code
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('Failed to copy', err)
    }
  }

  // Keyboard shortcut handlers in textarea
  const handleTextareaKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Ctrl+F or Cmd+F -> Open Find (only when built-in find & replace is enabled)
    if (showFindReplace && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f') {
      e.preventDefault()
      setIsFindOpen(true)
      setShowReplaceMode(false)
      return
    }

    // Ctrl+H or Cmd+H -> Open Replace (only when built-in find & replace is enabled)
    if (showFindReplace && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'h') {
      e.preventDefault()
      setIsFindOpen(true)
      setShowReplaceMode(true)
      return
    }

    // Tab key handling (2 spaces indent)
    if (e.key === 'Tab' && !readOnly) {
      e.preventDefault()
      const textarea = internalTextareaRef.current
      if (!textarea) return

      const start = textarea.selectionStart
      const end = textarea.selectionEnd

      const currentVal = displayCode || value

      if (e.shiftKey) {
        // Shift+Tab -> Unindent selected lines
        const linesBefore = currentVal.substring(0, start).split(/\r\n|\r|\n/)
        const currentLineIdx = linesBefore.length - 1
        const allLines = currentVal.split(/\r\n|\r|\n/)
        const line = allLines[currentLineIdx]

        if (line.startsWith('  ')) {
          allLines[currentLineIdx] = line.substring(2)
          const updated = allLines.join('\n')
          handleTextareaChange(updated)
          setTimeout(() => {
            textarea.setSelectionRange(Math.max(0, start - 2), Math.max(0, end - 2))
          }, 0)
        }
      } else {
        // Tab -> Insert 2 spaces
        const before = currentVal.substring(0, start)
        const after = currentVal.substring(end)
        const updated = before + '  ' + after
        handleTextareaChange(updated)
        setTimeout(() => {
          textarea.setSelectionRange(start + 2, start + 2)
        }, 0)
      }
      return
    }

    // Auto-closing brackets & quotes
    if (!readOnly && (e.key === '{' || e.key === '[' || e.key === '"')) {
      const textarea = internalTextareaRef.current
      if (!textarea) return
      const start = textarea.selectionStart
      const end = textarea.selectionEnd

      // If user has a selection, wrap it
      if (start !== end) {
        e.preventDefault()
        const currentVal = displayCode || value
        const selected = currentVal.substring(start, end)
        const closeChar = e.key === '{' ? '}' : e.key === '[' ? ']' : '"'
        const updated =
          currentVal.substring(0, start) + e.key + selected + closeChar + currentVal.substring(end)
        handleTextareaChange(updated)
        setTimeout(() => {
          textarea.setSelectionRange(start + 1, end + 1)
        }, 0)
        return
      }
    }
  }

  // Cursor position tracking
  const handleCursorMove = () => {
    const textarea = internalTextareaRef.current
    if (!textarea) return
    const cursor = textarea.selectionStart
    const currentVal = displayCode || value
    const before = currentVal.substring(0, cursor)
    const cursorLines = before.split(/\r\n|\r|\n/)
    const currentDisplayLineIdx = cursorLines.length - 1
    const actualLine = visibleLineNumbers[currentDisplayLineIdx] || cursorLines.length
    setActiveLine(actualLine)
    setActiveCol(cursorLines[currentDisplayLineIdx].length + 1)
  }

  // Synchronized scroll between Gutter and Textarea
  const handleScroll = (e: React.UIEvent<HTMLTextAreaElement>) => {
    setScrollTop(e.currentTarget.scrollTop)
  }

  return (
    <div
      ref={containerRef}
      className={`w-full rounded-xl border flex flex-col font-mono text-xs overflow-hidden transition-all duration-200 ${
        isFullscreen
          ? effectiveTheme === 'light'
            ? 'fixed inset-4 z-50 shadow-2xl bg-white border-[var(--line-2)]'
            : 'fixed inset-4 z-50 shadow-2xl bg-slate-900 border-slate-700'
          : effectiveTheme === 'light'
            ? 'relative bg-white border-[var(--line-2)] focus-within:border-[var(--yellow)] shadow-3xs'
            : 'relative bg-slate-900 border-slate-800'
      } ${effectiveError ? 'border-rose-500/80 shadow-rose-950/20 shadow-md' : ''} ${className}`}
      style={{
        height: isFullscreen ? 'auto' : height,
        minHeight: isFullscreen ? 'auto' : minHeight,
        maxHeight: isFullscreen ? 'none' : maxHeight,
      }}
    >
      {/* Editor Top Toolbar */}
      <div
        className={`flex flex-wrap items-center justify-between px-3 py-2 border-b gap-2 shrink-0 select-none ${
          effectiveTheme === 'light'
            ? 'border-[var(--line-2)] bg-slate-50 text-[var(--ink)]'
            : 'border-slate-800 bg-slate-950/90 text-slate-300'
        }`}
      >
        {/* Left: Language Tag, Status, & Cursor Info */}
        <div className="flex items-center gap-2.5 flex-wrap">
          <span
            className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-semibold ${
              effectiveTheme === 'light'
                ? 'bg-white text-[var(--ink)] border border-[var(--line-2)] shadow-3xs'
                : 'bg-slate-800 text-slate-200'
            }`}
          >
            <Code
              className={`w-3.5 h-3.5 ${
                effectiveTheme === 'light' ? 'text-amber-500' : 'text-yellow-400'
              }`}
            />
            <span>{language === 'markdown' ? 'MD' : language.toUpperCase()}</span>
          </span>

          {effectiveError ? (
            <span className="inline-flex items-center gap-1 text-[11px] text-rose-500 font-medium">
              <AlertCircle className="w-3 h-3 text-rose-500" />
              <span>
                {errorLine ? `Error at line ${errorLine}` : 'Syntax Error'}
              </span>
            </span>
          ) : (
            <span
              className={`inline-flex items-center gap-1 text-[11px] font-medium ${
                effectiveTheme === 'light' ? 'text-emerald-700' : 'text-emerald-400'
              }`}
            >
              <Check className="w-3 h-3 text-emerald-500" />
              <span>{language === 'markdown' ? 'Draft' : 'Valid'}</span>
            </span>
          )}

          <div
            className={`hidden sm:flex items-center gap-2 text-[10px] ${
              effectiveTheme === 'light' ? 'text-[var(--dim)]' : 'text-slate-400'
            }`}
          >
            <span>
              Ln {activeLine}, Col {activeCol}
            </span>
            <span>•</span>
            <span>{totalLines} lines</span>
            <span>•</span>
            <span>{(value.length / 1024).toFixed(1)} KB</span>
          </div>

          {actionFeedback && (
            <span
              className={`px-2 py-0.5 rounded text-[10px] animate-pulse ${
                effectiveTheme === 'light'
                  ? 'bg-amber-100 text-amber-900 border border-amber-300'
                  : 'bg-yellow-400/20 text-yellow-300'
              }`}
            >
              {actionFeedback}
            </span>
          )}
        </div>

        {/* Right: Actions (Find, Fold, Format, Copy, Fullscreen) */}
        <div className="flex items-center gap-1">
          {toolbarExtra}

          {showFindReplace && (
            <button
              type="button"
              onClick={() => setIsFindOpen(!isFindOpen)}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                isFindOpen
                  ? effectiveTheme === 'light'
                    ? 'bg-[var(--ink)] text-[var(--yellow)] font-bold'
                    : 'bg-yellow-400 text-slate-950 font-bold'
                  : effectiveTheme === 'light'
                    ? 'hover:bg-slate-200/60 text-[var(--fg-2)] hover:text-[var(--ink)]'
                    : 'hover:bg-slate-800 text-slate-300 hover:text-white'
              }`}
              title="Find & Replace (Ctrl+F / Ctrl+H)"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Find</span>
            </button>
          )}

          {showFolding && foldableRegions.length > 0 && (
            <div
              className={`flex items-center gap-0.5 rounded-md p-0.5 ${
                effectiveTheme === 'light'
                  ? 'bg-white border border-[var(--line-2)] shadow-3xs'
                  : 'bg-slate-800/80'
              }`}
            >
              <button
                type="button"
                onClick={handleFoldAll}
                className={`p-1 rounded transition-colors cursor-pointer ${
                  effectiveTheme === 'light'
                    ? 'hover:bg-slate-100 text-[var(--fg-2)] hover:text-[var(--ink)]'
                    : 'hover:bg-slate-700 text-slate-300 hover:text-white'
                }`}
                title="Fold All Sections"
              >
                <FoldVertical className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={handleUnfoldAll}
                className={`p-1 rounded transition-colors cursor-pointer ${
                  effectiveTheme === 'light'
                    ? 'hover:bg-slate-100 text-[var(--fg-2)] hover:text-[var(--ink)]'
                    : 'hover:bg-slate-700 text-slate-300 hover:text-white'
                }`}
                title="Unfold All Sections"
              >
                <UnfoldVertical className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {showFormatButtons &&
            (language === 'json' || language === 'html') &&
            !readOnly && (
            <div
              className={`flex items-center gap-0.5 rounded-md p-0.5 ${
                effectiveTheme === 'light'
                  ? 'bg-white border border-[var(--line-2)] shadow-3xs'
                  : 'bg-slate-800/80'
              }`}
            >
              <button
                type="button"
                onClick={handlePrettify}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] transition-colors cursor-pointer ${
                  effectiveTheme === 'light'
                    ? 'hover:bg-slate-100 text-[var(--fg-2)] hover:text-[var(--ink)]'
                    : 'hover:bg-slate-700 text-slate-300 hover:text-white'
                }`}
                title={language === 'html' ? 'Prettify HTML' : 'Format JSON with 2 spaces'}
              >
                <Sparkles
                  className={`w-3 h-3 ${
                    effectiveTheme === 'light' ? 'text-amber-500' : 'text-yellow-400'
                  }`}
                />
                <span className="hidden md:inline">Prettify</span>
              </button>
              {language === 'json' && (
                <button
                  type="button"
                  onClick={handleMinify}
                  className={`px-1.5 py-1 rounded text-[10px] transition-colors cursor-pointer ${
                    effectiveTheme === 'light'
                      ? 'hover:bg-slate-100 text-[var(--dim)] hover:text-[var(--ink)]'
                      : 'hover:bg-slate-700 text-slate-400 hover:text-white'
                  }`}
                  title="Minify JSON (one line)"
                >
                  Minify
                </button>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={() => setIsWordWrap(!isWordWrap)}
            className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
              isWordWrap
                ? effectiveTheme === 'light'
                  ? 'bg-amber-100 border border-amber-300 text-amber-900 font-bold'
                  : 'bg-slate-800 text-yellow-400 font-bold'
                : effectiveTheme === 'light'
                  ? 'hover:bg-slate-200/60 text-[var(--fg-2)] hover:text-[var(--ink)]'
                  : 'hover:bg-slate-800 text-slate-400 hover:text-white'
            }`}
            title={isWordWrap ? 'Disable Word Wrap' : 'Enable Word Wrap'}
          >
            <WrapText className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Wrap</span>
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] transition-colors cursor-pointer ${
              effectiveTheme === 'light'
                ? 'hover:bg-slate-200/60 text-[var(--fg-2)] hover:text-[var(--ink)]'
                : 'hover:bg-slate-800 text-slate-300 hover:text-white'
            }`}
            title="Copy Code"
          >
            {copied ? (
              <>
                <Check className="w-3 h-3 text-emerald-500" />
                <span className="text-emerald-600 font-semibold">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3 h-3 text-[var(--dim)]" />
                <span className="hidden sm:inline">Copy</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setIsFullscreen(!isFullscreen)}
            className={`p-1.5 rounded-md transition-colors cursor-pointer ml-0.5 ${
              effectiveTheme === 'light'
                ? 'hover:bg-slate-200/60 text-[var(--fg-2)] hover:text-[var(--ink)]'
                : 'hover:bg-slate-800 text-slate-400 hover:text-white'
            }`}
            title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
          >
            {isFullscreen ? (
              <Minimize2 className="w-3.5 h-3.5" />
            ) : (
              <Maximize2 className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* Editor Body: Gutter + Textarea */}
      <div className="relative flex-1 min-h-0 flex overflow-hidden">
        {/* Floating Find & Replace Panel */}
        {showFindReplace && (
          <CodeEditorFindReplace
            isOpen={isFindOpen}
            onClose={() => setIsFindOpen(false)}
            findQuery={findQuery}
            setFindQuery={setFindQuery}
            replaceQuery={replaceQuery}
            setReplaceQuery={setReplaceQuery}
            matchCount={matches.length}
            activeMatchIndex={activeMatchIndex}
            onNextMatch={handleNextMatch}
            onPrevMatch={handlePrevMatch}
            onReplace={handleReplace}
            onReplaceAll={handleReplaceAll}
            caseSensitive={caseSensitive}
            setCaseSensitive={setCaseSensitive}
            showReplaceMode={showReplaceMode}
            setShowReplaceMode={setShowReplaceMode}
            theme={effectiveTheme}
          />
        )}

        {/* Left Gutter: Line Numbers & Fold Chevrons with hardware-accelerated scroll sync */}
        {showLineNumbers && (
          <div
            className={`overflow-hidden h-full min-h-0 shrink-0 select-none border-r ${
              effectiveTheme === 'light'
                ? 'bg-slate-50/70 border-[var(--line-2)]'
                : 'bg-slate-950/70 border-slate-800'
            }`}
          >
            <div
              style={{
                transform: `translateY(-${scrollTop}px)`,
                willChange: 'transform',
              }}
            >
              <CodeEditorGutter
                totalLines={totalLines}
                activeLine={activeLine}
                errorLine={errorLine}
                foldableRegions={foldableRegions}
                foldedLines={foldedLines}
                onToggleFold={handleToggleFold}
                visibleLineIndices={visibleLineNumbers}
                lineHeights={isWordWrap ? lineHeights : undefined}
                theme={effectiveTheme}
              />
            </div>
          </div>
        )}

        {/* Main Code Editing Canvas */}
        <div className="relative flex-1 min-h-0 flex flex-col h-full w-full min-w-0 overflow-hidden">
          {/* Hidden measuring container to accurately compute wrapped line heights */}
          {isWordWrap && textareaWidth > 0 && (
            <div
              aria-hidden="true"
              className={`absolute top-0 left-0 invisible pointer-events-none select-none font-mono ${
                effectiveTheme === 'light' ? 'text-[13px] leading-6' : 'text-xs leading-6'
              }`}
              style={{
                width: `${textareaWidth}px`,
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
                overflowWrap: 'break-word',
                boxSizing: 'content-box',
              }}
            >
              {displayCodeLines.map((line, idx) => (
                <div
                  key={idx}
                  ref={(el) => {
                    lineMeasureRefs.current[idx] = el
                  }}
                  style={{ minHeight: '24px' }}
                >
                  {line ? line : '\u00A0'}
                </div>
              ))}
            </div>
          )}

          <textarea
            ref={setTextareaRef}
            value={displayCode}
            onChange={(e) => handleTextareaChange(e.target.value)}
            onKeyDown={handleTextareaKeyDown}
            onClick={(e) => {
              handleCursorMove()
              propOnClick?.(e)
            }}
            onKeyUp={(e) => {
              handleCursorMove()
              propOnKeyUp?.(e)
            }}
            onSelect={(e) => {
              handleCursorMove()
              propOnSelect?.(e)
            }}
            onScroll={handleScroll}
            readOnly={readOnly}
            placeholder={placeholder}
            autoFocus={autoFocus}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            className={`w-full h-full flex-1 p-3.5 bg-transparent resize-none focus:outline-none overflow-auto font-mono ${
              effectiveTheme === 'light'
                ? 'text-[var(--ink)] placeholder:text-[var(--dim)] text-[13px] leading-6'
                : 'text-slate-100 placeholder:text-slate-600 text-xs leading-6'
            } ${
              isWordWrap ? 'whitespace-pre-wrap break-words' : 'whitespace-pre'
            } ${
              effectiveTheme === 'light'
                ? '[&::-webkit-scrollbar]:w-2.5 [&::-webkit-scrollbar]:h-2.5 [&::-webkit-scrollbar-track]:bg-slate-100 [&::-webkit-scrollbar-thumb]:bg-slate-300 hover:[&::-webkit-scrollbar-thumb]:bg-slate-400 active:[&::-webkit-scrollbar-thumb]:bg-[var(--ink)] [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-corner]:bg-transparent'
                : '[&::-webkit-scrollbar]:w-2.5 [&::-webkit-scrollbar]:h-2.5 [&::-webkit-scrollbar-track]:bg-slate-950/70 [&::-webkit-scrollbar-thumb]:bg-slate-500/80 hover:[&::-webkit-scrollbar-thumb]:bg-slate-400 active:[&::-webkit-scrollbar-thumb]:bg-yellow-400 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-corner]:bg-slate-950'
            }`}
            style={{
              tabSize: 2,
              scrollbarWidth: 'thin',
              scrollbarColor:
                effectiveTheme === 'light'
                  ? 'rgba(19, 40, 85, 0.35) rgba(241, 245, 249, 0.8)'
                  : 'rgba(148, 163, 184, 0.6) rgba(2, 6, 23, 0.7)',
            }}
          />

          {/* Active Fold Summary Badges (if any folded sections) */}
          {foldedLines.size > 0 && (
            <div
              className={`px-3 py-1.5 border-t flex items-center gap-2 overflow-x-auto shrink-0 ${
                effectiveTheme === 'light'
                  ? 'border-[var(--line-2)] bg-slate-50'
                  : 'border-slate-800 bg-slate-950/80'
              }`}
            >
              <span
                className={`text-[10px] font-mono flex items-center gap-1 shrink-0 ${
                  effectiveTheme === 'light'
                    ? 'text-amber-800 font-semibold'
                    : 'text-yellow-400/90'
                }`}
              >
                <FoldVertical className="w-3 h-3" />
                <span>{foldedLines.size} collapsed:</span>
              </span>
              <div className="flex items-center gap-1.5">
                {Array.from(foldedLines).map((lineNum) => {
                  const reg = foldableRegions.find((r) => r.startLine === lineNum)
                  return (
                    <button
                      key={`badge-${lineNum}`}
                      type="button"
                      onClick={() => handleToggleFold(lineNum)}
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono border transition-colors cursor-pointer shrink-0 ${
                        effectiveTheme === 'light'
                          ? 'bg-amber-100/70 hover:bg-amber-200/70 text-amber-900 border-amber-300'
                          : 'bg-yellow-400/10 hover:bg-yellow-400/20 text-yellow-300 border-yellow-400/30'
                      }`}
                      title="Click to expand this section"
                    >
                      <span>Line {lineNum} ({reg ? `+${reg.lineCount}` : '...'})</span>
                      <span className="font-bold">×</span>
                    </button>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Optional Footer Slot */}
      {footerSlot}

      {/* Error Footer Bar (if syntax error detected) */}
      {effectiveError && (
        <div className="px-3 py-1.5 border-t border-rose-900/60 bg-rose-950/60 text-rose-300 text-[11px] font-mono flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2 truncate">
            <AlertCircle className="w-3.5 h-3.5 text-rose-500 shrink-0" />
            <span className="truncate">{effectiveError}</span>
          </div>
          {language === 'json' && !readOnly && (
            <button
              type="button"
              onClick={handlePrettify}
              className="px-2 py-0.5 rounded bg-rose-900/40 hover:bg-rose-900/70 text-rose-200 text-[10px] transition-colors cursor-pointer shrink-0 ml-2"
            >
              Attempt Auto-Fix
            </button>
          )}
        </div>
      )}
    </div>
  )
})

CodeEditor.displayName = 'CodeEditor'
