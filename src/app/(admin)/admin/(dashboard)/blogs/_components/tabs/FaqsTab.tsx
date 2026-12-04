'use client'

import React, { useState, useRef } from 'react'
import { Plus, Trash2, ChevronDown, ChevronUp, ChevronsUpDown, HelpCircle } from 'lucide-react'
import { FaqItem } from '../types'
import { BlogVariablesDropdown } from './BlogVariablesDropdown'

export interface FaqsTabProps {
  faqs: FaqItem[]
  faqTitle?: string
  defaultFaqTitle?: string
  onUpdateFaqTitle?: (title: string) => void
  onAddFaq: () => void
  onDeleteFaq: (index: number) => void
  onUpdateFaq: (index: number, field: 'question' | 'answer', value: string) => void
}

export const FaqsTab: React.FC<FaqsTabProps> = ({
  faqs,
  faqTitle = '',
  defaultFaqTitle = '',
  onUpdateFaqTitle,
  onAddFaq,
  onDeleteFaq,
  onUpdateFaq,
}) => {
  // Track open/collapsed state per item (first item open by default)
  const [expandedIndices, setExpandedIndices] = useState<Set<number>>(
    () => new Set(faqs.length <= 3 ? faqs.map((_, i) => i) : [0, 1])
  )

  // Track the last focused input/textarea for inserting variables at cursor position
  const lastTargetRef = useRef<{
    index: number
    field: 'question' | 'answer'
    cursorStart?: number
    cursorEnd?: number
  } | null>(null)

  const handleInsertVariable = (token: string) => {
    if (lastTargetRef.current && lastTargetRef.current.index < faqs.length) {
      const { index, field } = lastTargetRef.current
      const currentVal = faqs[index]?.[field] || ''
      const start = lastTargetRef.current.cursorStart ?? currentVal.length
      const end = lastTargetRef.current.cursorEnd ?? currentVal.length
      const newVal = currentVal.substring(0, start) + token + currentVal.substring(end)
      onUpdateFaq(index, field, newVal)
    } else if (faqs.length > 0) {
      const targetIdx = Array.from(expandedIndices)[0] ?? 0
      const currentVal = faqs[targetIdx]?.answer || ''
      onUpdateFaq(targetIdx, 'answer', currentVal ? `${currentVal} ${token}` : token)
    }
  }

  const toggleExpand = (index: number) => {
    setExpandedIndices((prev) => {
      const next = new Set(prev)
      if (next.has(index)) {
        next.delete(index)
      } else {
        next.add(index)
      }
      return next
    })
  }

  const toggleAll = () => {
    if (expandedIndices.size === faqs.length) {
      setExpandedIndices(new Set())
    } else {
      setExpandedIndices(new Set(faqs.map((_, i) => i)))
    }
  }

  return (
    <div className="space-y-3">
      {/* Header Bar */}
      <div className="flex items-center justify-between border-b border-[var(--line-2)] pb-2.5">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-4 h-4 text-ink" />
          <h4 className="text-xs font-bold uppercase tracking-wider text-ink font-mono">
            FAQs ({faqs.length})
          </h4>
        </div>
        <div className="flex items-center gap-2">
          <BlogVariablesDropdown onInsertVariable={handleInsertVariable} />
          {faqs.length > 0 && (
            <button
              type="button"
              onClick={toggleAll}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--line-2)] bg-white text-2xs font-semibold text-fg-2 hover:text-ink hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <ChevronsUpDown className="w-3 h-3 text-fg-3" />
              <span>{expandedIndices.size === faqs.length ? 'Collapse All' : 'Expand All'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              onAddFaq()
              // Auto-expand newly added item
              setExpandedIndices((prev) => new Set(prev).add(faqs.length))
            }}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-yellow border border-yellow text-xs font-bold text-ink hover:opacity-90 transition-opacity cursor-pointer shadow-3xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Question</span>
          </button>
        </div>
      </div>

      {/* FAQ Section Title Input */}
      <div className="rounded-xl border border-[var(--line-2)]/80 bg-white p-3.5 space-y-1.5 shadow-3xs">
        <div className="flex items-center justify-between">
          <label className="text-2xs font-mono font-bold uppercase tracking-wider text-fg-3">
            Section Title
          </label>
          {faqTitle && (
            <button
              type="button"
              onClick={() => onUpdateFaqTitle?.('')}
              className="text-3xs font-mono text-fg-3 hover:text-ink hover:underline cursor-pointer"
            >
              Reset to default
            </button>
          )}
        </div>
        <input
          type="text"
          value={faqTitle}
          onChange={(e) => onUpdateFaqTitle?.(e.target.value)}
          placeholder={defaultFaqTitle || 'e.g. Questions about agentic AI'}
          className="w-full rounded-lg border border-[var(--line-2)] bg-slate-50/50 px-3 py-2 text-xs font-semibold text-ink placeholder:text-[var(--dim)] focus:border-[var(--yellow)] focus:bg-white focus:outline-none transition-colors"
        />
        <p className="text-3xs text-fg-3">
          Appears as the H2 heading above the FAQs and in the Table of Contents. Leave blank to auto-generate from the category.
        </p>
      </div>

      {/* Empty State */}
      {faqs.length === 0 && (
        <div className="rounded-xl border border-dashed border-[var(--line-2)] p-6 text-center text-xs text-fg-3">
          No FAQs added yet. Click &quot;Add Question&quot; to provide clear answers for readers and search engines.
        </div>
      )}

      {/* Compact Question Accordions */}
      <div className="space-y-2">
        {faqs.map((faq, idx) => {
          const isExpanded = expandedIndices.has(idx)
          return (
            <div
              key={faq.id || idx}
              className={`rounded-xl border transition-all ${
                isExpanded
                  ? 'border-[var(--line-2)] bg-slate-50/80 shadow-3xs'
                  : 'border-[var(--line-2)]/80 bg-white hover:bg-slate-50/60'
              }`}
            >
              {/* Question Row Header */}
              <div className="p-2.5 flex items-center gap-2">
                <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-200/80 text-fg-2 shrink-0">
                  Q{idx + 1}
                </span>

                <input
                  type="text"
                  value={faq.question}
                  onChange={(e) => onUpdateFaq(idx, 'question', e.target.value)}
                  onFocus={(e) => {
                    lastTargetRef.current = {
                      index: idx,
                      field: 'question',
                      cursorStart: e.currentTarget.selectionStart ?? undefined,
                      cursorEnd: e.currentTarget.selectionEnd ?? undefined,
                    }
                  }}
                  onSelect={(e) => {
                    lastTargetRef.current = {
                      index: idx,
                      field: 'question',
                      cursorStart: e.currentTarget.selectionStart ?? undefined,
                      cursorEnd: e.currentTarget.selectionEnd ?? undefined,
                    }
                  }}
                  placeholder="Question title..."
                  className="flex-1 min-w-0 bg-transparent text-xs font-semibold text-ink focus:bg-white focus:outline-none focus:border-[var(--yellow)] rounded px-1.5 py-1 border border-transparent hover:border-slate-300"
                />

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleExpand(idx)}
                    className="p-1 rounded-md text-fg-3 hover:text-ink hover:bg-slate-200/70 transition-colors cursor-pointer"
                    title={isExpanded ? 'Collapse answer' : 'Expand answer'}
                  >
                    {isExpanded ? (
                      <ChevronUp className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => onDeleteFaq(idx)}
                    className="p-1 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                    title="Delete FAQ"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Collapsible Answer Body */}
              {isExpanded && (
                <div className="px-3 pb-3 pt-1 border-t border-[var(--line-2)]/60 space-y-1 animate-in fade-in duration-100">
                  <label className="block text-[10px] font-mono uppercase tracking-wider text-fg-3">
                    Answer Text
                  </label>
                  <textarea
                    value={faq.answer}
                    onChange={(e) => onUpdateFaq(idx, 'answer', e.target.value)}
                    onFocus={(e) => {
                      lastTargetRef.current = {
                        index: idx,
                        field: 'answer',
                        cursorStart: e.currentTarget.selectionStart ?? undefined,
                        cursorEnd: e.currentTarget.selectionEnd ?? undefined,
                      }
                    }}
                    onSelect={(e) => {
                      lastTargetRef.current = {
                        index: idx,
                        field: 'answer',
                        cursorStart: e.currentTarget.selectionStart ?? undefined,
                        cursorEnd: e.currentTarget.selectionEnd ?? undefined,
                      }
                    }}
                    rows={2}
                    placeholder="Clear, authoritative answer for readers and FAQ schema..."
                    className="w-full rounded-lg border border-[var(--line-2)] bg-white p-2 text-xs text-ink focus:border-[var(--yellow)] focus:outline-none resize-y leading-relaxed"
                  />
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
