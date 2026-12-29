'use client'

import React, { useMemo, useState } from 'react'
import Link from 'next/link'
import { Globe, Image as ImageIcon, ExternalLink } from 'lucide-react'
import { MediaPickerModal } from '@/components/admin/MediaPickerModal'
import { MultiSelectCombobox } from '@/components/ui/form/MultiSelectCombobox'

const DEFAULT_CASE_STUDY_KEYWORDS = [
  'Brand Strategy',
  'Brand Identity',
  'Visual Identity',
  'Packaging Design',
  'Campaigns',
  'Film & Motion',
  'Digital Experience',
  'AI-Native Creative',
  'Brand Reinvention',
  'Contagion',
]

interface CaseStudySeoTabProps {
  slug: string
  title: string
  excerpt: string
  metaTitle: string
  metaDescription: string
  ogImage: string
  canonicalUrl: string
  keywords: string
  onChange: (
    field: 'metaTitle' | 'metaDescription' | 'ogImage' | 'canonicalUrl' | 'keywords',
    value: string
  ) => void
}

export function CaseStudySeoTab({
  slug,
  title,
  excerpt,
  metaTitle,
  metaDescription,
  ogImage,
  canonicalUrl,
  keywords,
  onChange,
}: CaseStudySeoTabProps) {
  const [pickerOpen, setPickerOpen] = useState(false)

  const parsedKeywords = useMemo(() => {
    return keywords
      ? keywords
          .split(',')
          .map((k) => k.trim())
          .filter(Boolean)
      : []
  }, [keywords])

  const keywordOptions = useMemo(() => {
    const set = new Set(DEFAULT_CASE_STUDY_KEYWORDS)
    parsedKeywords.forEach((k) => set.add(k))
    return Array.from(set)
  }, [parsedKeywords])

  return (
    <div className="bg-white rounded-2xl border border-[var(--line-2)] p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--line-2)]">
        <div>
          <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--ink)]">
            SEO &amp; Discovery
          </h2>
          <p className="text-[11px] text-[var(--fg-3)]">
            Synced bidirectionally with Admin → SEO → Pages &amp; Audit.
          </p>
        </div>
        <Link
          href="/admin/seo/pages"
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[var(--line-2)] text-[11px] font-semibold text-[var(--ink)] hover:bg-slate-50"
        >
          <Globe className="w-3 h-3" />
          <span>SEO Studio</span>
          <ExternalLink className="w-2.5 h-2.5 text-[var(--dim)]" />
        </Link>
      </div>

      {/* 1. Meta Title */}
      <div>
        <div className="flex items-center justify-between mb-1">
          <label className="text-xs font-bold text-[var(--ink)] uppercase tracking-wider">
            Meta Title (Google Snippet)
          </label>
          <button
            type="button"
            onClick={() => onChange('metaTitle', title ? `${title} | Contagion` : '')}
            className="text-2xs text-blue-link hover:underline font-mono cursor-pointer"
          >
            Auto-fill from Title
          </button>
        </div>
        <input
          type="text"
          value={metaTitle}
          onChange={(e) => onChange('metaTitle', e.target.value)}
          placeholder={title ? `${title} | Contagion` : 'Case Study Title | Contagion'}
          className="w-full rounded-xl border border-[var(--line-2)] bg-white p-2.5 text-xs text-[var(--ink)] focus:border-[var(--yellow)] focus:outline-none"
        />
        <div className="flex items-center justify-between mt-1 text-2xs text-[var(--fg-3)]">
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
          <label className="text-xs font-bold text-[var(--ink)] uppercase tracking-wider">
            Meta Description
          </label>
          <button
            type="button"
            onClick={() => onChange('metaDescription', excerpt || '')}
            className="text-2xs text-blue-link hover:underline font-mono cursor-pointer"
          >
            Auto-fill from Excerpt
          </button>
        </div>
        <textarea
          rows={3}
          value={metaDescription}
          onChange={(e) => onChange('metaDescription', e.target.value)}
          placeholder={excerpt || 'Concise summary for search engines and social previews...'}
          className="w-full rounded-xl border border-[var(--line-2)] bg-white p-2.5 text-xs text-[var(--ink)] focus:border-[var(--yellow)] focus:outline-none resize-y leading-relaxed"
        />
        <div className="flex items-center justify-between mt-1 text-2xs text-[var(--fg-3)]">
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
        <label className="block text-xs font-bold text-[var(--ink)] uppercase tracking-wider mb-1">
          Focus Keywords &amp; Topics
        </label>
        <MultiSelectCombobox
          options={keywordOptions}
          values={parsedKeywords}
          onChange={(newKeywords) => onChange('keywords', newKeywords.join(', '))}
          placeholder="Select focus keywords or type custom terms..."
          searchPlaceholder="Search or type new keyword..."
          createOptionLabel={(q) => `+ Add "${q}" as focus keyword`}
          allowCustom
        />
      </div>

      {/* 4. Open Graph Image */}
      <div>
        <label className="block text-xs font-bold text-[var(--ink)] uppercase tracking-wider mb-1">
          Open Graph Image
        </label>
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={ogImage}
            onChange={(e) => onChange('ogImage', e.target.value)}
            placeholder="/images/... or https://..."
            className="flex-1 rounded-xl border border-[var(--line-2)] px-3 py-2 text-xs font-mono text-[var(--ink)]"
          />
          <button
            type="button"
            onClick={() => setPickerOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--line-2)] text-xs font-semibold text-[var(--ink)] hover:bg-slate-50 cursor-pointer"
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span>Media</span>
          </button>
        </div>
      </div>

      {/* 5. Canonical URL */}
      <div>
        <label className="block text-xs font-bold text-[var(--ink)] uppercase tracking-wider mb-1">
          Canonical URL (Optional)
        </label>
        <input
          type="text"
          value={canonicalUrl}
          onChange={(e) => onChange('canonicalUrl', e.target.value)}
          placeholder={`https://contagion.com/case-study/${slug}`}
          className="w-full rounded-xl border border-[var(--line-2)] px-3 py-2 text-xs font-mono text-[var(--ink)]"
        />
      </div>

      {/* 6. Live Google Snippet SERP Preview */}
      <div className="rounded-xl border border-[var(--line-2)] bg-slate-50/70 p-3.5 space-y-1.5">
        <div className="flex items-center gap-1.5 text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)]">
          <Globe className="w-3.5 h-3.5 text-blue-link" />
          <span>Google Search SERP Preview</span>
        </div>
        <div className="bg-white rounded-lg p-3 border border-[var(--line-2)] space-y-1">
          <div className="text-[11px] text-slate-500 font-mono truncate flex items-center gap-1">
            <span>contagion.com</span>
            <span>›</span>
            <span>case-study</span>
            <span>›</span>
            <span>{slug}</span>
          </div>
          <div className="text-sm font-semibold text-[#1a0dab] truncate">
            {metaTitle || (title ? `${title} | Contagion` : 'Case Study Title | Contagion')}
          </div>
          <div className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
            {metaDescription || excerpt || 'Concise summary for search engines and social previews...'}
          </div>
        </div>
      </div>

      <MediaPickerModal
        isOpen={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={(item) => {
          onChange('ogImage', item.url)
          setPickerOpen(false)
        }}
      />
    </div>
  )
}
