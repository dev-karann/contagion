'use client'

import React, { useState } from 'react'
import { X, Sparkles, FileText, Check, AlertCircle } from 'lucide-react'
import { parseImportedBlogContent, type ImportedBlogPostData } from '@/lib/blog/importParser'

interface BlogImportModalProps {
  isOpen: boolean
  onClose: () => void
  onImport: (data: ImportedBlogPostData) => void
}

export const BlogImportModal: React.FC<BlogImportModalProps> = ({
  isOpen,
  onClose,
  onImport,
}) => {
  const [rawText, setRawText] = useState('')
  const [error, setError] = useState<string | null>(null)

  if (!isOpen) return null

  const handleParseAndImport = () => {
    if (!rawText.trim()) {
      setError('Please paste your article content (Markdown with frontmatter, JSON, or HTML).')
      return
    }

    try {
      const parsed = parseImportedBlogContent(rawText)
      if (!parsed.title && !parsed.contentMarkdown) {
        setError('Could not extract article content. Please check format.')
        return
      }

      onImport(parsed)
      onClose()
      setRawText('')
      setError(null)
    } catch (err: any) {
      setError(err.message || 'Failed to parse content.')
    }
  }

  const sampleMarkdown = `---
title: "What is agentic AI? A plain guide for designers"
category: "Agentic AI"
author: "Juily Gite"
updatedDate: "3 Nov 2026"
readingTime: "4 min read"
featuredImage: "/images/ux-ui-designer-ai-product-design-course-pune.jpg"
inShort: "Agentic AI is AI that is given a goal, not just a question..."
---
## How is an AI agent different from ChatGPT?
Most AI you use today answers. You ask, it replies...

:::callout{variant="white" title="Build your first agent" ctaText="Learn more" ctaHref="/ai-programme"}
Join our live Pune studio programme.
:::`

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="relative w-full max-w-2xl rounded-2xl border border-[var(--line-2)] bg-white p-6 shadow-2xl flex flex-col gap-4 max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--line-2)] pb-4">
          <div className="flex items-center gap-2.5">
            <div className="grid h-8 w-8 place-items-center rounded-lg bg-[var(--yellow)] font-bold text-ink">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-ink">1-Click External AI Import</h3>
              <p className="text-xs text-fg-3">
                Paste Markdown (with frontmatter), JSON, or HTML generated from ChatGPT or Claude.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid h-8 w-8 place-items-center rounded-lg text-fg-3 hover:bg-slate-100 hover:text-ink transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Text Area */}
        <div className="flex flex-col gap-2 flex-1 min-h-[240px]">
          <div className="flex items-center justify-between text-xs text-fg-3">
            <span>Paste raw article content:</span>
            <button
              type="button"
              onClick={() => setRawText(sampleMarkdown)}
              className="text-blue-link hover:underline cursor-pointer"
            >
              Load Sample Template
            </button>
          </div>
          <textarea
            value={rawText}
            onChange={(e) => {
              setRawText(e.target.value)
              setError(null)
            }}
            placeholder="Paste Markdown with frontmatter (--- ... ---), structured JSON, or HTML here..."
            className="w-full flex-1 rounded-xl border border-[var(--line-2)] p-3 font-mono text-xs leading-relaxed text-ink focus:outline-none focus:border-[var(--yellow)] resize-none"
            rows={12}
          />
        </div>

        {error && (
          <div className="flex items-center gap-2 rounded-lg bg-rose-50 border border-rose-200 p-2.5 text-xs text-rose-700">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 border-t border-[var(--line-2)] pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[var(--line-2)] bg-white px-4 py-2 text-xs font-semibold text-fg-2 hover:text-ink hover:bg-slate-50 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleParseAndImport}
            className="inline-flex items-center gap-2 rounded-lg bg-[var(--yellow)] px-4 py-2 text-xs font-bold text-ink hover:brightness-95 transition-all shadow-xs cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Parse &amp; Load into Editor
          </button>
        </div>
      </div>
    </div>
  )
}

export default BlogImportModal
