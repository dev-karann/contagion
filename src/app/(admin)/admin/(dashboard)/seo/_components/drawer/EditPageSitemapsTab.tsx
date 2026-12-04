'use client'

import React from 'react'
import { FileCode, Globe } from 'lucide-react'
import { CustomSelect } from '@/components/ui/form/CustomSelect'

interface EditPageSitemapsTabProps {
  sitemapIncluded: boolean
  setSitemapIncluded: (val: boolean) => void
  sitemapChangefreq: 'daily' | 'weekly' | 'monthly' | 'yearly'
  setSitemapChangefreq: (val: 'daily' | 'weekly' | 'monthly' | 'yearly') => void
  sitemapPriority: string
  setSitemapPriority: (val: string) => void
  htmlSitemapIncluded: boolean
  setHtmlSitemapIncluded: (val: boolean) => void
  sitemapCategory: string
  setSitemapCategory: (val: string) => void
}

export function EditPageSitemapsTab({
  sitemapIncluded,
  setSitemapIncluded,
  sitemapChangefreq,
  setSitemapChangefreq,
  sitemapPriority,
  setSitemapPriority,
  htmlSitemapIncluded,
  setHtmlSitemapIncluded,
  sitemapCategory,
  setSitemapCategory,
}: EditPageSitemapsTabProps) {
  return (
    <div className="space-y-6">
      {/* XML Sitemap */}
      <div className="p-4 rounded-xl border border-[var(--line-2)] bg-white space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileCode className="w-4 h-4 text-ink" />
            <span className="text-xs font-bold text-ink">Machine XML Sitemap (/sitemap.xml)</span>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={sitemapIncluded}
              onChange={(e) => setSitemapIncluded(e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[var(--ink)]"></div>
          </label>
        </div>
        <p className="text-xs text-[var(--fg-2)] leading-relaxed">
          Controls whether this URL is submitted to Google and Bing via `/sitemap.xml`.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <div>
            <label className="text-[11px] font-semibold text-ink block mb-1">
              Change Frequency
            </label>
            <CustomSelect
              options={[
                { label: 'daily', value: 'daily' },
                { label: 'weekly', value: 'weekly' },
                { label: 'monthly', value: 'monthly' },
                { label: 'yearly', value: 'yearly' },
              ]}
              value={sitemapChangefreq}
              onChange={(val) => setSitemapChangefreq(val as 'daily' | 'weekly' | 'monthly' | 'yearly')}
              sizeVariant="md"
            />
          </div>
          <div>
            <label className="text-[11px] font-semibold text-ink block mb-1">
              Priority (0.1 – 1.0)
            </label>
            <CustomSelect
              options={[
                { label: '1.0 (Highest - Homepage)', value: '1.0' },
                { label: '0.9 (Core Programme & Fees)', value: '0.9' },
                { label: '0.8 (Standard Pages)', value: '0.8' },
                { label: '0.5 (Secondary Pages)', value: '0.5' },
                { label: '0.3 (Legal & Policies)', value: '0.3' },
              ]}
              value={sitemapPriority}
              onChange={(val) => setSitemapPriority(val)}
              sizeVariant="md"
            />
          </div>
        </div>
      </div>

      {/* HTML Sitemap */}
      <div className="p-4 rounded-xl border border-[var(--line-2)] bg-white space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Globe className="w-4 h-4 text-ink" />
            <span className="text-xs font-bold text-ink">User-Facing HTML Sitemap (/sitemap)</span>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={htmlSitemapIncluded}
              onChange={(e) => setHtmlSitemapIncluded(e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[var(--ink)]"></div>
          </label>
        </div>
        <p className="text-xs text-[var(--fg-2)] leading-relaxed">
          Controls whether this URL appears in the human-navigable directory at `/sitemap`.
        </p>

        <div>
          <label className="text-[11px] font-semibold text-ink block mb-1">
            HTML Sitemap Categorization Card
          </label>
          <CustomSelect
            options={[
              { label: 'Programmes & Curriculum', value: 'Programmes & Curriculum' },
              { label: 'Admissions & Tuition', value: 'Admissions & Tuition' },
              { label: 'Campus & Studio', value: 'Campus & Studio' },
              { label: 'Student Stories & Work', value: 'Student Stories & Work' },
              { label: 'Editorial & Blog', value: 'Editorial & Blog' },
              { label: 'Policies & Compliance', value: 'Policies & Compliance' },
            ]}
            value={sitemapCategory}
            onChange={(val) => setSitemapCategory(val)}
            sizeVariant="md"
          />
        </div>
      </div>
    </div>
  )
}
