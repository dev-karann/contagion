'use client'

import React from 'react'
import { CustomSelect } from '@/components/ui/form/CustomSelect'

interface EditPageRobotsTabProps {
  robotsIndex: boolean
  setRobotsIndex: (val: boolean) => void
  robotsFollow: boolean
  setRobotsFollow: (val: boolean) => void
  robotsNoArchive: boolean
  setRobotsNoArchive: (val: boolean) => void
  robotsNoSnippet: boolean
  setRobotsNoSnippet: (val: boolean) => void
  robotsNoImageIndex: boolean
  setRobotsNoImageIndex: (val: boolean) => void
  robotsMaxImagePreview: 'large' | 'standard' | 'none'
  setRobotsMaxImagePreview: (val: 'large' | 'standard' | 'none') => void
}

export function EditPageRobotsTab({
  robotsIndex,
  setRobotsIndex,
  robotsFollow,
  setRobotsFollow,
  robotsNoArchive,
  setRobotsNoArchive,
  robotsNoSnippet,
  setRobotsNoSnippet,
  robotsNoImageIndex,
  setRobotsNoImageIndex,
  robotsMaxImagePreview,
  setRobotsMaxImagePreview,
}: EditPageRobotsTabProps) {
  return (
    <div className="space-y-6">
      <div className="p-4 rounded-xl bg-slate-50 border border-[var(--line-2)]">
        <h4 className="text-xs font-bold text-ink mb-1">Search Engine Crawler Directives</h4>
        <p className="text-xs text-[var(--fg-2)] leading-relaxed">
          Control how Google, Bing, and AI crawlers index this page and follow outbound links.
        </p>
      </div>

      {/* Index vs NoIndex */}
      <div className="space-y-2">
        <label className="text-xs font-bold text-ink block">Indexing Directive</label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Option 1: Index */}
          <label
            className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-all ${
              robotsIndex
                ? 'border-2 border-[var(--ink)] bg-slate-50 shadow-2xs'
                : 'border border-[var(--line-2)] bg-white hover:bg-slate-50/60'
            }`}
          >
            <input
              type="radio"
              name="robots-index-group"
              checked={robotsIndex}
              onChange={() => setRobotsIndex(true)}
              className="w-4 h-4 mt-0.5 rounded text-ink accent-[var(--ink)] cursor-pointer shrink-0"
            />
            <div className="min-w-0">
              <span className={`text-xs font-bold block ${robotsIndex ? 'text-ink' : 'text-slate-700'}`}>
                Index (index)
              </span>
              <p className="text-[11px] text-[var(--dim)] leading-snug mt-0.5">
                Allow search engines to index and show in results
              </p>
            </div>
          </label>

          {/* Option 2: No Index */}
          <label
            className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-all ${
              !robotsIndex
                ? 'border-2 border-rose-500 bg-rose-50/80 shadow-2xs'
                : 'border border-[var(--line-2)] bg-white hover:bg-slate-50/60'
            }`}
          >
            <input
              type="radio"
              name="robots-index-group"
              checked={!robotsIndex}
              onChange={() => setRobotsIndex(false)}
              className="w-4 h-4 mt-0.5 rounded text-rose-600 accent-rose-600 cursor-pointer shrink-0"
            />
            <div className="min-w-0">
              <span className={`text-xs font-bold block ${!robotsIndex ? 'text-rose-900' : 'text-slate-700'}`}>
                No Index (noindex)
              </span>
              <p className={`text-[11px] leading-snug mt-0.5 ${!robotsIndex ? 'text-rose-700' : 'text-[var(--dim)]'}`}>
                Hide from Google and all search results
              </p>
            </div>
          </label>
        </div>
      </div>

      {/* Follow vs NoFollow */}
      <div className="space-y-2">
        <label className="text-xs font-bold text-ink block">Link Following Directive</label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Option 1: Follow */}
          <label
            className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-all ${
              robotsFollow
                ? 'border-2 border-[var(--ink)] bg-slate-50 shadow-2xs'
                : 'border border-[var(--line-2)] bg-white hover:bg-slate-50/60'
            }`}
          >
            <input
              type="radio"
              name="robots-follow-group"
              checked={robotsFollow}
              onChange={() => setRobotsFollow(true)}
              className="w-4 h-4 mt-0.5 rounded text-ink accent-[var(--ink)] cursor-pointer shrink-0"
            />
            <div className="min-w-0">
              <span className={`text-xs font-bold block ${robotsFollow ? 'text-ink' : 'text-slate-700'}`}>
                Follow (follow)
              </span>
              <p className="text-[11px] text-[var(--dim)] leading-snug mt-0.5">
                Pass PageRank through page links
              </p>
            </div>
          </label>

          {/* Option 2: No Follow */}
          <label
            className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-all ${
              !robotsFollow
                ? 'border-2 border-slate-700 bg-slate-100 shadow-2xs'
                : 'border border-[var(--line-2)] bg-white hover:bg-slate-50/60'
            }`}
          >
            <input
              type="radio"
              name="robots-follow-group"
              checked={!robotsFollow}
              onChange={() => setRobotsFollow(false)}
              className="w-4 h-4 mt-0.5 rounded text-slate-700 accent-slate-700 cursor-pointer shrink-0"
            />
            <div className="min-w-0">
              <span className={`text-xs font-bold block ${!robotsFollow ? 'text-slate-900' : 'text-slate-700'}`}>
                No Follow (nofollow)
              </span>
              <p className="text-[11px] text-[var(--dim)] leading-snug mt-0.5">
                Do not crawl or pass credit through links
              </p>
            </div>
          </label>
        </div>
      </div>

      {/* Advanced Directives */}
      <div className="pt-4 border-t border-[var(--line-2)] space-y-3">
        <span className="text-xs font-bold text-ink block">Advanced Search Directives</span>

        <label
          className={`flex items-center gap-3 p-3.5 rounded-xl border cursor-pointer transition-all ${
            robotsNoArchive
              ? 'border-2 border-[var(--ink)] bg-slate-50 shadow-2xs'
              : 'border border-[var(--line-2)] bg-white hover:bg-slate-50/60'
          }`}
        >
          <input
            type="checkbox"
            checked={robotsNoArchive}
            onChange={(e) => setRobotsNoArchive(e.target.checked)}
            className="w-4 h-4 rounded text-ink accent-[var(--ink)] cursor-pointer"
          />
          <div>
            <div className="text-xs font-semibold text-ink">No Archive (noarchive)</div>
            <div className="text-[11px] text-[var(--dim)]">
              Do not show cached snapshot link in search engine results
            </div>
          </div>
        </label>

        <label
          className={`flex items-center gap-3 p-3.5 rounded-xl border cursor-pointer transition-all ${
            robotsNoSnippet
              ? 'border-2 border-[var(--ink)] bg-slate-50 shadow-2xs'
              : 'border border-[var(--line-2)] bg-white hover:bg-slate-50/60'
          }`}
        >
          <input
            type="checkbox"
            checked={robotsNoSnippet}
            onChange={(e) => setRobotsNoSnippet(e.target.checked)}
            className="w-4 h-4 rounded text-ink accent-[var(--ink)] cursor-pointer"
          />
          <div>
            <div className="text-xs font-semibold text-ink">No Snippet (nosnippet)</div>
            <div className="text-[11px] text-[var(--dim)]">
              Do not show text snippet or video preview in search engine results
            </div>
          </div>
        </label>

        <label
          className={`flex items-center gap-3 p-3.5 rounded-xl border cursor-pointer transition-all ${
            robotsNoImageIndex
              ? 'border-2 border-[var(--ink)] bg-slate-50 shadow-2xs'
              : 'border border-[var(--line-2)] bg-white hover:bg-slate-50/60'
          }`}
        >
          <input
            type="checkbox"
            checked={robotsNoImageIndex}
            onChange={(e) => setRobotsNoImageIndex(e.target.checked)}
            className="w-4 h-4 rounded text-ink accent-[var(--ink)] cursor-pointer"
          />
          <div>
            <div className="text-xs font-semibold text-ink">No Image Index (noimageindex)</div>
            <div className="text-[11px] text-[var(--dim)]">
              Prevent search engines from indexing images originating on this page
            </div>
          </div>
        </label>
      </div>

      {/* Max Image Preview with CustomSelect */}
      <div>
        <label className="text-xs font-bold text-ink block mb-1.5">Max Image Preview</label>
        <CustomSelect
          options={[
            { label: 'large (High-resolution preview snippet - Recommended)', value: 'large' },
            { label: 'standard (Standard thumbnail preview)', value: 'standard' },
            { label: 'none (Prevent image previews in SERP)', value: 'none' },
          ]}
          value={robotsMaxImagePreview}
          onChange={(val) => setRobotsMaxImagePreview(val as 'large' | 'standard' | 'none')}
          sizeVariant="md"
        />
      </div>
    </div>
  )
}
