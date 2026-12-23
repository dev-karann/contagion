'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import type { CaseStudy, CaseStudyBlock } from '@/db/schema'
import {
  createCaseStudyAction,
  updateCaseStudyAction,
} from '@/app/(admin)/_actions/caseStudyActions'
import { ArrowLeft, Plus, Trash2, ArrowUp, ArrowDown, Save } from 'lucide-react'

interface CaseStudyEditorClientProps {
  mode: 'create' | 'edit'
  initialData?: CaseStudy
}

const BLOCK_TYPES: CaseStudyBlock['type'][] = [
  'hero',
  'rich_text',
  'metrics',
  'image',
  'quote',
  'cta',
  'component_ref',
  'custom_html',
]

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-\s]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
}

export default function CaseStudyEditorClient({
  mode,
  initialData,
}: CaseStudyEditorClientProps) {
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [slugTouched, setSlugTouched] = useState(mode === 'edit')

  const [title, setTitle] = useState(initialData?.title || '')
  const [slug, setSlug] = useState(initialData?.slug || '')
  const [status, setStatus] = useState<'draft' | 'published' | 'archived'>(
    (initialData?.status as 'draft' | 'published' | 'archived') || 'draft'
  )
  const [featured, setFeatured] = useState(Boolean(initialData?.featured))
  const [clientName, setClientName] = useState(initialData?.clientName || '')
  const [industry, setIndustry] = useState(initialData?.industry || '')
  const [summary, setSummary] = useState(initialData?.summary || '')
  const [coverImage, setCoverImage] = useState(initialData?.coverImage || '')
  const [coverImageAlt, setCoverImageAlt] = useState(initialData?.coverImageAlt || '')

  const [renderMode, setRenderMode] = useState<'blocks' | 'custom_component'>(
    (initialData?.renderMode as 'blocks' | 'custom_component') || 'blocks'
  )
  const [componentKey, setComponentKey] = useState(initialData?.componentKey || '')
  const [blocks, setBlocks] = useState<CaseStudyBlock[]>(initialData?.blocks || [])
  const [newBlockType, setNewBlockType] = useState<CaseStudyBlock['type']>('rich_text')

  const [seoTitle, setSeoTitle] = useState(initialData?.seoTitle || '')
  const [seoDescription, setSeoDescription] = useState(initialData?.seoDescription || '')
  const [ogImage, setOgImage] = useState(initialData?.ogImage || '')

  function handleTitleChange(val: string) {
    setTitle(val)
    if (!slugTouched) {
      setSlug(slugify(val))
    }
  }

  function addBlock() {
    const id = `blk_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`
    const defaultData: Record<string, unknown> =
      newBlockType === 'rich_text'
        ? { heading: '', body: '' }
        : newBlockType === 'hero'
          ? { subtitle: '', imageUrl: '' }
          : newBlockType === 'image'
            ? { url: '', alt: '', caption: '' }
            : newBlockType === 'quote'
              ? { quote: '', authorName: '', authorRole: '' }
              : newBlockType === 'cta'
                ? { title: '', description: '', ctaText: 'Start a project', ctaHref: '/start-a-project' }
                : newBlockType === 'component_ref'
                  ? { slug: '' }
                  : newBlockType === 'custom_html'
                    ? { html: '' }
                    : { items: [{ label: 'Metric', value: '100%', subtext: '' }] }

    setBlocks((prev) => [...prev, { id, type: newBlockType, data: defaultData }])
  }

  function updateBlockData(index: number, rawJson: string) {
    try {
      const parsed = JSON.parse(rawJson)
      setBlocks((prev) =>
        prev.map((b, i) => (i === index ? { ...b, data: parsed } : b))
      )
      setError(null)
    } catch {
      // Allow typing invalid JSON temporarily; validated on save
    }
  }

  function moveBlock(index: number, dir: -1 | 1) {
    const target = index + dir
    if (target < 0 || target >= blocks.length) return
    setBlocks((prev) => {
      const next = [...prev]
      const [item] = next.splice(index, 1)
      next.splice(target, 0, item)
      return next
    })
  }

  function removeBlock(index: number) {
    setBlocks((prev) => prev.filter((_, i) => i !== index))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError(null)

    const payload = {
      title,
      slug,
      status,
      featured,
      clientName,
      industry,
      summary,
      coverImage,
      coverImageAlt,
      renderMode,
      componentKey,
      blocks,
      seoTitle,
      seoDescription,
      ogImage,
    }

    const res =
      mode === 'create'
        ? await createCaseStudyAction(payload)
        : await updateCaseStudyAction(initialData!.id, payload)

    setSaving(false)
    if (!res.success) {
      setError(res.error || 'Failed to save case study')
      return
    }

    router.push('/admin/case-studies')
    router.refresh()
  }

  const inputCls =
    'w-full rounded-lg border border-[var(--line-2)] bg-white px-3 py-2 text-base-minus text-[var(--ink)] placeholder:text-[var(--dim)]'
  const labelCls = 'block text-xs font-mono uppercase tracking-wider text-[var(--fg-2)] mb-1.5'

  return (
    <form onSubmit={handleSubmit} className="max-w-4xl space-y-6 pb-12">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/case-studies"
            className="p-2 rounded-lg border border-[var(--line-2)] bg-white text-[var(--fg-2)] hover:text-[var(--ink)]"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-2xl-minus font-semibold text-[var(--ink)]">
              {mode === 'create' ? 'New Case Study' : 'Edit Case Study'}
            </h1>
            <p className="text-xs font-mono text-[var(--fg-3)]">
              /case-study/{slug || 'your-slug'}
            </p>
          </div>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-lg bg-[var(--yellow)] px-5 py-2.5 text-sm-minus font-semibold text-[var(--ink)] border border-[var(--ink)]/15 hover:opacity-90 disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          {saving ? 'Saving...' : 'Save Case Study'}
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}

      {/* Core Details */}
      <section className="rounded-xl border border-[var(--line-2)] bg-white p-5 space-y-4">
        <h2 className="text-sm font-semibold text-[var(--ink)]">Core Details</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>Title *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => handleTitleChange(e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Slug *</label>
            <input
              type="text"
              required
              value={slug}
              onChange={(e) => {
                setSlugTouched(true)
                setSlug(e.target.value)
              }}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as 'draft' | 'published' | 'archived')}
              className={inputCls}
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="archived">Archived</option>
            </select>
          </div>
          <div className="flex items-center gap-2 pt-6">
            <input
              id="cs-featured"
              type="checkbox"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
              className="h-4 w-4 accent-[var(--ink)]"
            />
            <label htmlFor="cs-featured" className="text-sm text-[var(--ink)]">
              Featured case study
            </label>
          </div>
        </div>
      </section>

      {/* Client & Listing Metadata */}
      <section className="rounded-xl border border-[var(--line-2)] bg-white p-5 space-y-4">
        <h2 className="text-sm font-semibold text-[var(--ink)]">Client &amp; Listing Metadata</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>Client Name</label>
            <input
              type="text"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Industry</label>
            <input
              type="text"
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              className={inputCls}
            />
          </div>
          <div className="md:col-span-2">
            <label className={labelCls}>Summary</label>
            <textarea
              rows={3}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Cover Image URL</label>
            <input
              type="text"
              value={coverImage}
              onChange={(e) => setCoverImage(e.target.value)}
              placeholder="https://..."
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Cover Image Alt</label>
            <input
              type="text"
              value={coverImageAlt}
              onChange={(e) => setCoverImageAlt(e.target.value)}
              className={inputCls}
            />
          </div>
        </div>
      </section>

      {/* Layout & Content Mode */}
      <section className="rounded-xl border border-[var(--line-2)] bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-[var(--ink)]">Layout &amp; Content</h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setRenderMode('blocks')}
              className={`px-3 py-1.5 rounded-md text-xs font-mono uppercase border ${
                renderMode === 'blocks'
                  ? 'bg-[var(--yellow)] text-[var(--ink)] border-[var(--ink)]/20'
                  : 'bg-[var(--bg)] text-[var(--fg-3)] border-[var(--line-2)]'
              }`}
            >
              Blocks Builder
            </button>
            <button
              type="button"
              onClick={() => setRenderMode('custom_component')}
              className={`px-3 py-1.5 rounded-md text-xs font-mono uppercase border ${
                renderMode === 'custom_component'
                  ? 'bg-[var(--yellow)] text-[var(--ink)] border-[var(--ink)]/20'
                  : 'bg-[var(--bg)] text-[var(--fg-3)] border-[var(--line-2)]'
              }`}
            >
              Custom TSX Component
            </button>
          </div>
        </div>

        {renderMode === 'custom_component' ? (
          <div>
            <label className={labelCls}>Component Key</label>
            <input
              type="text"
              value={componentKey}
              onChange={(e) => setComponentKey(e.target.value)}
              placeholder="e.g. acme-rebrand"
              className={inputCls}
            />
            <p className="text-xs text-[var(--fg-3)] mt-1.5">
              Must match a key registered in{' '}
              <code className="font-mono">
                src/app/(frontend)/case-study/[slug]/_components/customRegistry.tsx
              </code>
              .
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <select
                value={newBlockType}
                onChange={(e) => setNewBlockType(e.target.value as CaseStudyBlock['type'])}
                className="rounded-lg border border-[var(--line-2)] bg-white px-3 py-2 text-sm text-[var(--ink)]"
              >
                {BLOCK_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={addBlock}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--ink)] px-3 py-2 text-xs font-medium text-white hover:opacity-90"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Block
              </button>
            </div>

            {blocks.length === 0 ? (
              <p className="text-sm text-[var(--fg-3)]">
                No blocks added yet. Pick a block type above and click Add Block.
              </p>
            ) : (
              <div className="space-y-3">
                {blocks.map((block, index) => (
                  <div
                    key={block.id}
                    className="rounded-lg border border-[var(--line-2)] bg-[var(--bg)]/50 p-3 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono uppercase font-semibold text-[var(--ink)]">
                        #{index + 1} · {block.type}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => moveBlock(index, -1)}
                          className="p-1 text-[var(--fg-3)] hover:text-[var(--ink)]"
                          title="Move up"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveBlock(index, 1)}
                          className="p-1 text-[var(--fg-3)] hover:text-[var(--ink)]"
                          title="Move down"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeBlock(index)}
                          className="p-1 text-[var(--fg-3)] hover:text-red-600"
                          title="Remove"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <textarea
                      rows={4}
                      defaultValue={JSON.stringify(block.data, null, 2)}
                      onBlur={(e) => updateBlockData(index, e.target.value)}
                      className="w-full rounded-md border border-[var(--line-2)] bg-white p-2 font-mono text-xs text-[var(--ink)]"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {/* SEO */}
      <section className="rounded-xl border border-[var(--line-2)] bg-white p-5 space-y-4">
        <h2 className="text-sm font-semibold text-[var(--ink)]">SEO Metadata</h2>
        <div className="grid grid-cols-1 gap-4">
          <div>
            <label className={labelCls}>SEO Title</label>
            <input
              type="text"
              value={seoTitle}
              onChange={(e) => setSeoTitle(e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>SEO Description</label>
            <textarea
              rows={2}
              value={seoDescription}
              onChange={(e) => setSeoDescription(e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>OG Image URL</label>
            <input
              type="text"
              value={ogImage}
              onChange={(e) => setOgImage(e.target.value)}
              placeholder="https://..."
              className={inputCls}
            />
          </div>
        </div>
      </section>
    </form>
  )
}
