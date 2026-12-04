'use client'

import React, { useState } from 'react'
import { Copy, Check, Sparkles, Target, Settings, FormInput } from 'lucide-react'
import { FORM_ATTRIBUTION_VARIABLES } from '@/lib/globalVariables'

export interface VariableItem {
  tag: string
  label: string
  hint?: string
  desc?: string
  sample?: string
}

export const HIDDEN_ATTRIBUTION_TAGS: VariableItem[] = FORM_ATTRIBUTION_VARIABLES.map((v) => ({
  tag: v.token,
  label: v.label,
  desc: v.description,
  sample: v.sample,
}))

interface FormEmailVariablesPaletteProps {
  submissionTags: string[]
  studioTagsList: VariableItem[]
  copiedTag: string | null
  onCopyTag: (tag: string) => void
}

export function FormEmailVariablesPalette({
  submissionTags,
  studioTagsList,
  copiedTag,
  onCopyTag,
}: FormEmailVariablesPaletteProps) {
  const [activeGroup, setActiveGroup] = useState<'all' | 'form' | 'tracking' | 'studio'>('all')

  return (
    <div className="p-4 rounded-xl bg-slate-50 border border-[var(--line-2)] space-y-3.5">
      {/* Header with Quick Category Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <span className="text-[11px] font-mono text-[var(--ink)] font-bold uppercase tracking-wider block">
            Available Dynamic Variables (Click to copy)
          </span>
          <span className="text-[11px] text-[var(--dim)] font-sans">
            Paste into Subject or Body · Automatically resolved with live submission data
          </span>
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-1 bg-white p-0.5 rounded-lg border border-[var(--line-2)] self-start sm:self-auto shadow-2xs">
          <button
            type="button"
            onClick={() => setActiveGroup('all')}
            className={`px-2 py-0.5 rounded text-2xs font-mono transition-colors cursor-pointer ${
              activeGroup === 'all'
                ? 'bg-[var(--ink)] text-[var(--yellow)] font-bold'
                : 'text-[var(--fg-2)] hover:text-[var(--ink)]'
            }`}
          >
            All
          </button>
          <button
            type="button"
            onClick={() => setActiveGroup('form')}
            className={`px-2 py-0.5 rounded text-2xs font-mono transition-colors flex items-center gap-1 cursor-pointer ${
              activeGroup === 'form'
                ? 'bg-blue-600 text-white font-bold'
                : 'text-[var(--fg-2)] hover:text-blue-600'
            }`}
          >
            <FormInput className="w-2.5 h-2.5" />
            Form Fields
          </button>
          <button
            type="button"
            onClick={() => setActiveGroup('tracking')}
            className={`px-2 py-0.5 rounded text-2xs font-mono transition-colors flex items-center gap-1 cursor-pointer ${
              activeGroup === 'tracking'
                ? 'bg-amber-600 text-white font-bold'
                : 'text-[var(--fg-2)] hover:text-amber-600'
            }`}
          >
            <Target className="w-2.5 h-2.5" />
            Hidden Tracking ({HIDDEN_ATTRIBUTION_TAGS.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveGroup('studio')}
            className={`px-2 py-0.5 rounded text-2xs font-mono transition-colors flex items-center gap-1 cursor-pointer ${
              activeGroup === 'studio'
                ? 'bg-emerald-600 text-white font-bold'
                : 'text-[var(--fg-2)] hover:text-emerald-600'
            }`}
          >
            <Settings className="w-2.5 h-2.5" />
            Studio Info
          </button>
        </div>
      </div>

      {/* 1. Form Submission Fields Group */}
      {(activeGroup === 'all' || activeGroup === 'form') && (
        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
            <span className="text-[10px] font-mono uppercase text-blue-900 font-bold tracking-wider">
              Form Submission Fields
            </span>
            <span className="text-2xs text-[var(--dim)] font-sans">
              (Captured from user inputs &amp; session chips)
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {submissionTags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => onCopyTag(tag)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white hover:bg-blue-50/50 border border-slate-200 hover:border-blue-300 text-xs font-mono text-[var(--ink)] transition-colors cursor-pointer shadow-2xs"
                title={`Click to copy ${tag}`}
              >
                <span>{tag}</span>
                {copiedTag === tag ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Copy className="w-3 h-3 text-[var(--dim)]" />
                )}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 2. Hidden Tracking & Attribution Group */}
      {(activeGroup === 'all' || activeGroup === 'tracking') && (
        <div className="space-y-1.5 pt-2 border-t border-slate-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
              <span className="text-[10px] font-mono uppercase text-amber-900 font-bold tracking-wider">
                Hidden Tracking &amp; Attribution (Auto-Captured)
              </span>
            </div>
            <span className="text-[10.5px] text-[var(--dim)]">
              UTM parameters, Google Ads Click IDs &amp; submission origin
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {HIDDEN_ATTRIBUTION_TAGS.map((item) => (
              <button
                key={item.tag}
                type="button"
                onClick={() => onCopyTag(item.tag)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50/70 hover:bg-amber-100/70 border border-amber-200 hover:border-amber-300 text-xs font-mono text-[var(--ink)] transition-colors cursor-pointer shadow-2xs"
                title={`${item.desc} · Click to copy ${item.tag}`}
              >
                <code className="font-normal font-mono text-amber-950">{item.tag}</code>
                <span className="text-[10.5px] text-amber-700 font-sans">({item.label})</span>
                {copiedTag === item.tag ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Copy className="w-3 h-3 text-amber-700/60" />
                )}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 3. Studio Settings Group */}
      {(activeGroup === 'all' || activeGroup === 'studio') && (
        <div className="space-y-1.5 pt-2 border-t border-slate-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              <span className="text-[10px] font-mono uppercase text-emerald-900 font-bold tracking-wider">
                Studio Settings (Live from Admin &gt; Settings)
              </span>
            </div>
            <span className="text-[10.5px] text-[var(--dim)]">
              Desk phone, WhatsApp, campus address &amp; hours
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {studioTagsList.map((item) => (
              <button
                key={item.tag}
                type="button"
                onClick={() => onCopyTag(item.tag)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50/70 hover:bg-emerald-100/70 border border-emerald-200 hover:border-emerald-300 text-xs font-mono text-[var(--ink)] transition-colors cursor-pointer shadow-2xs"
                title={`${item.label} · Click to copy ${item.tag}`}
              >
                <code className="font-normal font-mono text-emerald-950">{item.tag}</code>
                <span className="text-[10.5px] text-emerald-700 font-sans">({item.hint})</span>
                {copiedTag === item.tag ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Copy className="w-3 h-3 text-emerald-700/60" />
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
