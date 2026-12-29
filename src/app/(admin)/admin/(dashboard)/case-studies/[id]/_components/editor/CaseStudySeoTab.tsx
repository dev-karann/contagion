'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { Globe, Image as ImageIcon, ExternalLink } from 'lucide-react'
import { MediaPickerModal } from '@/components/admin/MediaPickerModal'

interface CaseStudySeoTabProps {
  slug: string
  metaTitle: string
  metaDescription: string
  ogImage: string
  canonicalUrl: string
  onChange: (field: 'metaTitle' | 'metaDescription' | 'ogImage' | 'canonicalUrl', value: string) => void
}

export function CaseStudySeoTab({
  slug,
  metaTitle,
  metaDescription,
  ogImage,
  canonicalUrl,
  onChange,
}: CaseStudySeoTabProps) {
  const [pickerOpen, setPickerOpen] = useState(false)

  return (
    <div className="bg-white rounded-2xl border border-[var(--line-2)] p-6 space-y-5 max-w-3xl">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--line-2)]">
        <div>
          <h2 className="text-sm font-bold text-[var(--ink)]">SEO &amp; Discovery</h2>
          <p className="text-xs text-[var(--fg-3)]">
            Synced bidirectionally with Admin → SEO → Pages &amp; Audit.
          </p>
        </div>
        <Link
          href="/admin/seo/pages"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--line-2)] text-xs font-semibold text-[var(--ink)] hover:bg-slate-50"
        >
          <Globe className="w-3.5 h-3.5" />
          <span>Open SEO Studio</span>
          <ExternalLink className="w-3 h-3 text-[var(--dim)]" />
        </Link>
      </div>

      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="text-xs font-semibold text-[var(--ink)]">Meta Title</label>
          <span className="text-[11px] font-mono text-[var(--fg-3)]">{metaTitle.length} / 60</span>
        </div>
        <input
          type="text"
          value={metaTitle}
          onChange={(e) => onChange('metaTitle', e.target.value)}
          placeholder="Case Study Title | Contagion"
          className="w-full rounded-xl border border-[var(--line-2)] px-3.5 py-2.5 text-sm text-[var(--ink)]"
        />
      </div>

      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="text-xs font-semibold text-[var(--ink)]">Meta Description</label>
          <span className="text-[11px] font-mono text-[var(--fg-3)]">
            {metaDescription.length} / 160
          </span>
        </div>
        <textarea
          rows={3}
          value={metaDescription}
          onChange={(e) => onChange('metaDescription', e.target.value)}
          placeholder="Concise summary for search engines and social previews..."
          className="w-full rounded-xl border border-[var(--line-2)] px-3.5 py-2.5 text-sm text-[var(--ink)]"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-[var(--ink)] mb-1.5">
          Open Graph Image
        </label>
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={ogImage}
            onChange={(e) => onChange('ogImage', e.target.value)}
            placeholder="/images/... or https://..."
            className="flex-1 rounded-xl border border-[var(--line-2)] px-3.5 py-2.5 text-xs font-mono text-[var(--ink)]"
          />
          <button
            type="button"
            onClick={() => setPickerOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl border border-[var(--line-2)] text-xs font-semibold text-[var(--ink)] hover:bg-slate-50 cursor-pointer"
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span>Media</span>
          </button>
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-[var(--ink)] mb-1.5">
          Canonical URL (Optional)
        </label>
        <input
          type="text"
          value={canonicalUrl}
          onChange={(e) => onChange('canonicalUrl', e.target.value)}
          placeholder={`https://contagion.com/case-study/${slug}`}
          className="w-full rounded-xl border border-[var(--line-2)] px-3.5 py-2.5 text-xs font-mono text-[var(--ink)]"
        />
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
