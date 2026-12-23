'use client'

import React, { useState, useEffect, useRef } from 'react'
import {
  Boxes,
  ImageIcon,
  Check,
  Copy,
  Heading2,
  Heading3,
  Bold,
  Italic,
  List,
  ListOrdered,
  Quote,
  Code,
  Table,
  Minus,
  Link2,
  Video,
  Search,
  Eye,
  Code2,
  SeparatorHorizontal,
  ChevronDown,
} from 'lucide-react'
import { type ContentBlock } from '@/db/schema'
import { SearchReplaceBar } from '../SearchReplaceBar'
import { CodeEditor } from '@/components/ui/CodeEditor'
import { BlogVariablesDropdown } from './BlogVariablesDropdown'

export interface ContentTabProps {
  contentBlocks: ContentBlock[]
  onOpenComponentPicker: () => void
  onOpenMediaPicker: () => void
  onOpenVideoModal: () => void
  onInsertSpacer: (size: string, line?: boolean) => void
  onRecordCursor?: (start?: number, end?: number, scrollTop?: number) => void
  detectedBlocks: string[]
  copiedSnippet: string | null
  handleCopyTag: (tag: string) => void
  textareaRef: React.RefObject<HTMLTextAreaElement | null>
  contentMarkdown: string
  handleContentChange: (val: string) => void
}

export const ContentTab: React.FC<ContentTabProps> = ({
  contentBlocks,
  onOpenComponentPicker,
  onOpenMediaPicker,
  onOpenVideoModal,
  onInsertSpacer,
  onRecordCursor,
  detectedBlocks,
  copiedSnippet,
  handleCopyTag,
  textareaRef,
  contentMarkdown,
  handleContentChange,
}) => {
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [isSpacerDropdownOpen, setIsSpacerDropdownOpen] = useState(false)
  const spacerDropdownRef = useRef<HTMLDivElement | null>(null)

  // Close spacer dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        spacerDropdownRef.current &&
        !spacerDropdownRef.current.contains(e.target as Node)
      ) {
        setIsSpacerDropdownOpen(false)
      }
    }
    if (isSpacerDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isSpacerDropdownOpen])

  // Listen for Ctrl+F, Ctrl+H, and Ctrl+Shift+K shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f') {
        e.preventDefault()
        setIsSearchOpen(true)
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'h') {
        e.preventDefault()
        setIsSearchOpen(true)
      } else if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        handleInsertLink()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [contentMarkdown])

  /**
   * Smart line-based formatting (H2, H3, Lists, Quotes) that formats
   * the active line without inserting extra vertical lines or jumping scroll.
   */
  const applyLinePrefix = (linePrefix: string, defaultPlaceholder: string = 'Heading') => {
    const textarea = textareaRef.current
    if (!textarea) return

    const savedScrollTop = textarea.scrollTop
    const start = textarea.selectionStart ?? 0
    const end = textarea.selectionEnd ?? 0

    // Find the boundary of current line
    const textBefore = contentMarkdown.slice(0, start)
    const lineStart = textBefore.lastIndexOf('\n') + 1

    const textAfter = contentMarkdown.slice(end)
    const nextNewline = textAfter.indexOf('\n')
    const lineEnd = nextNewline === -1 ? contentMarkdown.length : end + nextNewline

    const currentLine = contentMarkdown.slice(lineStart, lineEnd)

    let updatedLine: string
    let newCursorPos: number

    if (currentLine.startsWith(linePrefix)) {
      // Toggle off prefix if clicked again
      updatedLine = currentLine.slice(linePrefix.length)
      newCursorPos = Math.max(lineStart, start - linePrefix.length)
    } else {
      // Remove any conflicting headings or prefixes
      const cleanLine = currentLine
        .replace(/^#{1,6}\s+/, '')
        .replace(/^[-*]\s+/, '')
        .replace(/^\d+\.\s+/, '')
        .replace(/^>\s+/, '')

      const lineContent = cleanLine || defaultPlaceholder
      updatedLine = linePrefix + lineContent
      newCursorPos = lineStart + linePrefix.length + (cleanLine ? (start - lineStart) : lineContent.length)
    }

    const newContent = contentMarkdown.slice(0, lineStart) + updatedLine + contentMarkdown.slice(lineEnd)
    handleContentChange(newContent)

    requestAnimationFrame(() => {
      if (textareaRef.current) {
        textareaRef.current.focus({ preventScroll: true })
        textareaRef.current.setSelectionRange(newCursorPos, newCursorPos)
        textareaRef.current.scrollTop = savedScrollTop
      }
    })
  }

  /**
   * Wrap selected text or insert inline markdown syntax at cursor without scroll jump
   */
  const applyFormatting = (prefix: string, suffix: string = '', defaultPlaceholder: string = '') => {
    const textarea = textareaRef.current
    if (!textarea) {
      handleContentChange(contentMarkdown + prefix + defaultPlaceholder + suffix)
      return
    }

    const savedScrollTop = textarea.scrollTop
    const start = textarea.selectionStart ?? contentMarkdown.length
    const end = textarea.selectionEnd ?? contentMarkdown.length
    const selectedText = contentMarkdown.slice(start, end)
    const textToInsert = selectedText || defaultPlaceholder
    const replacement = prefix + textToInsert + suffix

    const newContent = contentMarkdown.slice(0, start) + replacement + contentMarkdown.slice(end)
    handleContentChange(newContent)

    requestAnimationFrame(() => {
      if (textareaRef.current) {
        textareaRef.current.focus({ preventScroll: true })
        const newCursorStart = start + prefix.length
        const newCursorEnd = newCursorStart + textToInsert.length
        textareaRef.current.setSelectionRange(newCursorStart, newCursorEnd)
        textareaRef.current.scrollTop = savedScrollTop
      }
    })
  }

  /**
   * Smart Link Inserter:
   * 1. If text is selected (e.g. "RAG"), wraps it as [RAG](https://example.com) and highlights "https://example.com"
   * 2. If cursor is inside/touching a word without selection, expands selection to the word, wraps it, and highlights "https://example.com"
   * 3. If no word at cursor, inserts [link text](https://example.com) with "link text" highlighted
   * Supports both toolbar click and Ctrl+K shortcut
   */
  const handleInsertLink = () => {
    const textarea = textareaRef.current
    if (!textarea) {
      handleContentChange(contentMarkdown + '[link text](https://example.com)')
      return
    }

    const savedScrollTop = textarea.scrollTop
    let start = textarea.selectionStart ?? contentMarkdown.length
    let end = textarea.selectionEnd ?? contentMarkdown.length

    // If no text selected, check if cursor is inside or adjacent to a word
    if (start === end) {
      let wordStart = start
      while (wordStart > 0 && /[\w-]/.test(contentMarkdown[wordStart - 1])) {
        wordStart--
      }
      let wordEnd = end
      while (wordEnd < contentMarkdown.length && /[\w-]/.test(contentMarkdown[wordEnd])) {
        wordEnd++
      }

      if (wordEnd > wordStart) {
        start = wordStart
        end = wordEnd
      }
    }

    const selectedText = contentMarkdown.slice(start, end)
    const linkText = selectedText || 'link text'
    const defaultUrl = 'https://example.com'
    const replacement = `[${linkText}](${defaultUrl})`

    const newContent = contentMarkdown.slice(0, start) + replacement + contentMarkdown.slice(end)
    handleContentChange(newContent)

    requestAnimationFrame(() => {
      if (textareaRef.current) {
        textareaRef.current.focus({ preventScroll: true })
        if (selectedText) {
          // If word was selected/found, highlight the URL portion so user can immediately paste or type URL
          const urlStart = start + 1 + linkText.length + 2 // length of `[` + linkText + `](`
          const urlEnd = urlStart + defaultUrl.length
          textareaRef.current.setSelectionRange(urlStart, urlEnd)
        } else {
          // If no word was selected, highlight "link text"
          const textStart = start + 1
          const textEnd = textStart + linkText.length
          textareaRef.current.setSelectionRange(textStart, textEnd)
        }
        textareaRef.current.scrollTop = savedScrollTop
      }
    })
  }

  const handleInsertCustomHtml = () => {
    onRecordCursor?.()
    const snippet = `\n\n[[block:custom_html]]\n<figure class="my-6">\n  <!-- Your custom HTML / Tailwind / SVG markup here -->\n</figure>\n[[/block]]\n\n`
    applyFormatting(snippet, '', '')
  }

  return (
    <div className="flex flex-col h-full min-h-0 space-y-2">
      {/* Formatting & Components Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-1.5 border border-[var(--line-2)] bg-slate-50/90 p-1.5 rounded-xl shrink-0">
        <div className="flex items-center gap-0.5 flex-wrap">
          {/* H2 */}
          <button
            type="button"
            onClick={() => applyLinePrefix('## ', 'Heading 2')}
            className="p-1.5 rounded-lg hover:bg-white text-ink hover:text-black font-bold text-xs transition-colors cursor-pointer border border-transparent hover:border-[var(--line-2)] hover:shadow-3xs"
            title="Heading 2 (## Heading)"
          >
            <Heading2 className="w-4 h-4" />
          </button>

          {/* H3 */}
          <button
            type="button"
            onClick={() => applyLinePrefix('### ', 'Heading 3')}
            className="p-1.5 rounded-lg hover:bg-white text-ink hover:text-black font-bold text-xs transition-colors cursor-pointer border border-transparent hover:border-[var(--line-2)] hover:shadow-3xs"
            title="Heading 3 (### Heading)"
          >
            <Heading3 className="w-4 h-4" />
          </button>

          <span className="w-px h-4 bg-[var(--line-2)] mx-1" />

          {/* Bold */}
          <button
            type="button"
            onClick={() => applyFormatting('**', '**', 'bold text')}
            className="p-1.5 rounded-lg hover:bg-white text-ink hover:text-black font-bold text-xs transition-colors cursor-pointer border border-transparent hover:border-[var(--line-2)] hover:shadow-3xs"
            title="Bold (**text**)"
          >
            <Bold className="w-3.5 h-3.5" />
          </button>

          {/* Italic */}
          <button
            type="button"
            onClick={() => applyFormatting('*', '*', 'italic text')}
            className="p-1.5 rounded-lg hover:bg-white text-ink hover:text-black font-bold text-xs transition-colors cursor-pointer border border-transparent hover:border-[var(--line-2)] hover:shadow-3xs"
            title="Italic (*text*)"
          >
            <Italic className="w-3.5 h-3.5" />
          </button>

          {/* Inline Code */}
          <button
            type="button"
            onClick={() => applyFormatting('`', '`', 'code')}
            className="p-1.5 rounded-lg hover:bg-white text-ink hover:text-black font-bold text-xs transition-colors cursor-pointer border border-transparent hover:border-[var(--line-2)] hover:shadow-3xs"
            title="Inline Code (`code`)"
          >
            <Code className="w-3.5 h-3.5" />
          </button>

          <span className="w-px h-4 bg-[var(--line-2)] mx-1" />

          {/* Bullet List */}
          <button
            type="button"
            onClick={() => applyLinePrefix('- ', 'List item')}
            className="p-1.5 rounded-lg hover:bg-white text-ink hover:text-black transition-colors cursor-pointer border border-transparent hover:border-[var(--line-2)] hover:shadow-3xs"
            title="Bulleted List (- item)"
          >
            <List className="w-3.5 h-3.5" />
          </button>

          {/* Numbered List */}
          <button
            type="button"
            onClick={() => applyLinePrefix('1. ', 'First item')}
            className="p-1.5 rounded-lg hover:bg-white text-ink hover:text-black transition-colors cursor-pointer border border-transparent hover:border-[var(--line-2)] hover:shadow-3xs"
            title="Numbered List (1. item)"
          >
            <ListOrdered className="w-3.5 h-3.5" />
          </button>

          {/* Blockquote / Callout */}
          <button
            type="button"
            onClick={() => applyLinePrefix('> ', 'Key insight or quote')}
            className="p-1.5 rounded-lg hover:bg-white text-ink hover:text-black transition-colors cursor-pointer border border-transparent hover:border-[var(--line-2)] hover:shadow-3xs"
            title="Quote / Callout (> text)"
          >
            <Quote className="w-3.5 h-3.5" />
          </button>

          {/* Markdown Table */}
          <button
            type="button"
            onClick={() =>
              applyFormatting(
                '\n| Column 1 | Column 2 |\n| :--- | :--- |\n| Row 1 | Value 1 |\n| Row 2 | Value 2 |\n',
                '',
                ''
              )
            }
            className="p-1.5 rounded-lg hover:bg-white text-ink hover:text-black transition-colors cursor-pointer border border-transparent hover:border-[var(--line-2)] hover:shadow-3xs"
            title="Insert Table"
          >
            <Table className="w-3.5 h-3.5" />
          </button>

          {/* Link */}
          <button
            type="button"
            onClick={handleInsertLink}
            className="p-1.5 rounded-lg hover:bg-white text-ink hover:text-black transition-colors cursor-pointer border border-transparent hover:border-[var(--line-2)] hover:shadow-3xs"
            title="Insert Link [text](url) (Ctrl+Shift+K)"
          >
            <Link2 className="w-3.5 h-3.5" />
          </button>

          {/* Divider */}
          <button
            type="button"
            onClick={() => applyFormatting('\n---\n', '', '')}
            className="p-1.5 rounded-lg hover:bg-white text-ink hover:text-black transition-colors cursor-pointer border border-transparent hover:border-[var(--line-2)] hover:shadow-3xs"
            title="Horizontal Divider (---)"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>

          <span className="w-px h-4 bg-[var(--line-2)] mx-1" />

          {/* Search & Replace */}
          <button
            type="button"
            onClick={() => setIsSearchOpen((v) => !v)}
            className={`p-1.5 rounded-lg text-ink transition-colors cursor-pointer border ${
              isSearchOpen
                ? 'bg-amber-100 border-amber-300 text-amber-900 shadow-3xs'
                : 'hover:bg-white border-transparent hover:border-[var(--line-2)] hover:shadow-3xs'
            }`}
            title="Find & Replace in Editor (Ctrl+F / Ctrl+H)"
          >
            <Search className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Media, Variable & Block Pickers */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            onClick={onOpenComponentPicker}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[var(--line-2)] bg-white text-xs font-semibold text-ink hover:bg-slate-50 transition-colors cursor-pointer shadow-3xs"
            title="Open Component Library"
          >
            <Boxes className="w-3.5 h-3.5 text-amber-500" />
            <span className="hidden sm:inline">Blocks</span> ({contentBlocks.length})
          </button>

          <button
            type="button"
            onMouseDown={() => onRecordCursor?.()}
            onClick={onOpenMediaPicker}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-yellow bg-yellow text-xs font-bold text-ink hover:opacity-90 transition-opacity cursor-pointer shadow-3xs"
            title="Insert image at cursor"
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span>+ Image</span>
          </button>

          {/* Insert Video with Modal */}
          <button
            type="button"
            onMouseDown={() => onRecordCursor?.()}
            onClick={onOpenVideoModal}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--line-2)] bg-white text-xs font-semibold text-ink hover:bg-slate-50 transition-colors cursor-pointer shadow-3xs"
            title="Insert Video from YouTube, Vimeo, Loom or Media Library"
          >
            <Video className="w-3.5 h-3.5 text-blue-600" />
            <span>+ Video</span>
          </button>

          {/* Insert Vertical Spacer */}
          <div className="relative" ref={spacerDropdownRef}>
            <div className="inline-flex items-center rounded-lg border border-[var(--line-2)] bg-white shadow-3xs overflow-hidden">
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault()
                  onRecordCursor?.()
                }}
                onClick={() => onInsertSpacer('md')}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-ink hover:bg-slate-50 transition-colors cursor-pointer"
                title="Insert standard 32px vertical spacer at cursor"
              >
                <SeparatorHorizontal className="w-3.5 h-3.5 text-fg-2" />
                <span>+ Spacer</span>
              </button>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => setIsSpacerDropdownOpen((v) => !v)}
                className="px-1.5 py-1 border-l border-[var(--line-2)] hover:bg-slate-50 text-fg-3 hover:text-ink transition-colors cursor-pointer"
                title="Choose spacer size or divider line"
              >
                <ChevronDown className="w-3 h-3" />
              </button>
            </div>

            {/* Spacer Size Picker Dropdown */}
            {isSpacerDropdownOpen && (
              <div className="absolute right-0 top-full mt-1.5 w-48 rounded-xl border border-[var(--line-2)] bg-white p-1.5 shadow-xl z-20 space-y-0.5 animate-in fade-in duration-100">
                <div className="px-2 py-1 text-2xs font-semibold uppercase text-fg-3">Vertical Spacing</div>
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault()
                    onRecordCursor?.()
                  }}
                  onClick={() => {
                    onInsertSpacer('sm')
                    setIsSpacerDropdownOpen(false)
                  }}
                  className="w-full text-left px-2.5 py-1.5 text-xs rounded-lg hover:bg-slate-50 text-ink flex items-center justify-between cursor-pointer"
                >
                  <span>Small Space</span>
                  <span className="font-mono text-2xs text-fg-3">16px</span>
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault()
                    onRecordCursor?.()
                  }}
                  onClick={() => {
                    onInsertSpacer('md')
                    setIsSpacerDropdownOpen(false)
                  }}
                  className="w-full text-left px-2.5 py-1.5 text-xs rounded-lg hover:bg-amber-50 text-ink font-semibold flex items-center justify-between cursor-pointer"
                >
                  <span>Medium Space</span>
                  <span className="font-mono text-2xs text-amber-700">32px (default)</span>
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault()
                    onRecordCursor?.()
                  }}
                  onClick={() => {
                    onInsertSpacer('lg')
                    setIsSpacerDropdownOpen(false)
                  }}
                  className="w-full text-left px-2.5 py-1.5 text-xs rounded-lg hover:bg-slate-50 text-ink flex items-center justify-between cursor-pointer"
                >
                  <span>Large Space</span>
                  <span className="font-mono text-2xs text-fg-3">56px</span>
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault()
                    onRecordCursor?.()
                  }}
                  onClick={() => {
                    onInsertSpacer('xl')
                    setIsSpacerDropdownOpen(false)
                  }}
                  className="w-full text-left px-2.5 py-1.5 text-xs rounded-lg hover:bg-slate-50 text-ink flex items-center justify-between cursor-pointer"
                >
                  <span>Extra Large Space</span>
                  <span className="font-mono text-2xs text-fg-3">80px</span>
                </button>
                <div className="border-t border-[var(--line-2)] my-1" />
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault()
                    onRecordCursor?.()
                  }}
                  onClick={() => {
                    onInsertSpacer('md', true)
                    setIsSpacerDropdownOpen(false)
                  }}
                  className="w-full text-left px-2.5 py-1.5 text-xs rounded-lg hover:bg-slate-50 text-ink flex items-center justify-between cursor-pointer"
                >
                  <span>Divider Line with Space</span>
                  <span className="font-mono text-2xs text-fg-3">Line</span>
                </button>
              </div>
            )}
          </div>

          {/* Insert Custom HTML / SVG Block */}
          <button
            type="button"
            onMouseDown={() => onRecordCursor?.()}
            onClick={handleInsertCustomHtml}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--line-2)] bg-white text-xs font-semibold text-ink hover:bg-slate-50 transition-colors cursor-pointer shadow-3xs"
            title="Insert Custom HTML / Tailwind / SVG block at cursor"
          >
            <Code2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>+ HTML</span>
          </button>

          {/* Dynamic Global Variables Dropdown (at the end) */}
          <BlogVariablesDropdown
            onInsertVariable={(token) => applyFormatting(token, '', '')}
            onRecordCursor={() => onRecordCursor?.()}
          />
        </div>
      </div>

      {/* Docked Search & Replace Bar */}
      <SearchReplaceBar
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        content={contentMarkdown}
        onContentChange={handleContentChange}
        textareaRef={textareaRef}
      />

      {/* Main Writing Canvas powered by CodeEditor */}
      <CodeEditor
        ref={textareaRef as any}
        value={contentMarkdown}
        onChange={handleContentChange}
        language="markdown"
        theme="light"
        defaultWordWrap={true}
        showFindReplace={false}
        showFormatButtons={false}
        placeholder="Write article prose using standard Markdown and shortcodes..."
        className="flex-1 min-h-0"
        minHeight="240px"
        onSelect={(e) => {
          const t = e.currentTarget
          onRecordCursor?.(t.selectionStart, t.selectionEnd, t.scrollTop)
        }}
        onClick={(e) => {
          const t = e.currentTarget
          onRecordCursor?.(t.selectionStart, t.selectionEnd, t.scrollTop)
        }}
        onKeyUp={(e) => {
          const t = e.currentTarget
          onRecordCursor?.(t.selectionStart, t.selectionEnd, t.scrollTop)
        }}
        footerSlot={
          <div className="flex items-center justify-between text-[11px] text-fg-3 px-3 py-2 bg-slate-50/70 border-t border-[var(--line-2)]/60 select-none shrink-0">
            <div className="flex items-center gap-3 truncate">
              <span className="truncate">
                Tip: Highlight text or place cursor on any line to apply formatting, or press Ctrl+F to find.
              </span>
              {detectedBlocks.length > 0 && (
                <button
                  type="button"
                  onClick={onOpenComponentPicker}
                  className="inline-flex items-center gap-1 font-mono text-2xs text-ink bg-amber-50 hover:bg-amber-100 border border-amber-200/80 px-2 py-0.5 rounded-md transition-colors cursor-pointer shrink-0"
                  title="Click to view all embedded component blocks in library"
                >
                  <Boxes className="w-3 h-3 text-amber-600" />
                  <span>
                    {detectedBlocks.length} block{detectedBlocks.length === 1 ? '' : 's'} embedded
                  </span>
                </button>
              )}
            </div>
            <span className="font-mono font-medium shrink-0 ml-2">
              {contentMarkdown.trim().split(/\s+/).filter(Boolean).length} words
            </span>
          </div>
        }
      />
    </div>
  )
}
