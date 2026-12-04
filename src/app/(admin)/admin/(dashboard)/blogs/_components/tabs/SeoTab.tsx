'use client'

import React, { useMemo } from 'react'
import { MultiSelectCombobox } from '@/components/ui/form/MultiSelectCombobox'
import { Sparkles, Globe } from 'lucide-react'

const DEFAULT_FOCUS_KEYWORDS = [
  'Agentic AI',
  'AI Product Design',
  'AI Agents',
  'UI UX Training Pune',
  'No-Code AI Automation',
  'Prompt Engineering',
  'LLM Orchestration',
  'Design Systems',
  'AI Feature Evaluation',
  'AI Workflow Prototyping',
  'Responsible AI',
  'Portfolio & Capstone',
]

export interface SeoTabProps {
  metaTitle: string
  setMetaTitle: (val: string) => void
  title: string
  metaDescription: string
  setMetaDescription: (val: string) => void
  inShortText: string
  keywords?: string
  setKeywords?: (val: string) => void
}

export const SeoTab: React.FC<SeoTabProps> = ({
  metaTitle,
  setMetaTitle,
  title,
  metaDescription,
  setMetaDescription,
  inShortText,
  keywords = '',
  setKeywords,
}) => {
  // Parse comma-separated keywords into string array
  const parsedKeywords = useMemo(() => {
    return keywords
      ? keywords
          .split(',')
          .map((k) => k.trim())
          .filter(Boolean)
      : []
  }, [keywords])

  const keywordOptions = useMemo(() => {
    const set = new Set(DEFAULT_FOCUS_KEYWORDS)
    parsedKeywords.forEach((k) => set.add(k))
    return Array.from(set)
  }, [parsedKeywords])

  return (
    <div className="space-y-4">
      {/* 1. Meta Title */}
      <div>
        <div className="flex items-center justify-between mb-1">
          <label className="block text-xs font-bold text-ink uppercase tracking-wider">
            Meta Title (Google Snippet)
          </label>
          <button
            type="button"
            onClick={() => setMetaTitle(title ? `${title} | Studio Incubator` : '')}
            className="text-2xs text-blue-link hover:underline font-mono cursor-pointer"
            title="Auto-fill with article title"
          >
            Auto-fill from Title
          </button>
        </div>
        <input
          type="text"
          value={metaTitle}
          onChange={(e) => setMetaTitle(e.target.value)}
          placeholder={title ? `${title} | Studio Incubator` : 'Article Title | Studio Incubator'}
          className="w-full rounded-xl border border-[var(--line-2)] bg-white p-2.5 text-xs text-ink focus:border-[var(--yellow)] focus:outline-none"
        />
        <div className="flex items-center justify-between mt-1 text-2xs text-fg-3">
          <span>Ideal: 50–60 characters</span>
          <span
            className={
              metaTitle.length > 60
                ? 'text-amber-600 font-semibold'
                : 'text-emerald-700 font-semibold'
            }
          >
            {metaTitle.length} characters
          </span>
        </div>
      </div>

      {/* 2. Meta Description */}
      <div>
        <div className="flex items-center justify-between mb-1">
          <label className="block text-xs font-bold text-ink uppercase tracking-wider">
            Meta Description
          </label>
          <button
            type="button"
            onClick={() => setMetaDescription(inShortText || '')}
            className="text-2xs text-blue-link hover:underline font-mono cursor-pointer"
            title="Auto-fill with In-Short summary text"
          >
            Auto-fill from In-Short
          </button>
        </div>
        <textarea
          value={metaDescription}
          onChange={(e) => setMetaDescription(e.target.value)}
          rows={3}
          placeholder={inShortText || 'Summary description for search engines and social cards...'}
          className="w-full rounded-xl border border-[var(--line-2)] bg-white p-2.5 text-xs text-ink focus:border-[var(--yellow)] focus:outline-none resize-y leading-relaxed"
        />
        <div className="flex items-center justify-between mt-1 text-2xs text-fg-3">
          <span>Ideal: 120–155 characters</span>
          <span
            className={
              metaDescription.length > 160
                ? 'text-amber-600 font-semibold'
                : 'text-emerald-700 font-semibold'
            }
          >
            {metaDescription.length} characters
          </span>
        </div>
      </div>

      {/* 3. Focus Keywords & Topics */}
      <div>
        <label className="block text-xs font-bold text-ink uppercase tracking-wider mb-1">
          Focus Keywords &amp; Topics
        </label>
        {setKeywords ? (
          <MultiSelectCombobox
            options={keywordOptions}
            values={parsedKeywords}
            onChange={(newKeywords) => setKeywords(newKeywords.join(', '))}
            placeholder="Select focus keywords or type custom terms..."
            searchPlaceholder="Search or type new keyword..."
            createOptionLabel={(q) => `+ Add "${q}" as focus keyword`}
            allowCustom
          />
        ) : (
          <input
            type="text"
            value={keywords}
            disabled
            placeholder="No keywords set"
            className="w-full rounded-xl border border-[var(--line-2)] bg-slate-100 p-2.5 text-xs text-ink"
          />
        )}
        <p className="text-2xs text-[var(--dim)] mt-1">
          Target search queries for search engines (Google, Perplexity, Bing). Type custom terms and press Enter.
        </p>
      </div>

      {/* 4. Live Google Snippet SERP Preview */}
      <div className="rounded-xl border border-[var(--line-2)] bg-slate-50/70 p-3.5 space-y-1.5 shadow-3xs">
        <div className="flex items-center gap-1.5 text-2xs font-mono uppercase tracking-wider text-fg-3 mb-1">
          <Globe className="w-3.5 h-3.5 text-blue-link" />
          <span>Google Search SERP Preview</span>
        </div>
        <div className="bg-white rounded-lg p-3 border border-[var(--line-2)] shadow-2xs space-y-1">
          <div className="text-[11px] text-slate-500 font-mono truncate flex items-center gap-1">
            <span>studioincubator.com</span>
            <span>›</span>
            <span>blog</span>
          </div>
          <div className="text-sm font-semibold text-[#1a0dab] hover:underline cursor-pointer truncate">
            {metaTitle || title || 'Article Title | Studio Incubator'}
          </div>
          <div className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
            {metaDescription || inShortText || 'Summary description for search engines and social cards...'}
          </div>
        </div>
      </div>
    </div>
  )
}
