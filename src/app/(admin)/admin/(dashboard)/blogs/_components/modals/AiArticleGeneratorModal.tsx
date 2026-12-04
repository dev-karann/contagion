'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import {
  X,
  Sparkles,
  ExternalLink,
  Edit3,
  CheckCircle2,
  AlertCircle,
  Table,
  Layers,
  HelpCircle,
  ShieldCheck,
  User,
} from 'lucide-react'
import { generateAiArticleDraftAction } from '@/app/(admin)/_actions/aiBlogGeneratorActions'
import type { BlogCategory } from '@/db/schema'
import type { AdminUserData } from '@/app/(admin)/admin/_actions/userActions'

interface AiArticleGeneratorModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: (newArticle: any) => void
  categories: BlogCategory[]
  adminUsers?: AdminUserData[]
}

export const AiArticleGeneratorModal: React.FC<AiArticleGeneratorModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  categories,
  adminUsers = [],
}) => {
  const [topic, setTopic] = useState('')
  const [audience, setAudience] = useState<'designers' | 'engineers' | 'product_managers' | 'founders'>('designers')
  const [categorySlug, setCategorySlug] = useState('agentic-ai')
  const [authorUserId, setAuthorUserId] = useState<number>(2) // Juily Gite default
  const [includeTable, setIncludeTable] = useState(true)
  const [includeCallout, setIncludeCallout] = useState(true)
  const [includeTakeaways, setIncludeTakeaways] = useState(true)
  const [faqCount, setFaqCount] = useState(5)
  const [status, setStatus] = useState<'draft' | 'published'>('draft')

  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [generatedResult, setGeneratedResult] = useState<any | null>(null)

  if (!isOpen) return null

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!topic.trim()) {
      setError('Please provide an article topic or working title.')
      return
    }

    setError(null)
    setIsGenerating(true)

    try {
      const res = await generateAiArticleDraftAction({
        topic: topic.trim(),
        audience,
        categorySlug,
        authorUserId,
        includeComparisonTable: includeTable,
        includeCalloutCard: includeCallout,
        includeTakeaways,
        faqCount,
        status,
      })

      if (res.success && res.data) {
        setGeneratedResult(res.data)
        onSuccess(res.data)
      } else {
        setError(res.error || 'Failed to generate article.')
      }
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred.')
    } finally {
      setIsGenerating(false)
    }
  }

  const handleReset = () => {
    setGeneratedResult(null)
    setTopic('')
    setError(null)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/60 backdrop-blur-sm animate-fadeIn">
      <div
        className="w-full max-w-2xl bg-white rounded-2xl border border-[var(--line-2)] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        role="dialog"
        aria-labelledby="ai-generator-title"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--line-2)] bg-[var(--bg)]/50">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[var(--yellow)]/30 border border-[var(--yellow)] flex items-center justify-center text-ink">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h2 id="ai-generator-title" className="text-sm font-bold text-ink">
                AI Article Studio
              </h2>
              <p className="text-2xs text-fg-3">
                Synthesizes a 13-point production draft conforming to Studio Incubator guidelines
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="p-1.5 rounded-lg text-fg-3 hover:text-ink hover:bg-slate-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-5">
          {error && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {generatedResult ? (
            /* Success State */
            <div className="space-y-5 py-2">
              <div className="p-5 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
                    <div>
                      <h3 className="text-sm font-bold text-ink">{generatedResult.title || topic}</h3>
                      <p className="text-2xs text-fg-3 font-mono mt-0.5">/blog/{generatedResult.slug}</p>
                    </div>
                  </div>
                  {generatedResult.audit && (
                    <div className="flex items-center gap-1.5 px-3 py-1 bg-white rounded-full border border-emerald-300 text-2xs font-mono font-bold text-emerald-700 shadow-sm">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>
                        Score {generatedResult.audit.score}/100 · Grade {generatedResult.audit.grade}
                      </span>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2 text-2xs pt-2 border-t border-emerald-200/60 font-mono text-fg-2">
                  <div>Status: <span className="font-bold text-ink uppercase">{generatedResult.status}</span></div>
                  <div>Reading Time: <span className="font-bold text-ink">{generatedResult.readingTime}</span></div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
                <a
                  href={generatedResult.previewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:flex-1 btn btn-ghost justify-center text-xs h-11"
                >
                  <ExternalLink className="w-3.5 h-3.5 mr-1.5" />
                  Live Preview
                </a>
                <Link
                  href={generatedResult.editorUrl}
                  className="w-full sm:flex-1 btn btn-primary justify-center text-xs h-11"
                >
                  <Edit3 className="w-3.5 h-3.5 mr-1.5" />
                  Open in Dedicated Editor
                </Link>
              </div>
            </div>
          ) : (
            /* Input Form State */
            <form id="ai-article-generator-form" onSubmit={handleGenerate} className="space-y-4">
              {/* Topic / Working Title */}
              <div className="space-y-1.5">
                <label htmlFor="ai-gen-topic" className="block text-xs font-bold text-ink">
                  Article Topic or Working Title <span className="text-red-500">*</span>
                </label>
                <input
                  id="ai-gen-topic"
                  type="text"
                  required
                  disabled={isGenerating}
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="e.g. Why AI Agents Need Memory: Short-Term vs Vector Stores"
                  className="w-full h-11 px-3.5 rounded-xl border border-[var(--line-2)] bg-white text-xs text-ink placeholder:text-[var(--dim)] focus:border-[var(--yellow)] focus:outline-none"
                />
              </div>

              {/* Audience Pills */}
              <div className="space-y-1.5">
                <label className="block text-2xs font-mono uppercase tracking-wider text-fg-3">
                  Target Audience
                </label>
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      { id: 'designers', label: 'Product Designers (Recommended)' },
                      { id: 'engineers', label: 'AI Engineers' },
                      { id: 'product_managers', label: 'Product Managers' },
                      { id: 'founders', label: 'Tech Founders' },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      disabled={isGenerating}
                      onClick={() => setAudience(item.id)}
                      className={`px-3 py-1.5 rounded-lg text-2xs font-semibold transition-all ${
                        audience === item.id
                          ? 'bg-ink text-white shadow-sm'
                          : 'bg-slate-100 text-fg-2 hover:bg-slate-200'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Category & Author Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label htmlFor="ai-gen-category" className="block text-2xs font-mono uppercase tracking-wider text-fg-3">
                    Category
                  </label>
                  <select
                    id="ai-gen-category"
                    disabled={isGenerating}
                    value={categorySlug}
                    onChange={(e) => setCategorySlug(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl border border-[var(--line-2)] bg-white text-xs text-ink focus:border-[var(--yellow)] focus:outline-none"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="ai-gen-author" className="block text-2xs font-mono uppercase tracking-wider text-fg-3">
                    Author Attribution
                  </label>
                  <select
                    id="ai-gen-author"
                    disabled={isGenerating}
                    value={authorUserId}
                    onChange={(e) => setAuthorUserId(parseInt(e.target.value))}
                    className="w-full h-10 px-3 rounded-xl border border-[var(--line-2)] bg-white text-xs text-ink focus:border-[var(--yellow)] focus:outline-none"
                  >
                    {adminUsers.length > 0 ? (
                      adminUsers.map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.name} ({u.jobTitle || u.role})
                        </option>
                      ))
                    ) : (
                      <>
                        <option value={2}>Juily Gite (Founder, Studio Incubator)</option>
                        <option value={3}>Jitendra Bhavsar (JB) (Co-faculty, AI build)</option>
                        <option value={4}>Krishna Paralkar (Lead Developer)</option>
                      </>
                    )}
                  </select>
                </div>
              </div>

              {/* Component Whitelist Checklist */}
              <div className="space-y-2 pt-1 border-t border-slate-100">
                <label className="block text-2xs font-mono uppercase tracking-wider text-fg-3">
                  Component & Structure Whitelist (13-Point Contract)
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <label className="flex items-center gap-2 p-2 rounded-lg border border-[var(--line-2)] bg-[var(--bg)]/40 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={includeTable}
                      onChange={(e) => setIncludeTable(e.target.checked)}
                      disabled={isGenerating}
                      className="rounded accent-ink"
                    />
                    <Table className="w-3.5 h-3.5 text-fg-3" />
                    <span className="text-2xs font-medium text-ink">Comparison Table</span>
                  </label>

                  <label className="flex items-center gap-2 p-2 rounded-lg border border-[var(--line-2)] bg-[var(--bg)]/40 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={includeCallout}
                      onChange={(e) => setIncludeCallout(e.target.checked)}
                      disabled={isGenerating}
                      className="rounded accent-ink"
                    />
                    <Layers className="w-3.5 h-3.5 text-fg-3" />
                    <span className="text-2xs font-medium text-ink">Programme Callout Card</span>
                  </label>

                  <label className="flex items-center gap-2 p-2 rounded-lg border border-[var(--line-2)] bg-[var(--bg)]/40 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={includeTakeaways}
                      onChange={(e) => setIncludeTakeaways(e.target.checked)}
                      disabled={isGenerating}
                      className="rounded accent-ink"
                    />
                    <CheckCircle2 className="w-3.5 h-3.5 text-fg-3" />
                    <span className="text-2xs font-medium text-ink">Key Takeaways Block</span>
                  </label>

                  <div className="flex items-center justify-between p-2 rounded-lg border border-[var(--line-2)] bg-[var(--bg)]/40">
                    <span className="flex items-center gap-1.5 text-2xs font-medium text-ink">
                      <HelpCircle className="w-3.5 h-3.5 text-fg-3" />
                      Structured FAQs:
                    </span>
                    <select
                      value={faqCount}
                      onChange={(e) => setFaqCount(parseInt(e.target.value))}
                      disabled={isGenerating}
                      className="text-2xs bg-white rounded border border-slate-200 px-2 py-0.5"
                    >
                      <option value={4}>4 FAQs</option>
                      <option value={5}>5 FAQs</option>
                      <option value={6}>6 FAQs</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Status Selector */}
              <div className="flex items-center justify-between pt-1">
                <span className="text-2xs text-fg-3">Initial Publication State:</span>
                <div className="flex items-center gap-3 text-xs">
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="radio"
                      name="status"
                      checked={status === 'draft'}
                      onChange={() => setStatus('draft')}
                      disabled={isGenerating}
                      className="accent-ink"
                    />
                    <span className="text-2xs font-medium text-ink">Save as Draft (Safe)</span>
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="radio"
                      name="status"
                      checked={status === 'published'}
                      onChange={() => setStatus('published')}
                      disabled={isGenerating}
                      className="accent-ink"
                    />
                    <span className="text-2xs font-medium text-ink">Publish Immediately</span>
                  </label>
                </div>
              </div>

              {/* Submit Button */}
              <div className="pt-3 border-t border-[var(--line-2)] flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={isGenerating}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-fg-3 hover:text-ink hover:bg-slate-100 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isGenerating}
                  className="btn btn-primary h-10 px-5 text-xs font-bold"
                >
                  {isGenerating ? (
                    <span className="flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 animate-spin" />
                      Synthesizing Draft...
                    </span>
                  ) : (
                    <span className="flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" />
                      Generate Article Draft
                    </span>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}

export default AiArticleGeneratorModal
