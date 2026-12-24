'use client'

import React, { useState, useTransition } from 'react'
import Link from 'next/link'
import {
  Save,
  Loader2,
  ExternalLink,
  Globe,
  Image as ImageIcon,
  X,
  Plus,
  Star,
  AlertTriangle,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react'
import { Drawer } from '@/components/ui/Drawer'
import { CustomSelect } from '@/components/ui/form/CustomSelect'
import { MultiSelectCombobox } from '@/components/ui/form/MultiSelectCombobox'
import { MediaPickerModal } from '@/components/admin/MediaPickerModal'
import { saveCaseStudyAction } from '@/app/(admin)/_actions/caseStudyActions'
import {
  STATUS_OPTIONS,
  WORK_TYPE_OPTIONS,
  type CaseStudyCategorySummary,
  type CaseStudyStatus,
  type CaseStudyWithCategories,
  type CaseStudyWorkType,
} from './types'

interface CaseStudyEditDrawerProps {
  item: CaseStudyWithCategories
  categories: CaseStudyCategorySummary[]
  onClose: () => void
  onSaved: (updated: CaseStudyWithCategories) => void
}

export function CaseStudyEditDrawer({
  item,
  categories,
  onClose,
  onSaved,
}: CaseStudyEditDrawerProps) {
  const [isPending, startTransition] = useTransition()
  const [mediaTarget, setMediaTarget] = useState<'cover' | 'hover' | null>(null)
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  )

  const [title, setTitle] = useState(item.title)
  const [clientName, setClientName] = useState(item.clientName || '')
  const [excerpt, setExcerpt] = useState(item.excerpt || '')
  const [categorySlugs, setCategorySlugs] = useState<string[]>(item.categorySlugs)
  const [primaryCategorySlug, setPrimaryCategorySlug] = useState<string>(
    item.primaryCategorySlug || item.categorySlugs[0] || ''
  )
  const [coverImage, setCoverImage] = useState(item.coverImage || '')
  const [coverImageAlt, setCoverImageAlt] = useState(item.coverImageAlt || '')
  const [hoverImage, setHoverImage] = useState(item.hoverImage || '')
  const [workType, setWorkType] = useState<CaseStudyWorkType>(
    item.workType === 'concept' ? 'concept' : 'commissioned'
  )
  const [year, setYear] = useState(item.year || '')
  const [deliverables, setDeliverables] = useState<string[]>(
    Array.isArray(item.deliverables) ? item.deliverables : []
  )
  const [deliverableInput, setDeliverableInput] = useState('')
  const [status, setStatus] = useState<CaseStudyStatus>(
    item.status === 'published' || item.status === 'archived' ? item.status : 'draft'
  )
  const [isFeatured, setIsFeatured] = useState(Boolean(item.isFeatured))
  const [displayOrder, setDisplayOrder] = useState(item.displayOrder ?? 0)

  const categoryOptions = categories.map((c) => ({
    label: c.name,
    value: c.slug,
  }))

  const handleCategoriesChange = (nextSlugs: string[]) => {
    setCategorySlugs(nextSlugs)
    if (nextSlugs.length === 0) {
      setPrimaryCategorySlug('')
    } else if (!nextSlugs.includes(primaryCategorySlug)) {
      setPrimaryCategorySlug(nextSlugs[0])
    }
  }

  const handleAddDeliverable = () => {
    const clean = deliverableInput.trim()
    if (!clean) return
    if (!deliverables.includes(clean)) {
      setDeliverables((prev) => [...prev, clean])
    }
    setDeliverableInput('')
  }

  const handleRemoveDeliverable = (target: string) => {
    setDeliverables((prev) => prev.filter((d) => d !== target))
  }

  const handleSave = () => {
    setFeedback(null)
    if (!title.trim()) {
      setFeedback({ type: 'error', message: 'Title is required.' })
      return
    }

    startTransition(async () => {
      const res = await saveCaseStudyAction({
        id: item.id,
        title: title.trim(),
        clientName: clientName.trim() || null,
        excerpt: excerpt.trim() || null,
        primaryCategorySlug: primaryCategorySlug || null,
        categorySlugs,
        coverImage: coverImage.trim() || null,
        coverImageAlt: coverImageAlt.trim() || null,
        hoverImage: hoverImage.trim() || null,
        workType,
        year: year.trim() || null,
        deliverables,
        status,
        isFeatured,
        displayOrder: Number(displayOrder) || 0,
      })

      if (!res.success || !res.data) {
        setFeedback({ type: 'error', message: res.error || 'Failed to save changes.' })
        return
      }

      onSaved(res.data)
    })
  }

  const primaryOptions = [
    { value: '', label: 'None (auto-pick first assigned)' },
    ...categories
      .filter((c) => categorySlugs.length === 0 || categorySlugs.includes(c.slug))
      .map((c) => ({ value: c.slug, label: c.name })),
  ]

  return (
    <>
      <Drawer
        isOpen
        onClose={onClose}
        size="2xl"
        title={item.title}
        description={
          <span className="font-mono text-xs text-[var(--fg-3)]">
            {item.routePath} · Hardcoded page metadata
          </span>
        }
        headerActions={
          <div className="flex items-center gap-1.5">
            <Link
              href="/admin/seo/pages"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-[var(--line-2)] bg-white text-[var(--fg-2)] hover:text-ink transition-colors"
              title="Open SEO Pages & Audit"
            >
              <Globe className="w-3.5 h-3.5" />
              SEO
            </Link>
            {item.existsInFs && (
              <a
                href={item.routePath}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-[var(--line-2)] bg-white text-[var(--fg-2)] hover:text-ink transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                View
              </a>
            )}
          </div>
        }
        footer={
          <div className="flex items-center justify-between gap-3 w-full">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold border border-[var(--line-2)] bg-white text-[var(--fg-2)] hover:text-ink cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={isPending}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold bg-ink text-white hover:opacity-90 disabled:opacity-50 cursor-pointer"
            >
              {isPending ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Save className="w-3.5 h-3.5" />
              )}
              {isPending ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        }
      >
        <div className="space-y-6">
          {!item.existsInFs && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-xs text-rose-800">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
              <div>
                <strong>Route missing on disk:</strong> No folder exists at{' '}
                <code className="font-mono">
                  src/app/(frontend){item.routePath}/page.tsx
                </code>
                . Metadata is preserved until you restore the route or remove this record.
              </div>
            </div>
          )}

          {feedback && (
            <div
              className={`p-3 rounded-xl border flex items-center gap-2 text-xs ${
                feedback.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-rose-50 border-rose-200 text-rose-800'
              }`}
            >
              {feedback.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" />
              )}
              <span>{feedback.message}</span>
            </div>
          )}

          {/* Core Identity */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2 space-y-1.5">
              <label htmlFor="cs-edit-title" className="text-xs font-semibold text-ink block">
                Title
              </label>
              <input
                id="cs-edit-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-xl border border-[var(--line-2)] bg-white text-ink"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="cs-edit-client" className="text-xs font-semibold text-ink block">
                Client Name
              </label>
              <input
                id="cs-edit-client"
                type="text"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="e.g. Acme Studio"
                className="w-full px-3 py-2 text-sm rounded-xl border border-[var(--line-2)] bg-white text-ink placeholder:text-[var(--dim)]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="cs-edit-year" className="text-xs font-semibold text-ink block">
                Year
              </label>
              <input
                id="cs-edit-year"
                type="text"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                placeholder="e.g. 2026"
                className="w-full px-3 py-2 text-sm font-mono rounded-xl border border-[var(--line-2)] bg-white text-ink placeholder:text-[var(--dim)]"
              />
            </div>
          </div>

          {/* Excerpt */}
          <div className="space-y-1.5">
            <label htmlFor="cs-edit-excerpt" className="text-xs font-semibold text-ink block">
              Excerpt / Short Summary
            </label>
            <textarea
              id="cs-edit-excerpt"
              rows={3}
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder="Concise summary displayed on case study listing cards"
              className="w-full px-3 py-2 text-sm rounded-xl border border-[var(--line-2)] bg-white text-ink placeholder:text-[var(--dim)] resize-y"
            />
          </div>

          {/* Categories */}
          <div className="p-4 rounded-xl bg-canvas-subtle/60 border border-[var(--line-2)] space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="cs-edit-categories" className="text-xs font-semibold text-ink block">
                Assigned Categories (Multi-select)
              </label>
              <MultiSelectCombobox
                id="cs-edit-categories"
                options={categoryOptions}
                values={categorySlugs}
                onChange={handleCategoriesChange}
                allowCustom={false}
                placeholder="Select one or more categories..."
                searchPlaceholder="Search categories..."
              />
              <p className="text-[11px] text-[var(--fg-3)]">
                Need a new discipline? Add it in the <strong>Categories</strong> tab.
              </p>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="cs-edit-primary-category" className="text-xs font-semibold text-ink block">
                Primary Category (Badge / Eyebrow)
              </label>
              <CustomSelect
                id="cs-edit-primary-category"
                options={primaryOptions}
                value={primaryCategorySlug}
                onChange={(val) => setPrimaryCategorySlug(String(val || ''))}
                placeholder="Select primary category"
              />
            </div>
          </div>

          {/* Images */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <span className="text-xs font-semibold text-ink block">Cover / Card Image</span>
              <div className="aspect-[16/10] rounded-xl border border-[var(--line-2)] bg-canvas-subtle overflow-hidden relative flex items-center justify-center">
                {coverImage ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={coverImage}
                      alt={coverImageAlt || title}
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => setCoverImage('')}
                      className="absolute top-2 right-2 p-1 rounded-lg bg-ink/80 text-white hover:bg-ink cursor-pointer"
                      title="Remove cover image"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </>
                ) : (
                  <ImageIcon className="w-6 h-6 text-[var(--dim)]" />
                )}
              </div>
              <button
                type="button"
                onClick={() => setMediaTarget('cover')}
                className="w-full px-3 py-2 rounded-xl text-xs font-semibold border border-[var(--line-2)] bg-white text-ink hover:bg-canvas-subtle cursor-pointer"
              >
                {coverImage ? 'Change Cover Image' : 'Pick from Media Library'}
              </button>
              <input
                type="text"
                value={coverImageAlt}
                onChange={(e) => setCoverImageAlt(e.target.value)}
                placeholder="Cover image alt text"
                className="w-full px-3 py-1.5 text-xs rounded-xl border border-[var(--line-2)] bg-white text-ink placeholder:text-[var(--dim)]"
              />
            </div>

            <div className="space-y-2">
              <span className="text-xs font-semibold text-ink block">
                Hover Image <span className="text-[var(--fg-3)] font-normal">(optional)</span>
              </span>
              <div className="aspect-[16/10] rounded-xl border border-[var(--line-2)] bg-canvas-subtle overflow-hidden relative flex items-center justify-center">
                {hoverImage ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={hoverImage}
                      alt={`${title} hover`}
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => setHoverImage('')}
                      className="absolute top-2 right-2 p-1 rounded-lg bg-ink/80 text-white hover:bg-ink cursor-pointer"
                      title="Remove hover image"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </>
                ) : (
                  <ImageIcon className="w-6 h-6 text-[var(--dim)]" />
                )}
              </div>
              <button
                type="button"
                onClick={() => setMediaTarget('hover')}
                className="w-full px-3 py-2 rounded-xl text-xs font-semibold border border-[var(--line-2)] bg-white text-ink hover:bg-canvas-subtle cursor-pointer"
              >
                {hoverImage ? 'Change Hover Image' : 'Pick Hover Image'}
              </button>
            </div>
          </div>

          {/* Deliverables */}
          <div className="space-y-2">
            <label htmlFor="cs-edit-deliverables" className="text-xs font-semibold text-ink block">
              Deliverables
            </label>
            <div className="flex gap-2">
              <input
                id="cs-edit-deliverables"
                type="text"
                value={deliverableInput}
                onChange={(e) => setDeliverableInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    handleAddDeliverable()
                  }
                }}
                placeholder="e.g. Packaging System, Brand Book"
                className="flex-1 px-3 py-2 text-xs rounded-xl border border-[var(--line-2)] bg-white text-ink placeholder:text-[var(--dim)]"
              />
              <button
                type="button"
                onClick={handleAddDeliverable}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold border border-[var(--line-2)] bg-white text-ink hover:bg-canvas-subtle cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add
              </button>
            </div>
            {deliverables.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {deliverables.map((entry) => (
                  <span
                    key={entry}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs bg-canvas-subtle border border-[var(--line-2)] text-ink"
                  >
                    {entry}
                    <button
                      type="button"
                      onClick={() => handleRemoveDeliverable(entry)}
                      className="text-[var(--fg-3)] hover:text-ink cursor-pointer"
                      aria-label={`Remove ${entry}`}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Publishing & Ordering */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-[var(--line-2)]">
            <div className="space-y-1.5">
              <label htmlFor="cs-edit-type" className="text-xs font-semibold text-ink block">
                Work Type
              </label>
              <CustomSelect
                id="cs-edit-type"
                options={WORK_TYPE_OPTIONS}
                value={workType}
                onChange={(val) => setWorkType(val as CaseStudyWorkType)}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="cs-edit-status" className="text-xs font-semibold text-ink block">
                Status
              </label>
              <CustomSelect
                id="cs-edit-status"
                options={STATUS_OPTIONS}
                value={status}
                onChange={(val) => setStatus(val as CaseStudyStatus)}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="cs-edit-order" className="text-xs font-semibold text-ink block">
                Display Order
              </label>
              <input
                id="cs-edit-order"
                type="number"
                min={0}
                value={displayOrder}
                onChange={(e) => setDisplayOrder(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm font-mono rounded-xl border border-[var(--line-2)] bg-white text-ink"
              />
            </div>
          </div>

          <label className="flex items-center gap-3 p-3.5 rounded-xl border border-[var(--line-2)] bg-white cursor-pointer hover:bg-canvas-subtle/50 transition-colors">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
              className="w-4 h-4 accent-[var(--ink)]"
            />
            <Star className={`w-4 h-4 ${isFeatured ? 'text-ink fill-yellow' : 'text-[var(--dim)]'}`} />
            <div>
              <div className="text-xs font-semibold text-ink">Featured Case Study</div>
              <div className="text-[11px] text-[var(--fg-3)]">
                Highlight this case study when querying featured case studies.
              </div>
            </div>
          </label>
        </div>
      </Drawer>

      <MediaPickerModal
        isOpen={mediaTarget !== null}
        onClose={() => setMediaTarget(null)}
        acceptedTypes="image"
        context="site"
        title={mediaTarget === 'hover' ? 'Select Hover Image' : 'Select Case Study Cover Image'}
        onSelect={(selected) => {
          if (mediaTarget === 'cover') {
            setCoverImage(selected.url)
            if (!coverImageAlt && selected.altText) {
              setCoverImageAlt(selected.altText)
            }
          } else if (mediaTarget === 'hover') {
            setHoverImage(selected.url)
          }
          setMediaTarget(null)
        }}
      />
    </>
  )
}
