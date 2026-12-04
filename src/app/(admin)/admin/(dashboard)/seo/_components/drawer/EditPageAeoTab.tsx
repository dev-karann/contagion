'use client'

import React from 'react'
import { Bot, Plus, Trash2 } from 'lucide-react'

interface EditPageAeoTabProps {
  aeoDirectAnswer: string
  setAeoDirectAnswer: (val: string) => void
  keyTakeaways: string[]
  onAddTakeaway: () => void
  onUpdateTakeaway: (idx: number, val: string) => void
  onRemoveTakeaway: (idx: number) => void
  speakableSelector: string
  setSpeakableSelector: (val: string) => void
  targetQueries: string[]
  onAddQuery: () => void
  onUpdateQuery: (idx: number, val: string) => void
  onRemoveQuery: (idx: number) => void
}

export function EditPageAeoTab({
  aeoDirectAnswer,
  setAeoDirectAnswer,
  keyTakeaways,
  onAddTakeaway,
  onUpdateTakeaway,
  onRemoveTakeaway,
  speakableSelector,
  setSpeakableSelector,
  targetQueries,
  onAddQuery,
  onUpdateQuery,
  onRemoveQuery,
}: EditPageAeoTabProps) {
  return (
    <div className="space-y-6">
      <div className="p-4 rounded-xl bg-[var(--yellow)]/10 border border-yellow/30">
        <div className="flex items-center gap-2 text-ink font-bold text-xs mb-1">
          <Bot className="w-4 h-4 text-ink" />
          <span>Answer Engine Optimization (AEO) Engine</span>
        </div>
        <p className="text-xs text-[var(--fg-2)] leading-relaxed">
          AI engines (Perplexity, ChatGPT/SearchGPT, Claude, Gemini, Google AI Overviews) prioritize
          direct answer blocks and structured high-density facts.
        </p>
      </div>

      {/* Direct Answer */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="text-xs font-semibold text-ink">
            AEO Direct Answer Summary (40–60 Words)
          </label>
          <span className="text-[11px] font-mono text-[var(--dim)]">
            {aeoDirectAnswer.split(/\s+/).filter(Boolean).length} words
          </span>
        </div>
        <textarea
          rows={4}
          value={aeoDirectAnswer}
          onChange={(e) => setAeoDirectAnswer(e.target.value)}
          placeholder="A factual, high-density 40-60 word response directly answering the primary question or intent of this page without marketing filler."
          className="w-full text-xs py-2.5 px-3 rounded-xl border border-[var(--line-2)] bg-white text-ink transition-all resize-none leading-relaxed"
        />
      </div>

      {/* Key Takeaways Builder */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-xs font-semibold text-ink">
            Key Fact Highlights / Takeaways
          </label>
          <button
            type="button"
            onClick={onAddTakeaway}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--blue-link)] hover:underline"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Fact</span>
          </button>
        </div>
        <div className="space-y-2">
          {keyTakeaways.map((takeaway, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <input
                type="text"
                value={takeaway}
                onChange={(e) => onUpdateTakeaway(idx, e.target.value)}
                placeholder="e.g. 12-week in-person studio in Shivajinagar, Pune."
                className="flex-1 text-xs py-2 px-3 rounded-xl border border-[var(--line-2)] bg-white text-ink"
              />
              {keyTakeaways.length > 1 && (
                <button
                  type="button"
                  onClick={() => onRemoveTakeaway(idx)}
                  className="p-1.5 text-slate-400 hover:text-rose-600 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Speakable Specification */}
      <div>
        <label className="text-xs font-semibold text-ink block mb-1.5">
          Speakable CSS Selectors (Schema.org SpeakableSpecification)
        </label>
        <input
          type="text"
          value={speakableSelector}
          onChange={(e) => setSpeakableSelector(e.target.value)}
          placeholder=".aeo-summary, h1, .lead-p"
          className="w-full text-xs py-2.5 px-3 rounded-xl border border-[var(--line-2)] bg-white text-ink font-mono"
        />
        <p className="text-[11px] text-[var(--dim)] mt-1">
          Used by voice search and AI reading assistants to identify spoken text
        </p>
      </div>

      {/* Target Queries */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-xs font-semibold text-ink">
            Target User Search Prompts / Questions
          </label>
          <button
            type="button"
            onClick={onAddQuery}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--blue-link)] hover:underline"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Prompt</span>
          </button>
        </div>
        <div className="space-y-2">
          {targetQueries.map((query, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <input
                type="text"
                value={query}
                onChange={(e) => onUpdateQuery(idx, e.target.value)}
                placeholder="e.g. What is the fee for AI product design at Studio Incubator?"
                className="flex-1 text-xs py-2 px-3 rounded-xl border border-[var(--line-2)] bg-white text-ink"
              />
              {targetQueries.length > 1 && (
                <button
                  type="button"
                  onClick={() => onRemoveQuery(idx)}
                  className="p-1.5 text-slate-400 hover:text-rose-600 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
