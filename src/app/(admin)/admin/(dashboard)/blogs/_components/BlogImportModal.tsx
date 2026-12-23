'use client'

import React, { useEffect, useRef, useState } from 'react'
import { X, Sparkles, AlertCircle, AlertTriangle, CheckCircle2, ArrowLeft } from 'lucide-react'
import {
  parseImportedBlogContentWithReport,
  type ImportedBlogPostData,
  type ParsedImportReport,
} from '@/lib/blog/importParser'
import { SlugAvailabilityBadge } from './SlugAvailabilityBadge'

export interface BlogImportSubmitMeta {
  slugOverride?: string
  parseWarnings: string[]
}

interface BlogImportModalProps {
  isOpen: boolean
  onClose: () => void
  onImport: (data: ImportedBlogPostData, meta?: BlogImportSubmitMeta) => void | Promise<void>
  /** When true (e.g. opened inside active Blog Editor), shows full-replacement warning & confirm step */
  warnOnReplace?: boolean
  currentArticleTitle?: string
  /** Excluded post ID during live slug checks when replacing an existing editor article */
  currentPostId?: number
}

const SAMPLE_COMPLETE_JSON = JSON.stringify(
  {
    title: 'How to design human-in-the-loop approval flows for AI agents',
    slug: 'human-in-the-loop-approval-flows-ai-agents',
    categorySlug: 'agentic-ai',
    tags: ['AI agents', 'AI product design', 'For designers'],
    status: 'draft',
    updatedDateText: '3 Dec 2026',
    readingTime: '5 min read',
    authorName: 'Juily Gite',
    featuredImage: '/images/card-designers-ai-product-design-course-pune.jpg',
    featuredImageAlt: 'Designers reviewing an AI approval checkpoint diagram',
    showFeaturedImageOnPage: true,
    preText:
      'An AI expense assistant auto-approves a ₹48,000 vendor invoice with a typo in the GST number. Nobody saw it happen until the audit.',
    showPreTextOnPage: true,
    inShortLabel: 'In short · Human-in-the-loop approval flows',
    inShortText:
      'Human-in-the-loop checkpoints decide where software acts autonomously and where a person must approve before irreversible consequences occur.',
    showInShortOnPage: true,
    contentMarkdown:
      '## Why confirmation popups are not governance\n\nMost teams slap a confirmation modal onto every AI action. Users get fatigued and click approve blindly.\n\n[[block:takeaways title="Key takeaways"]]\n- Gate actions by reversibility and financial risk, not guesswork.\n- Surface agent reasoning and source evidence right beside the Approve button.\n[[/block]]\n\n[[block:cohort-1-launch]]',
    faqTitle: 'Questions about AI approval workflows',
    faqs: [
      {
        question: 'When should an AI agent ask for human approval?',
        answer:
          'Require approval whenever an action sends external communication, moves money, mutates production records, or falls below confidence thresholds.',
      },
      {
        question: 'Can designers prototype approval flows without engineering?',
        answer:
          'Yes. Studio Incubator cohorts prototype live agent escalation queues in {{duration}} with no coding required to start.',
      },
    ],
    metaTitle: 'Human-in-the-Loop AI Approval Flows | Studio Incubator',
    metaDescription:
      'Practical guide for product designers on gating autonomous AI actions with risk tiers and fast human escalation.',
    keywords: 'Agentic AI, Human-in-the-Loop UX, AI Product Design',
    sidebarCohortOverride: { hide: false },
  },
  null,
  2
)

const SAMPLE_MARKDOWN_FRONTMATTER = `---
title: "5 n8n automations a non-coder can build in a week"
slug: "n8n-automations-non-coder"
categorySlug: "building-ai"
tags: ["AI agents", "Building AI", "For designers"]
status: "draft"
authorName: "Jitendra Bhavsar (JB)"
featuredImage: "/images/card-developers-ai-product-design-course-pune.jpg"
featuredImageAlt: "n8n workflow automation diagram"
showFeaturedImageOnPage: false
showPreTextOnPage: true
showInShortOnPage: true
preText: "Every Monday morning someone copies enquiries from a website form into a sheet, then WhatsApps each person by hand."
inShortLabel: "In short · Practical n8n automations"
inShortText: "n8n lets designers and operators connect forms, CRMs, and LLMs visually without writing backend boilerplate."
faqTitle: "Questions about n8n automations"
keywords: "No-Code AI Automation, n8n, AI Workflows"
faqs:
  - question: "Do I need to code to use n8n?"
    answer: "No. Visual nodes handle webhooks, filtering, and AI prompts out of the box."
---
## What n8n actually does

Most teams waste hours copying structured messages between apps every week.

[[block:cohort-1-launch]]`

export const BlogImportModal: React.FC<BlogImportModalProps> = ({
  isOpen,
  onClose,
  onImport,
  warnOnReplace = false,
  currentArticleTitle,
  currentPostId,
}) => {
  const [rawText, setRawText] = useState('')
  const [slugOverride, setSlugOverride] = useState('')
  const [liveReport, setLiveReport] = useState<ParsedImportReport | null>(null)
  const [pendingWarnings, setPendingWarnings] = useState<string[]>([])
  const [error, setError] = useState<string | null>(null)
  const [isImporting, setIsImporting] = useState(false)
  const [pendingPreview, setPendingPreview] = useState<ImportedBlogPostData | null>(null)
  const lastParsedTextRef = useRef<string>('')

  useEffect(() => {
    const trimmed = rawText.trim()
    if (!trimmed) {
      setLiveReport(null)
      setSlugOverride('')
      lastParsedTextRef.current = ''
      return
    }

    const timer = setTimeout(() => {
      const report = parseImportedBlogContentWithReport(rawText)
      setLiveReport(report)
      if (lastParsedTextRef.current !== rawText) {
        lastParsedTextRef.current = rawText
        setSlugOverride(report.data.slug || '')
      }
    }, 180)

    return () => clearTimeout(timer)
  }, [rawText])

  if (!isOpen) return null

  const handleClose = () => {
    if (isImporting) return
    setPendingPreview(null)
    setPendingWarnings([])
    setError(null)
    onClose()
  }

  const handleParse = async () => {
    if (!rawText.trim()) {
      setError('Please paste AI-generated JSON, Markdown with frontmatter, or plain text.')
      return
    }

    try {
      const report = parseImportedBlogContentWithReport(rawText)
      const effectiveSlug = slugOverride.trim() || report.data.slug
      const finalData: ImportedBlogPostData = {
        ...report.data,
        slug: effectiveSlug,
      }

      if (warnOnReplace) {
        setPendingPreview(finalData)
        setPendingWarnings(report.warnings)
        setError(null)
        return
      }

      setIsImporting(true)
      setError(null)
      await onImport(finalData, {
        slugOverride: effectiveSlug,
        parseWarnings: report.warnings,
      })
      setRawText('')
      setSlugOverride('')
      setLiveReport(null)
      setPendingPreview(null)
      setPendingWarnings([])
      onClose()
    } catch (err: any) {
      setError(err.message || 'Failed to parse or save imported content.')
    } finally {
      setIsImporting(false)
    }
  }

  const handleConfirmReplace = async () => {
    if (!pendingPreview || isImporting) return
    try {
      setIsImporting(true)
      setError(null)
      const effectiveSlug = slugOverride.trim() || pendingPreview.slug
      await onImport(
        { ...pendingPreview, slug: effectiveSlug },
        {
          slugOverride: effectiveSlug,
          parseWarnings: pendingWarnings,
        }
      )
      setRawText('')
      setSlugOverride('')
      setLiveReport(null)
      setPendingPreview(null)
      setPendingWarnings([])
      onClose()
    } catch (err: any) {
      setError(err.message || 'Failed to import article.')
    } finally {
      setIsImporting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="relative w-full max-w-2xl rounded-2xl border border-[var(--line-2)] bg-white p-6 shadow-2xl flex flex-col gap-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--line-2)] pb-4">
          <div className="flex items-center gap-2.5">
            <div className="grid h-8 w-8 place-items-center rounded-lg bg-[var(--yellow)] font-bold text-ink">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-ink">1-Click AI Import</h3>
              <p className="text-xs text-fg-3">
                Paste complete AI-generated JSON or Markdown frontmatter to populate every CMS field automatically.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="grid h-8 w-8 place-items-center rounded-lg text-fg-3 hover:bg-slate-100 hover:text-ink transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Full Replacement Warning Banner when inside an editor */}
        {warnOnReplace && !pendingPreview && (
          <div className="flex items-start gap-2.5 rounded-xl bg-amber-50 border border-amber-300 px-3.5 py-2.5 text-xs text-amber-950">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div className="leading-relaxed">
              <span className="font-bold">Heads up — Full Article Replacement:</span> Importing here will completely replace{' '}
              {currentArticleTitle ? (
                <span className="font-semibold">&ldquo;{currentArticleTitle}&rdquo;</span>
              ) : (
                'this article'
              )}{' '}
              — including prose, Pre-Text, In-Short, featured image, visibility toggles, FAQs, SEO tags, and sidebar cohort overrides.
            </div>
          </div>
        )}

        {/* Confirmation Review Step (when replacing an active editor article) */}
        {pendingPreview ? (
          <div className="space-y-4">
            <div className="rounded-xl border-2 border-rose-300 bg-rose-50/70 p-4 space-y-2">
              <div className="flex items-center gap-2 text-rose-800 font-bold text-xs">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>Confirm Complete Replacement of Current Article</span>
              </div>
              <p className="text-xs text-rose-900 leading-relaxed">
                Proceeding will wipe all existing content, metadata, Pre-Text, In-Short summary, FAQs, SEO settings, and sidebar CTA overrides in this editor and load the parsed article below.
              </p>
            </div>

            <div className="rounded-xl border border-[var(--line-2)] bg-slate-50/70 p-4 space-y-2.5 text-xs">
              <div className="flex items-center gap-1.5 text-emerald-700 font-bold pb-1 border-b border-[var(--line-2)]/60">
                <CheckCircle2 className="w-4 h-4" />
                <span>Parsed Fields Ready to Load</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 text-[11.5px]">
                <div><span className="text-fg-3">Title:</span> <span className="font-semibold text-ink">{pendingPreview.title || '—'}</span></div>
                <div><span className="text-fg-3">Slug:</span> <span className="font-mono text-ink">/blog/{slugOverride || pendingPreview.slug || '—'}</span></div>
                <div><span className="text-fg-3">Category:</span> <span className="font-mono text-ink">{pendingPreview.categorySlug || pendingPreview.category || 'agentic-ai'}</span></div>
                <div><span className="text-fg-3">Author:</span> <span className="font-semibold text-ink">{pendingPreview.authorName || 'Juily Gite'}</span></div>
                <div>
                  <span className="text-fg-3">Pre-Text:</span>{' '}
                  <span className="font-semibold text-ink">
                    {pendingPreview.preText ? 'Included' : 'Empty'} · {pendingPreview.showPreTextOnPage === false ? 'Hidden' : 'Shown'}
                  </span>
                </div>
                <div>
                  <span className="text-fg-3">In-Short:</span>{' '}
                  <span className="font-semibold text-ink">
                    {pendingPreview.inShortText ? 'Included' : 'Empty'} · {pendingPreview.showInShortOnPage === false ? 'Hidden' : 'Shown'}
                  </span>
                </div>
                <div>
                  <span className="text-fg-3">Hero Image:</span>{' '}
                  <span className="font-semibold text-ink">
                    {pendingPreview.showFeaturedImageOnPage === false ? 'Hidden on page (Social only)' : 'Shown in header'}
                  </span>
                </div>
                <div>
                  <span className="text-fg-3">FAQs / Tags:</span>{' '}
                  <span className="font-semibold text-ink">
                    {pendingPreview.faqs?.length || 0} FAQs · {pendingPreview.tags?.length || 0} tags
                  </span>
                </div>
              </div>

              <div className="pt-2 border-t border-[var(--line-2)]/60 space-y-1.5">
                <label className="block text-[11px] font-mono uppercase tracking-wider text-fg-3">
                  URL Slug (Edit before applying)
                </label>
                <div className="flex items-center rounded-lg border border-[var(--line-2)] bg-white overflow-hidden focus-within:border-[var(--yellow)] transition-colors h-9">
                  <span className="h-full px-2.5 text-[11px] font-mono text-[var(--dim)] bg-slate-50 border-r border-[var(--line-2)] flex items-center select-none shrink-0">
                    /blog/
                  </span>
                  <input
                    type="text"
                    value={slugOverride}
                    onChange={(e) => setSlugOverride(e.target.value)}
                    placeholder="article-slug"
                    className="w-full h-full px-2.5 text-xs font-mono text-ink bg-transparent focus:outline-none"
                  />
                </div>
                <SlugAvailabilityBadge
                  slug={slugOverride}
                  excludePostId={currentPostId}
                  onSuggestedSlugClick={setSlugOverride}
                />
              </div>
            </div>

            {pendingWarnings.length > 0 && (
              <div className="rounded-xl border border-amber-300 bg-amber-50/80 px-3.5 py-2.5 text-xs text-amber-950 space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-amber-900">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span>Detected Notices ({pendingWarnings.length})</span>
                </div>
                <ul className="list-disc pl-5 space-y-0.5 text-[11px] text-amber-900">
                  {pendingWarnings.map((w, idx) => (
                    <li key={idx}>{w}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="flex items-center justify-between gap-3 border-t border-[var(--line-2)] pt-4">
              <button
                type="button"
                onClick={() => setPendingPreview(null)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--line-2)] bg-white px-4 py-2 text-xs font-semibold text-fg-2 hover:text-ink hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to Edit Input
              </button>
              <button
                type="button"
                onClick={handleConfirmReplace}
                className="inline-flex items-center gap-2 rounded-lg bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700 transition-colors shadow-xs cursor-pointer"
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                Confirm &amp; Replace Everything
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Paste Area */}
            <div className="flex flex-col gap-2 flex-1 min-h-[220px]">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-fg-3">
                <span>Paste JSON, Markdown (YAML frontmatter), or HTML:</span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setRawText(SAMPLE_COMPLETE_JSON)
                      setError(null)
                    }}
                    className="text-blue-link hover:underline cursor-pointer font-medium"
                  >
                    Load Full JSON Template
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRawText(SAMPLE_MARKDOWN_FRONTMATTER)
                      setError(null)
                    }}
                    className="text-blue-link hover:underline cursor-pointer"
                  >
                    Load Markdown Template
                  </button>
                </div>
              </div>
              <textarea
                value={rawText}
                onChange={(e) => {
                  setRawText(e.target.value)
                  setError(null)
                }}
                placeholder="Paste the complete JSON output or Markdown with YAML frontmatter generated by the Studio Incubator Blog Agent prompt..."
                className="w-full flex-1 rounded-xl border border-[var(--line-2)] p-3 font-mono text-xs leading-relaxed text-ink focus:outline-none focus:border-[var(--yellow)] resize-none"
                rows={10}
              />
            </div>

            {/* Live Detected URL Slug + Availability & Parse Notices */}
            {rawText.trim().length > 0 && liveReport && (
              <div className="space-y-2.5 rounded-xl border border-[var(--line-2)] bg-slate-50/60 p-3">
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 justify-between">
                  <label className="text-[11px] font-mono font-bold uppercase tracking-wider text-fg-3 shrink-0">
                    Detected URL Slug
                  </label>
                  <div className="flex items-center rounded-lg border border-[var(--line-2)] bg-white overflow-hidden focus-within:border-[var(--yellow)] transition-colors h-8 flex-1 sm:max-w-sm">
                    <span className="h-full px-2.5 text-[11px] font-mono text-[var(--dim)] bg-slate-50 border-r border-[var(--line-2)] flex items-center select-none shrink-0">
                      /blog/
                    </span>
                    <input
                      type="text"
                      value={slugOverride}
                      onChange={(e) => setSlugOverride(e.target.value)}
                      placeholder="article-slug"
                      className="w-full h-full px-2.5 text-xs font-mono text-ink bg-transparent focus:outline-none"
                    />
                  </div>
                </div>
                <SlugAvailabilityBadge
                  slug={slugOverride}
                  excludePostId={currentPostId}
                  onSuggestedSlugClick={setSlugOverride}
                />
                {liveReport.warnings.length > 0 && (
                  <div className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-[11px] text-amber-950 space-y-1">
                    <div className="flex items-center gap-1.5 font-bold text-amber-900">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      <span>
                        Import Notices ({liveReport.warnings.length}) — will still import as Draft
                      </span>
                    </div>
                    <ul className="list-disc pl-4 space-y-0.5 text-amber-900">
                      {liveReport.warnings.map((w, idx) => (
                        <li key={idx}>{w}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {error && (
              <div className="flex items-center gap-2 rounded-lg bg-rose-50 border border-rose-200 p-2.5 text-xs text-rose-700">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 border-t border-[var(--line-2)] pt-4">
              <button
                type="button"
                onClick={handleClose}
                className="rounded-lg border border-[var(--line-2)] bg-white px-4 py-2 text-xs font-semibold text-fg-2 hover:text-ink hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleParse}
                disabled={isImporting}
                className="inline-flex items-center gap-2 rounded-lg bg-[var(--yellow)] px-4 py-2 text-xs font-bold text-ink hover:brightness-95 disabled:opacity-60 transition-all shadow-xs cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                {isImporting
                  ? 'Saving Draft & Opening Editor...'
                  : warnOnReplace
                  ? 'Review & Replace Article'
                  : 'Import & Open Editor'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default BlogImportModal
