'use client'

import React, { useState, useTransition, useMemo } from 'react'
import Image from 'next/image'
import {
  Save,
  Globe,
  Sparkles,
  Bot,
  Search,
  ExternalLink,
  Layers,
  CheckCircle2,
  AlertCircle,
  Plus,
  Trash2,
  FileCode,
  Image as ImageIcon,
  UploadCloud,
  X,
  RotateCcw,
  Monitor,
  Smartphone,
} from 'lucide-react'
import { PageMetadataData } from '@/lib/seo/types'
import { savePageMetadataAction } from '@/app/(admin)/_actions/seoActions'
import { Drawer } from '@/components/ui/Drawer'
import { CustomSelect } from '@/components/ui/form/CustomSelect'
import { MultiSelectCombobox } from '@/components/ui/form/MultiSelectCombobox'
import { MediaPickerModal } from '@/components/admin/MediaPickerModal'
import { resolveTitleTemplate, GLOBAL_TITLE_VARIABLES } from '@/lib/seo/titleResolver'
import { getSiteBaseUrl } from '@/lib/seo/siteUrl'
import { EditPageRobotsTab } from './drawer/EditPageRobotsTab'
import { EditPageAeoTab } from './drawer/EditPageAeoTab'
import { EditPageSitemapsTab } from './drawer/EditPageSitemapsTab'

const DEFAULT_FOCUS_KEYWORDS = [
  'AI Product Design',
  'Agentic AI',
  'AI Course in Pune',
  'UI UX Training Pune',
  'AI Agent Prototyping',
  'No-Code AI Automation',
  'LLM Orchestration',
  'Prompt Engineering',
  'RAG Systems',
  'AI Feature Evaluation',
  'Responsible AI & Governance',
  'Product Design Studio',
  'Shivajinagar Pune',
  'Career Transition',
  'Design Systems',
  'Portfolio & Capstone',
]

interface EditPageSeoDrawerProps {
  page: PageMetadataData
  onClose: () => void
  onSaved: () => void
  initialTab?: 'seo' | 'robots' | 'aeo' | 'sitemaps'
}

export function EditPageSeoDrawer({
  page,
  onClose,
  onSaved,
  initialTab = 'seo',
}: EditPageSeoDrawerProps) {
  const [isPending, startTransition] = useTransition()
  const [activeTab, setActiveTab] = useState<'seo' | 'robots' | 'aeo' | 'sitemaps'>(initialTab)
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null)
  const [isMediaPickerOpen, setIsMediaPickerOpen] = useState(false)
  const [serpDevice, setSerpDevice] = useState<'desktop' | 'mobile'>('desktop')

  const activeBaseUrl = getSiteBaseUrl()
  const activeDisplayHost = activeBaseUrl.replace(/^https?:\/\//, '')

  // Form State
  const [metaTitle, setMetaTitle] = useState(page.metaTitle || '')
  const [metaDescription, setMetaDescription] = useState(page.metaDescription || '')
  const [keywords, setKeywords] = useState(page.keywords || '')

  // Focus Keywords parsing & combined options for MultiSelectCombobox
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
  const [canonicalUrl, setCanonicalUrl] = useState(page.canonicalUrl || '')
  const [ogTitle, setOgTitle] = useState(page.ogTitle || '')
  const [ogDescription, setOgDescription] = useState(page.ogDescription || '')
  const [ogImage, setOgImage] = useState(
    page.ogImage === '/studio-incubator-og.png' ? '' : (page.ogImage || '')
  )

  // Robots State
  const [robotsIndex, setRobotsIndex] = useState(page.robotsIndex)
  const [robotsFollow, setRobotsFollow] = useState(page.robotsFollow)
  const [robotsNoArchive, setRobotsNoArchive] = useState(page.robotsNoArchive)
  const [robotsNoSnippet, setRobotsNoSnippet] = useState(page.robotsNoSnippet)
  const [robotsNoImageIndex, setRobotsNoImageIndex] = useState(page.robotsNoImageIndex)
  const [robotsMaxImagePreview, setRobotsMaxImagePreview] = useState<'large' | 'standard' | 'none'>(
    page.robotsMaxImagePreview || 'large'
  )

  // Sitemaps State
  const [sitemapIncluded, setSitemapIncluded] = useState(page.sitemapIncluded)
  const [htmlSitemapIncluded, setHtmlSitemapIncluded] = useState(page.htmlSitemapIncluded)
  const [sitemapCategory, setSitemapCategory] = useState(page.sitemapCategory || 'Programmes & Curriculum')
  const [sitemapPriority, setSitemapPriority] = useState(page.sitemapPriority || '0.8')
  const [sitemapChangefreq, setSitemapChangefreq] = useState(page.sitemapChangefreq || 'weekly')

  // AEO State
  const [aeoDirectAnswer, setAeoDirectAnswer] = useState(page.aeoDirectAnswer || '')
  const [keyTakeaways, setKeyTakeaways] = useState<string[]>(
    page.aeoKeyTakeaways && page.aeoKeyTakeaways.length > 0 ? page.aeoKeyTakeaways : ['']
  )
  const [speakableSelector, setSpeakableSelector] = useState(page.aeoSpeakableSelector || '.aeo-summary, h1, .lead-p')
  const [targetQueries, setTargetQueries] = useState<string[]>(
    page.aeoTargetQueries && page.aeoTargetQueries.length > 0 ? page.aeoTargetQueries : ['']
  )

  const evaluatedSerpTitle = resolveTitleTemplate({
    template: metaTitle,
    pageTitle: page.pageName,
    fallback: `${page.pageName} | Studio Incubator Pune`,
  })

  // Google SERP Character Limits:
  // Desktop: Title truncates at ~60 chars; Snippet/Description truncates at ~160 chars.
  // Mobile: Title wraps up to ~70 chars; Snippet/Description truncates at ~125 chars.
  const titleCharLimit = serpDevice === 'desktop' ? 60 : 70
  const descCharLimit = serpDevice === 'desktop' ? 160 : 125

  const isTitleOverLimit = evaluatedSerpTitle.length > titleCharLimit
  const truncatedSerpTitle = isTitleOverLimit
    ? evaluatedSerpTitle.slice(0, titleCharLimit).trim() + '...'
    : evaluatedSerpTitle

  const rawDescription =
    metaDescription.trim() ||
    '12-week AI Product Design and Agentic AI course in Shivajinagar, Pune. Agents, RAG, automation, governance. No coding. Build and defend real AI products.'
  const isDescOverLimit = rawDescription.length > descCharLimit
  const truncatedSerpDescription = isDescOverLimit
    ? rawDescription.slice(0, descCharLimit).trim() + '...'
    : rawDescription

  const handleAddTakeaway = () => {
    setKeyTakeaways([...keyTakeaways, ''])
  }

  const handleRemoveTakeaway = (index: number) => {
    setKeyTakeaways(keyTakeaways.filter((_, i) => i !== index))
  }

  const handleUpdateTakeaway = (index: number, val: string) => {
    const updated = [...keyTakeaways]
    updated[index] = val
    setKeyTakeaways(updated)
  }

  const handleAddQuery = () => {
    setTargetQueries([...targetQueries, ''])
  }

  const handleRemoveQuery = (index: number) => {
    setTargetQueries(targetQueries.filter((_, i) => i !== index))
  }

  const handleUpdateQuery = (index: number, val: string) => {
    const updated = [...targetQueries]
    updated[index] = val
    setTargetQueries(updated)
  }

  const handleSave = () => {
    setFeedback(null)
    startTransition(async () => {
      const filteredTakeaways = keyTakeaways.map((t) => t.trim()).filter((t) => t.length > 0)
      const filteredQueries = targetQueries.map((q) => q.trim()).filter((q) => q.length > 0)

      const res = await savePageMetadataAction({
        routePath: page.routePath,
        pageName: page.pageName,
        category: page.category,
        metaTitle: metaTitle.trim(),
        metaDescription: metaDescription.trim(),
        keywords: keywords.trim(),
        canonicalUrl: canonicalUrl.trim(),
        ogTitle: ogTitle.trim(),
        ogDescription: ogDescription.trim(),
        ogImage: ogImage.trim(),
        robotsIndex,
        robotsFollow,
        robotsNoArchive,
        robotsNoSnippet,
        robotsNoImageIndex,
        robotsMaxImagePreview,
        sitemapIncluded,
        htmlSitemapIncluded,
        sitemapCategory,
        sitemapPriority,
        sitemapChangefreq: sitemapChangefreq as PageMetadataData['sitemapChangefreq'],
        aeoDirectAnswer: aeoDirectAnswer.trim(),
        aeoKeyTakeaways: filteredTakeaways,
        aeoSpeakableSelector: speakableSelector.trim(),
        aeoTargetQueries: filteredQueries,
      })

      if (res.success) {
        setFeedback({ type: 'success', message: res.message })
        setTimeout(() => {
          onSaved()
          onClose()
        }, 700)
      } else {
        setFeedback({ type: 'error', message: res.message })
      }
    })
  }

  return (
    <>
      <Drawer
        isOpen={true}
        onClose={onClose}
        size="2xl"
        badge={
          <span className="font-mono text-2xs uppercase tracking-wider text-[var(--dim)]">
            {page.category.replace('_', ' ')}
          </span>
        }
        title={
          <div className="flex items-center gap-2">
            <span>{page.pageName}</span>
            <a
              href={page.routePath}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-mono font-normal text-[var(--blue-link)] hover:underline"
              title="Open live page in new tab"
            >
              <span>{page.routePath}</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        }
        description="Configure meta tags, robots crawler indexing, AI direct answers, and dual sitemap rules."
        subHeader={
          <div className="flex -mb-px">
            <button
              type="button"
              onClick={() => setActiveTab('seo')}
              className={`py-3 px-3.5 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
                activeTab === 'seo'
                  ? 'border-[var(--ink)] text-ink'
                  : 'border-transparent text-[var(--dim)] hover:text-ink'
              }`}
            >
              SEO &amp; Social
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('robots')}
              className={`py-3 px-3.5 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
                activeTab === 'robots'
                  ? 'border-[var(--ink)] text-ink'
                  : 'border-transparent text-[var(--dim)] hover:text-ink'
              }`}
            >
              Robots &amp; Indexing
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('aeo')}
              className={`py-3 px-3.5 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
                activeTab === 'aeo'
                  ? 'border-[var(--ink)] text-ink'
                  : 'border-transparent text-[var(--dim)] hover:text-ink'
              }`}
            >
              AEO &amp; AI Search
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('sitemaps')}
              className={`py-3 px-3.5 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
                activeTab === 'sitemaps'
                  ? 'border-[var(--ink)] text-ink'
                  : 'border-transparent text-[var(--dim)] hover:text-ink'
              }`}
            >
              Dual Sitemaps
            </button>
          </div>
        }
        footer={
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-[var(--fg-2)] hover:text-ink transition-colors"
              >
                Cancel
              </button>
              {page.category === 'blog' && page.routePath.startsWith('/blog/') && (
                <a
                  href="/admin/blogs"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--line-2)] text-xs font-semibold text-ink bg-white hover:bg-slate-50 transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-blue-link" />
                  <span>Edit in Blog CMS</span>
                </a>
              )}
            </div>

            <button
              type="button"
              onClick={handleSave}
              disabled={isPending}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--yellow)] border border-yellow text-ink font-semibold text-xs shadow-2xs hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{isPending ? 'Saving...' : 'Save & Publish Overrides'}</span>
            </button>
          </div>
        }
      >
        <div className="space-y-5">
          {feedback && (
            <div
              className={`p-3.5 rounded-xl text-xs flex items-center gap-2.5 ${
                feedback.type === 'success'
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  : 'bg-rose-50 text-rose-800 border border-rose-200'
              }`}
            >
              {feedback.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              )}
              <span>{feedback.message}</span>
            </div>
          )}

          {/* TAB 1: SEO & SOCIAL */}
          {activeTab === 'seo' && (
            <div className="space-y-5 pt-1">
              {/* Google Search Live SERP Simulator */}
              <div className="p-4 sm:p-5 rounded-2xl bg-slate-50/80 border border-[var(--line-2)] space-y-3 shadow-2xs">
                {/* Header & Device Switcher */}
                <div className="flex items-center justify-between pb-2 border-b border-[var(--line-2)]">
                  <div className="flex items-center gap-1.5 text-[10.5px] font-mono uppercase tracking-wider text-[var(--dim)]">
                    <Search className="w-3.5 h-3.5 text-blue-600" />
                    <span className="font-semibold text-ink">Google Live SERP Simulator</span>
                  </div>

                  <div className="flex items-center p-0.5 bg-slate-200/80 rounded-lg shrink-0">
                    <button
                      type="button"
                      onClick={() => setSerpDevice('desktop')}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all cursor-pointer ${
                        serpDevice === 'desktop'
                          ? 'bg-white text-ink shadow-2xs'
                          : 'text-[var(--dim)] hover:text-ink'
                      }`}
                    >
                      <Monitor className="w-3.5 h-3.5" />
                      <span>Desktop</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSerpDevice('mobile')}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all cursor-pointer ${
                        serpDevice === 'mobile'
                          ? 'bg-white text-ink shadow-2xs'
                          : 'text-[var(--dim)] hover:text-ink'
                      }`}
                    >
                      <Smartphone className="w-3.5 h-3.5" />
                      <span>Mobile</span>
                    </button>
                  </div>
                </div>

                {/* DEVICE VIEW: DESKTOP */}
                {serpDevice === 'desktop' && (
                  <div className="p-4 bg-white rounded-xl border border-[var(--line-2)] space-y-1.5 max-w-[620px] shadow-2xs">
                    {/* Desktop Google Favicon & Breadcrumb */}
                    <div className="flex items-center gap-2 text-xs">
                      <div className="w-4 h-4 rounded-full bg-[var(--yellow)] border border-yellow flex items-center justify-center text-[9px] font-bold text-ink shrink-0">
                        S
                      </div>
                      <div className="flex items-center gap-1.5 truncate text-[12px] font-sans">
                        <span className="font-semibold text-[#202124]">Studio Incubator</span>
                        <span className="text-[#5f6368] text-[11px] font-mono">
                          {activeBaseUrl}{page.routePath === '/' ? '' : ` › ${page.routePath.replace(/^\//, '')}`}
                        </span>
                      </div>
                    </div>

                    {/* Title Link */}
                    <div
                      className="text-[18px] font-normal text-[#1a0dab] leading-snug hover:underline cursor-pointer break-words"
                      title={evaluatedSerpTitle}
                    >
                      {truncatedSerpTitle}
                    </div>

                    {/* Description Snippet */}
                    <div className="text-[13px] text-[#4d5156] leading-relaxed break-words">
                      {truncatedSerpDescription}
                    </div>
                  </div>
                )}

                {/* DEVICE VIEW: MOBILE */}
                {serpDevice === 'mobile' && (
                  <div className="max-w-[360px] mx-auto p-3.5 bg-white rounded-2xl border border-[var(--line-2)] shadow-xs space-y-2">
                    {/* Mobile Google Header */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="w-6 h-6 rounded-full bg-[var(--yellow)] border border-yellow flex items-center justify-center text-[10px] font-bold text-ink shrink-0">
                          S
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-[#202124] truncate">Studio Incubator</div>
                          <div className="text-[10px] text-[#5f6368] font-mono truncate">
                            {activeDisplayHost}{page.routePath === '/' ? '' : ` › ${page.routePath.replace(/^\//, '')}`}
                          </div>
                        </div>
                      </div>
                      <span className="text-[#5f6368] text-xs font-bold px-1">⋮</span>
                    </div>

                    {/* Mobile Title */}
                    <div
                      className="text-[15px] font-medium text-[#1a0dab] leading-snug hover:underline cursor-pointer break-words"
                      title={evaluatedSerpTitle}
                    >
                      {truncatedSerpTitle}
                    </div>

                    {/* Mobile Description */}
                    <div className="text-[12px] text-[#4d5156] leading-relaxed break-words">
                      {truncatedSerpDescription}
                    </div>
                  </div>
                )}

                {/* Truncation & Limit Health Indicator */}
                <div className="pt-1 flex flex-wrap items-center gap-2 text-2xs font-mono">
                  {isTitleOverLimit ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200 font-semibold">
                      <span>Google cuts off title:</span>
                      <strong>{evaluatedSerpTitle.length}/{titleCharLimit} chars (+{evaluatedSerpTitle.length - titleCharLimit})</strong>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold">
                      <span>Title fits: {evaluatedSerpTitle.length}/{titleCharLimit} chars</span>
                    </span>
                  )}

                  {isDescOverLimit ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200 font-semibold">
                      <span>Google cuts off snippet:</span>
                      <strong>{rawDescription.length}/{descCharLimit} chars (+{rawDescription.length - descCharLimit})</strong>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold">
                      <span>Snippet fits: {rawDescription.length}/{descCharLimit} chars</span>
                    </span>
                  )}
                </div>
              </div>

              {/* Meta Title with Dynamic Variable Chips */}
              <div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 mb-1.5">
                  <div className="flex items-center gap-2">
                    <label className="text-xs font-semibold text-ink">Page Meta Title</label>
                    <div className="flex items-center gap-1">
                      {GLOBAL_TITLE_VARIABLES.filter((v) => v.token !== '{{page_title}}').map((v) => (
                        <button
                          key={v.token}
                          type="button"
                          onClick={() => {
                            setMetaTitle((prev) => (prev ? `${prev} ${v.token}` : `${page.pageName} ${v.token}`))
                          }}
                          className="px-1.5 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-[10px] font-mono text-[var(--fg-2)] hover:text-ink transition-colors cursor-pointer"
                          title={`Click to insert ${v.token}`}
                        >
                          + {v.token}
                        </button>
                      ))}
                    </div>
                  </div>
                  <span
                    className={`text-[11px] font-mono ${
                      evaluatedSerpTitle.length >= 50 && evaluatedSerpTitle.length <= titleCharLimit
                        ? 'text-emerald-600 font-semibold'
                        : evaluatedSerpTitle.length > titleCharLimit
                          ? 'text-amber-600 font-semibold'
                          : 'text-[var(--dim)]'
                    }`}
                  >
                    {evaluatedSerpTitle.length}/{titleCharLimit} chars ({serpDevice})
                  </span>
                </div>
                <input
                  type="text"
                  value={metaTitle}
                  onChange={(e) => setMetaTitle(e.target.value)}
                  placeholder={`e.g. ${page.pageName} {{separator}} {{site_name}}`}
                  className="w-full text-xs py-2.5 px-3 rounded-xl border border-[var(--line-2)] bg-white text-ink transition-all font-sans"
                />
                {metaTitle.includes('{{') && (
                  <p className="text-[11px] text-[var(--fg-3)] mt-1 font-mono">
                    Resolves to: <span className="text-ink font-semibold">{evaluatedSerpTitle}</span>
                  </p>
                )}
              </div>

              {/* Meta Description */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-ink">Meta Description</label>
                  <span
                    className={`text-[11px] font-mono ${
                      metaDescription.length >= (serpDevice === 'desktop' ? 120 : 90) &&
                      metaDescription.length <= descCharLimit
                        ? 'text-emerald-600 font-semibold'
                        : metaDescription.length > descCharLimit
                          ? 'text-amber-600 font-semibold'
                          : 'text-[var(--dim)]'
                    }`}
                  >
                    {metaDescription.length}/{descCharLimit} chars ({serpDevice})
                  </span>
                </div>
                <textarea
                  rows={3}
                  value={metaDescription}
                  onChange={(e) => setMetaDescription(e.target.value)}
                  placeholder="Concise 1-2 sentence description explaining the page value to human searchers."
                  className="w-full text-xs py-2.5 px-3 rounded-xl border border-[var(--line-2)] bg-white text-ink transition-all resize-none leading-relaxed"
                />
              </div>

              {/* Focus Keywords */}
              <div>
                <label className="text-xs font-semibold text-ink block mb-1.5">
                  Focus Keywords &amp; Topics
                </label>
                <MultiSelectCombobox
                  options={keywordOptions}
                  values={parsedKeywords}
                  onChange={(newKeywords) => setKeywords(newKeywords.join(', '))}
                  placeholder="Select focus keywords or type custom terms..."
                  searchPlaceholder="Search or type new keyword..."
                  createOptionLabel={(q) => `+ Add "${q}" as focus keyword`}
                  allowCustom
                />
                <p className="text-[11px] text-[var(--dim)] mt-1">
                  Click terms to toggle or type custom keywords and press Enter.
                </p>
              </div>

              {/* Canonical URL */}
              <div>
                <label className="text-xs font-semibold text-ink block mb-1.5">
                  Canonical URL Override
                </label>
                <input
                  type="url"
                  value={canonicalUrl}
                  onChange={(e) => setCanonicalUrl(e.target.value)}
                  placeholder={`${activeBaseUrl}/your-page`}
                  className="w-full text-xs py-2.5 px-3 rounded-xl border border-[var(--line-2)] bg-white text-ink transition-all font-mono"
                />
                <p className="text-[11px] text-[var(--dim)] mt-1">
                  Leave blank to use default self-referencing canonical URL
                </p>
              </div>

              {/* Social / Open Graph Overrides with Integrated Media Library */}
              <div className="pt-4 border-t border-[var(--line-2)] space-y-4">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-ink">Social Sharing (OpenGraph & Twitter Card)</span>
                </div>

                <div>
                  <label className="text-xs font-semibold text-ink block mb-1">OG Social Title</label>
                  <input
                    type="text"
                    value={ogTitle}
                    onChange={(e) => setOgTitle(e.target.value)}
                    placeholder="Defaults to meta title if blank"
                    className="w-full text-xs py-2.5 px-3 rounded-xl border border-[var(--line-2)] bg-white text-ink"
                  />
                </div>

                {/* Social Card Image with Media Library Picker */}
                <div>
                  <label className="text-xs font-semibold text-ink block mb-1.5">
                    Social Card Image (1200 x 630px recommended)
                  </label>

                  {/* Visual Image Preview Card */}
                  <div className="p-3.5 rounded-2xl border border-[var(--line-2)] bg-slate-50 space-y-3">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                      {ogImage && ogImage !== '/studio-incubator-og.png' ? (
                        <div className="relative w-36 h-20 rounded-xl overflow-hidden border border-[var(--line-2)] bg-white shrink-0 shadow-2xs">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={ogImage}
                            alt="Social preview"
                            className="w-full h-full object-cover"
                            onError={() => setOgImage('')}
                          />
                        </div>
                      ) : (
                        <div className="w-36 h-20 rounded-xl border border-dashed border-slate-300 bg-white flex flex-col items-center justify-center text-[var(--dim)] shrink-0">
                          <ImageIcon className="w-6 h-6 text-slate-400" />
                          <span className="text-[10px] mt-1 font-mono">Inheriting default</span>
                        </div>
                      )}

                      <div className="flex-1 space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setIsMediaPickerOpen(true)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-black transition-colors shadow-2xs cursor-pointer"
                          >
                            <ImageIcon className="w-3.5 h-3.5 text-[var(--yellow)]" />
                            <span>{ogImage && ogImage !== '/studio-incubator-og.png' ? 'Change Image' : 'Select / Upload from Media Library'}</span>
                          </button>

                          {ogImage && ogImage !== '/studio-incubator-og.png' && (
                            <button
                              type="button"
                              onClick={() => setOgImage('')}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white border border-[var(--line-2)] text-xs text-[var(--dim)] hover:text-ink transition-colors cursor-pointer"
                              title="Reset to inherit sitewide default image"
                            >
                              <RotateCcw className="w-3 h-3" />
                              <span>Reset to Default</span>
                            </button>
                          )}
                        </div>
                        <p className="text-[11px] text-[var(--dim)] leading-relaxed">
                          {ogImage && ogImage !== '/studio-incubator-og.png'
                            ? 'Custom social card for this page. Click Reset to Default to revert to sitewide image.'
                            : 'Currently inheriting the sitewide default social image. Select an asset to override.'}
                        </p>
                      </div>
                    </div>

                    {/* Direct URL Input fallback */}
                    <input
                      type="text"
                      value={ogImage === '/studio-incubator-og.png' ? '' : ogImage}
                      onChange={(e) => setOgImage(e.target.value)}
                      placeholder="Inheriting sitewide default (or enter custom image URL)"
                      className="w-full text-xs py-2 px-3 rounded-xl border border-[var(--line-2)] bg-white text-ink font-mono text-[11px]"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: ROBOTS & INDEXING */}
          {activeTab === 'robots' && (
            <EditPageRobotsTab
              robotsIndex={robotsIndex}
              setRobotsIndex={setRobotsIndex}
              robotsFollow={robotsFollow}
              setRobotsFollow={setRobotsFollow}
              robotsNoArchive={robotsNoArchive}
              setRobotsNoArchive={setRobotsNoArchive}
              robotsNoSnippet={robotsNoSnippet}
              setRobotsNoSnippet={setRobotsNoSnippet}
              robotsNoImageIndex={robotsNoImageIndex}
              setRobotsNoImageIndex={setRobotsNoImageIndex}
              robotsMaxImagePreview={robotsMaxImagePreview}
              setRobotsMaxImagePreview={setRobotsMaxImagePreview}
            />
          )}

          {/* TAB 3: AEO & AI SEARCH */}
          {activeTab === 'aeo' && (
            <EditPageAeoTab
              aeoDirectAnswer={aeoDirectAnswer}
              setAeoDirectAnswer={setAeoDirectAnswer}
              keyTakeaways={keyTakeaways}
              onAddTakeaway={handleAddTakeaway}
              onUpdateTakeaway={handleUpdateTakeaway}
              onRemoveTakeaway={handleRemoveTakeaway}
              speakableSelector={speakableSelector}
              setSpeakableSelector={setSpeakableSelector}
              targetQueries={targetQueries}
              onAddQuery={handleAddQuery}
              onUpdateQuery={handleUpdateQuery}
              onRemoveQuery={handleRemoveQuery}
            />
          )}

          {/* TAB 4: DUAL SITEMAPS */}
          {activeTab === 'sitemaps' && (
            <EditPageSitemapsTab
              sitemapIncluded={sitemapIncluded}
              setSitemapIncluded={setSitemapIncluded}
              sitemapChangefreq={sitemapChangefreq}
              setSitemapChangefreq={setSitemapChangefreq}
              sitemapPriority={sitemapPriority}
              setSitemapPriority={setSitemapPriority}
              htmlSitemapIncluded={htmlSitemapIncluded}
              setHtmlSitemapIncluded={setHtmlSitemapIncluded}
              sitemapCategory={sitemapCategory}
              setSitemapCategory={setSitemapCategory}
            />
          )}
        </div>
      </Drawer>

      {/* Media Picker Modal */}
      {isMediaPickerOpen && (
        <MediaPickerModal
          isOpen={isMediaPickerOpen}
          onClose={() => setIsMediaPickerOpen(false)}
          acceptedTypes="image"
          title="Select or Upload Social Card Image"
          context="seo"
          initialFolderSlug="seo-social"
          onSelect={(selected) => {
            setOgImage(selected.url)
            setIsMediaPickerOpen(false)
          }}
        />
      )}
    </>
  )
}
