'use client'

import React, { useState, useMemo } from 'react'
import Link from 'next/link'
import {
  Boxes,
  Search,
  ExternalLink,
  X,
  Check,
  Copy,
  Plus,
} from 'lucide-react'
import { type ContentBlock } from '@/db/schema'
import {
  ArticleCalloutCard,
  ArticleTakeaways,
  CustomHtmlRenderer,
  ArticleQuoteCard,
  ArticleStatCard,
  ArticleNoticeBanner,
  ArticleVideoCard,
} from '@/components/blog'
import { PICKER_CATEGORY_TABS } from '../types'
import { getSnippetForBlock } from '@/lib/blog/snippetHelper'

export { getSnippetForBlock }

function renderBlockVisual(
  type: string,
  props: Record<string, any>,
  contentBody: string,
  name?: string
) {
  if (type === 'custom_html' || type === 'html') {
    return <CustomHtmlRenderer html={contentBody} />
  }

  if (type === 'quote' || type === 'testimonial') {
    return (
      <ArticleQuoteCard
        quote={contentBody || props.quote || 'Quote body text goes here...'}
        authorName={props.authorName || 'Author Name'}
        authorRole={props.authorRole || 'Designation'}
        avatarSrc={props.avatarSrc}
        company={props.company}
      />
    )
  }

  if (type === 'stat' || type === 'metric') {
    return (
      <ArticleStatCard
        value={props.value || '₹2,000'}
        label={props.label || name || 'Metric Label'}
        subtext={props.subtext || contentBody}
        trendBadge={props.trendBadge}
        variant={props.variant || 'white'}
      />
    )
  }

  if (type === 'notice' || type === 'alert') {
    return (
      <ArticleNoticeBanner
        variant={props.variant || 'tip'}
        title={props.title}
        content={contentBody || 'Advisory notice description...'}
      />
    )
  }

  if (type === 'video' || type === 'media') {
    return (
      <ArticleVideoCard
        videoUrl={props.videoUrl || ''}
        title={props.title || name}
        caption={props.caption || contentBody}
      />
    )
  }

  if (type === 'takeaways') {
    return (
      <ArticleTakeaways
        title={props.title || 'Key takeaways'}
        items={
          contentBody
            ? contentBody
                .split('\n')
                .map((l) => l.replace(/^[-*•]\s*/, '').trim())
                .filter(Boolean)
            : ['Takeaway point 1', 'Takeaway point 2']
        }
      />
    )
  }

  return (
    <ArticleCalloutCard
      variant={props.variant || 'white'}
      overline={props.overline || 'Learn it by building it'}
      title={props.title || name || 'Callout Title'}
      description={contentBody || 'Description text...'}
      ctaText={props.ctaText || 'Learn more'}
      ctaHref={props.ctaHref || '/'}
      imageSrc={props.imageSrc}
      imageAlt={props.imageAlt}
    />
  )
}

export interface ComponentPickerModalProps {
  isOpen: boolean
  onClose: () => void
  contentBlocks: ContentBlock[]
  onInsertBlock: (block: ContentBlock) => void
  copiedSnippet: string | null
  onCopySnippet: (text: string) => void
}

export const ComponentPickerModal: React.FC<ComponentPickerModalProps> = ({
  isOpen,
  onClose,
  contentBlocks,
  onInsertBlock,
  copiedSnippet,
  onCopySnippet,
}) => {
  const [pickerCategory, setPickerCategory] = useState('All')
  const [pickerSearch, setPickerSearch] = useState('')

  const filteredContentBlocks = useMemo(() => {
    return contentBlocks.filter((b) => {
      const q = pickerSearch.toLowerCase().trim()
      const matchesSearch =
        !q ||
        b.name.toLowerCase().includes(q) ||
        b.slug.toLowerCase().includes(q) ||
        (b.description && b.description.toLowerCase().includes(q))
      const matchesCategory = pickerCategory === 'All' || b.category === pickerCategory
      return matchesSearch && matchesCategory
    })
  }, [contentBlocks, pickerSearch, pickerCategory])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-[60] grid place-items-center bg-slate-900/60 backdrop-blur-xs p-3 sm:p-5 animate-in fade-in duration-150">
      <div className="w-full max-w-5xl max-h-[90vh] rounded-2xl border border-[var(--line-2)] bg-white shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-150">
        {/* Modal Top Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--line-2)] bg-white shrink-0">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-amber-100 text-amber-800 shrink-0">
              <Boxes className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-ink">Blog Components &amp; Reusable Blocks</h3>
                <span className="font-mono text-2xs font-bold px-2 py-0.5 rounded-full bg-slate-100 text-fg-2 border border-slate-200">
                  {contentBlocks.length} Blocks
                </span>
              </div>
              <p className="text-xs text-fg-3 mt-0.5">
                Browse global synced CTAs and starter content templates. Copy shortcodes or insert directly at your cursor.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/admin/blogs/components"
              target="_blank"
              className="text-xs font-semibold text-blue-link hover:underline flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[var(--line-2)] bg-slate-50 hover:bg-slate-100 transition-colors"
              title="Open Component Studio in a new tab"
            >
              <span>Component Studio</span>
              <ExternalLink className="w-3 h-3" />
            </Link>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-500 hover:text-ink cursor-pointer transition-colors"
              title="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Filter and Search Bar */}
        <div className="px-6 py-3.5 border-b border-[var(--line-2)] bg-white shrink-0">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
            {/* Category Pills */}
            <div className="flex items-center gap-1 flex-wrap">
              {PICKER_CATEGORY_TABS.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setPickerCategory(cat)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    pickerCategory === cat
                      ? 'bg-ink text-white shadow-2xs'
                      : 'text-fg-2 hover:bg-slate-100 hover:text-ink'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Search Bar */}
            <div className="relative w-full lg:w-72 shrink-0">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={pickerSearch}
                onChange={(e) => setPickerSearch(e.target.value)}
                placeholder="Search component by name or slug..."
                className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-[var(--line-2)] bg-slate-50/70 text-ink placeholder:text-[var(--dim)] focus:outline-none focus:border-[var(--yellow)] transition-colors"
              />
            </div>
          </div>
        </div>

        {/* Scrollable Component Cards Grid */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-50/50">
          {filteredContentBlocks.length === 0 ? (
            <div className="text-center py-16 space-y-3">
              <div className="grid h-12 w-12 mx-auto place-items-center rounded-2xl bg-slate-100 text-slate-400">
                <Boxes className="w-6 h-6" />
              </div>
              <p className="text-sm font-semibold text-ink">No components matched your filter</p>
              <p className="text-xs text-fg-3 max-w-sm mx-auto">
                Try clearing your search query or choosing another category, or open the Component Studio to create a new component.
              </p>
              <button
                type="button"
                onClick={() => {
                  setPickerCategory('All')
                  setPickerSearch('')
                }}
                className="px-3.5 py-1.5 rounded-xl border border-[var(--line-2)] text-xs font-semibold bg-white hover:bg-slate-50 text-ink cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {filteredContentBlocks.map((block) => {
                const isSynced = block.blockMode === 'global_synced'
                const snippet = getSnippetForBlock(block)
                const tagOnly = `[[block:${block.slug}]]`
                const isTagCopied = copiedSnippet === tagOnly
                const isSnippetCopied = copiedSnippet === snippet

                return (
                  <div
                    key={block.id}
                    className="flex flex-col justify-between rounded-2xl border border-[var(--line-2)] bg-white p-5 shadow-2xs hover:shadow-md transition-shadow relative"
                  >
                    <div className="space-y-3.5">
                      {/* Top Badges */}
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span
                            className={`px-2 py-0.5 rounded-md font-mono text-[10.5px] font-bold border ${
                              isSynced
                                ? 'bg-blue-50 text-blue-900 border-blue-200'
                                : 'bg-emerald-50 text-emerald-900 border-emerald-200'
                            }`}
                          >
                            {isSynced ? '⚡ Global Synced' : '📝 Starter Template'}
                          </span>
                          <span className="px-2 py-0.5 rounded-md font-mono text-[10.5px] bg-slate-100 text-fg-2 border border-slate-200">
                            {block.category || 'Component'}
                          </span>
                        </div>
                      </div>

                      {/* Name & Description */}
                      <div>
                        <h4 className="text-sm font-bold text-ink">{block.name}</h4>
                        {block.description && (
                          <p className="text-xs text-fg-3 mt-0.5 line-clamp-2">{block.description}</p>
                        )}
                      </div>

                      {/* Code Tag Snippet Bar */}
                      <div className="flex items-center justify-between bg-slate-50 border border-[var(--line-2)] rounded-xl px-3 py-1.5 text-xs font-mono">
                        <span className="text-ink truncate max-w-[280px]">
                          {isSynced ? tagOnly : snippet.split('\n')[0]}
                        </span>
                        <button
                          type="button"
                          onClick={() => onCopySnippet(isSynced ? tagOnly : snippet)}
                          className="text-xs text-fg-3 hover:text-ink flex items-center gap-1 cursor-pointer shrink-0 ml-2"
                          title="Copy snippet"
                        >
                          {(isSynced ? isTagCopied : isSnippetCopied) ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-600" />
                              <span className="text-emerald-700 font-semibold">Copied!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3 text-slate-500" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>

                      {/* Miniature Component Visual Preview */}
                      <div className="rounded-xl border border-[var(--line-2)]/60 bg-slate-50/60 p-3 overflow-hidden">
                        <div className="text-[10px] font-mono uppercase tracking-wider text-fg-3 mb-2 flex items-center justify-between">
                          <span>Visual Preview</span>
                          <span className="font-semibold text-ink bg-slate-200/80 px-1.5 py-0.2 rounded">
                            {block.componentType}
                          </span>
                        </div>

                        <div className="scale-[0.88] origin-top-left pointer-events-none select-none max-h-48 overflow-hidden">
                          {renderBlockVisual(
                            block.componentType,
                            (block.props as Record<string, any>) || {},
                            block.contentBody || '',
                            block.name
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Card Bottom Actions: Copy Tag / Template & Insert at Cursor */}
                    <div className="flex items-center justify-between gap-2 pt-4 mt-4 border-t border-[var(--line-2)]">
                      <button
                        type="button"
                        onClick={() => onCopySnippet(isSynced ? tagOnly : snippet)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer shadow-3xs ${
                          (isSynced ? isTagCopied : isSnippetCopied)
                            ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                            : 'border-[var(--line-2)] bg-white text-fg-2 hover:text-ink hover:bg-slate-50'
                        }`}
                        title={isSynced ? 'Copy tag [[block:...]]' : 'Copy editable markdown template'}
                      >
                        {(isSynced ? isTagCopied : isSnippetCopied) ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="w-3.5 h-3.5 text-slate-500" />
                        )}
                        <span>
                          {(isSynced ? isTagCopied : isSnippetCopied)
                            ? 'Copied!'
                            : isSynced
                            ? 'Copy Tag'
                            : 'Copy Template'}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onInsertBlock(block)}
                        className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-yellow border border-yellow text-ink text-xs font-bold hover:opacity-90 transition-opacity cursor-pointer shadow-3xs active:scale-[0.99]"
                        title="Insert directly at the current cursor position in the article editor"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Insert at Cursor</span>
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Modal Bottom Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-[var(--line-2)] bg-white shrink-0">
          <div className="text-xs text-fg-3">
            Showing <strong className="text-ink font-semibold">{filteredContentBlocks.length}</strong> of{' '}
            <strong className="text-ink font-semibold">{contentBlocks.length}</strong> components
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-[var(--line-2)] text-xs font-semibold text-fg-2 hover:bg-slate-50 cursor-pointer transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}
