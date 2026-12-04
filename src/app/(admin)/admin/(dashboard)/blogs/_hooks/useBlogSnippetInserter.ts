'use client'

import { useState, useRef } from 'react'
import { ContentBlock } from '@/db/schema'
import { replaceBlogImageInContent } from '@/lib/blog/imageDetector'
import { getSnippetForBlock } from '../_components/modals/ComponentPickerModal'

export interface UseBlogSnippetInserterProps {
  contentMarkdown: string
  handleContentChange: (val: string) => void
  textareaRef: React.RefObject<HTMLTextAreaElement | null>
  featuredImage: string
  setFeaturedImage: (val: string) => void
  featuredImageAlt: string
  setFeaturedImageAlt: (val: string) => void
}

export function useBlogSnippetInserter({
  contentMarkdown,
  handleContentChange,
  textareaRef,
  featuredImage,
  setFeaturedImage,
  featuredImageAlt,
  setFeaturedImageAlt,
}: UseBlogSnippetInserterProps) {
  const [copiedSnippet, setCopiedSnippet] = useState<string | null>(null)
  const [mediaPickerOpen, setMediaPickerOpen] = useState(false)
  const [mediaTarget, setMediaTarget] = useState<'featured' | 'cursor' | { oldUrl: string } | null>(null)
  const [componentPickerOpen, setComponentPickerOpen] = useState(false)

  // Track cursor position and scroll offset before modals or toolbar blur events
  const savedCursorRef = useRef<{ start: number; end: number; scrollTop: number } | null>(null)

  const recordCursorPosition = (start?: number, end?: number, scrollTop?: number) => {
    const textarea = textareaRef.current
    if (typeof start === 'number' && typeof end === 'number') {
      savedCursorRef.current = {
        start,
        end,
        scrollTop: typeof scrollTop === 'number' ? scrollTop : (textarea ? textarea.scrollTop : 0),
      }
      return
    }
    if (textarea) {
      savedCursorRef.current = {
        start: textarea.selectionStart ?? contentMarkdown.length,
        end: textarea.selectionEnd ?? contentMarkdown.length,
        scrollTop: textarea.scrollTop,
      }
    }
  }

  // Copy shortcode or snippet to clipboard
  const handleCopyTag = (text: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(text)
      setCopiedSnippet(text)
      setTimeout(() => {
        setCopiedSnippet(null)
      }, 2000)
    }
  }

  // Insert any markdown snippet at current cursor position without jumping to end or scrolling
  const insertSnippetAtCursor = (snippet: string) => {
    const textarea = textareaRef.current
    if (!textarea) {
      handleContentChange(
        contentMarkdown + (contentMarkdown.endsWith('\n') ? '\n' : '\n\n') + snippet + '\n'
      )
      return
    }

    const saved = savedCursorRef.current
    const currentScrollTop = textarea.scrollTop
    const start = saved !== null ? saved.start : (textarea.selectionStart ?? contentMarkdown.length)
    const end = saved !== null ? saved.end : (textarea.selectionEnd ?? contentMarkdown.length)
    const targetScrollTop = saved !== null ? saved.scrollTop : currentScrollTop

    const before = contentMarkdown.slice(0, start)
    const after = contentMarkdown.slice(end)

    const needsLeadingNewline = before.length > 0 && !before.endsWith('\n\n')
    const leadingSpacing = needsLeadingNewline ? (before.endsWith('\n') ? '\n' : '\n\n') : ''
    const needsTrailingNewline = after.length > 0 && !after.startsWith('\n\n')
    const trailingSpacing = needsTrailingNewline ? (after.startsWith('\n') ? '\n' : '\n\n') : '\n'

    const insertion = leadingSpacing + snippet + trailingSpacing
    const newContent = before + insertion + after

    handleContentChange(newContent)

    // Clear saved cursor
    savedCursorRef.current = null

    // Restore cursor position and scroll state without browser auto-scroll jump
    requestAnimationFrame(() => {
      if (textareaRef.current) {
        textareaRef.current.focus({ preventScroll: true })
        const newCursorPos = start + insertion.length
        textareaRef.current.setSelectionRange(newCursorPos, newCursorPos)
        textareaRef.current.scrollTop = targetScrollTop
      }
    })
  }

  // Media Picker Selection Handler
  const handleMediaSelect = (selected: { url: string; altText: string; filename: string }) => {
    if (mediaTarget === 'featured') {
      setFeaturedImage(selected.url)
      if (selected.altText && !featuredImageAlt) {
        setFeaturedImageAlt(selected.altText)
      }
    } else if (mediaTarget === 'cursor') {
      const imageSnippet = `![${selected.altText || selected.filename}](${selected.url})`
      insertSnippetAtCursor(imageSnippet)
    } else if (mediaTarget && typeof mediaTarget === 'object' && 'oldUrl' in mediaTarget) {
      const updated = replaceBlogImageInContent(
        contentMarkdown,
        mediaTarget.oldUrl,
        selected.url,
        selected.altText
      )
      handleContentChange(updated)
      if (featuredImage === mediaTarget.oldUrl) {
        setFeaturedImage(selected.url)
      }
    }
    setMediaPickerOpen(false)
    setMediaTarget(null)
  }

  // Insert component block into markdown at cursor
  const insertComponentBlock = (block: ContentBlock) => {
    const snippet = getSnippetForBlock(block)
    insertSnippetAtCursor(snippet)
    setComponentPickerOpen(false)
  }

  return {
    copiedSnippet,
    mediaPickerOpen,
    setMediaPickerOpen,
    mediaTarget,
    setMediaTarget,
    componentPickerOpen,
    setComponentPickerOpen,
    handleCopyTag,
    insertSnippetAtCursor,
    handleMediaSelect,
    insertComponentBlock,
    recordCursorPosition,
  }
}
