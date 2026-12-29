'use client'

import React, { useEffect, useState } from 'react'
import { Image as ImageIcon, Plus, X, Star, Lock, Unlock, CheckCircle2, AlertCircle } from 'lucide-react'
import { MediaPickerModal } from '@/components/admin/MediaPickerModal'
import { CustomSelect } from '@/components/ui/form/CustomSelect'
import { MultiSelectCombobox } from '@/components/ui/form/MultiSelectCombobox'
import { checkCaseStudySlugAction } from '@/app/(admin)/_actions/caseStudyActions'
import { cdnAsset } from '@/lib/cdn'
import {
  STATUS_OPTIONS,
  WORK_TYPE_OPTIONS,
  type CaseStudyCategorySummary,
  type CaseStudyStatus,
  type CaseStudyWorkType,
} from '../../../_components/types'

interface CaseStudyDetailsTabProps {
  caseStudyId: number
  title: string
  onTitleChange: (val: string) => void
  slug: string
  onSlugChange: (val: string) => void
  status: CaseStudyStatus
  onStatusChange: (val: CaseStudyStatus) => void
  clientName: string
  year: string
  workType: CaseStudyWorkType
  excerpt: string
  categorySlugs: string[]
  primaryCategorySlug: string
  coverImage: string
  coverImageAlt: string
  hoverImage: string
  deliverables: string[]
  isFeatured: boolean
  displayOrder: number
  categories: CaseStudyCategorySummary[]
  onChange: (patch: Record<string, unknown>) => void
}

export function CaseStudyDetailsTab({
  caseStudyId,
  title,
  onTitleChange,
  slug,
  onSlugChange,
  status,
  onStatusChange,
  clientName,
  year,
  workType,
  excerpt,
  categorySlugs,
  primaryCategorySlug,
  coverImage,
  coverImageAlt,
  hoverImage,
  deliverables,
  isFeatured,
  displayOrder,
  categories,
  onChange,
}: CaseStudyDetailsTabProps) {
  const [mediaTarget, setMediaTarget] = useState<'cover' | 'hover' | null>(null)
  const [deliverableInput, setDeliverableInput] = useState('')
  const [slugLocked, setSlugLocked] = useState(true)
  const [slugStatus, setSlugStatus] = useState<'idle' | 'checking' | 'available' | 'taken'>('idle')

  useEffect(() => {
    if (slugLocked) {
      setSlugStatus('idle')
      return
    }
    const clean = slug.trim()
    if (!clean) {
      setSlugStatus('idle')
      return
    }
    setSlugStatus('checking')
    const timer = setTimeout(async () => {
      const res = await checkCaseStudySlugAction(clean, caseStudyId)
      setSlugStatus(res.available ? 'available' : 'taken')
    }, 300)
    return () => clearTimeout(timer)
  }, [slug, slugLocked, caseStudyId])

  const categoryOptions = categories.map((c) => ({ label: c.name, value: c.slug }))

  const handleCategoriesChange = (nextSlugs: string[]) => {
    const nextPrimary =
      nextSlugs.length === 0
        ? ''
        : nextSlugs.includes(primaryCategorySlug)
          ? primaryCategorySlug
          : nextSlugs[0]
    onChange({ categorySlugs: nextSlugs, primaryCategorySlug: nextPrimary })
  }

  const handleAddDeliverable = () => {
    const clean = deliverableInput.trim()
    if (!clean) return
    if (!deliverables.includes(clean)) {
      onChange({ deliverables: [...deliverables, clean] })
    }
    setDeliverableInput('')
  }

  return (
    <div className="bg-white rounded-2xl border border-[var(--line-2)] p-5 space-y-5">
      {/* Title & URL Slug */}
      <div className="space-y-3">
        <div>
          <label className="block text-xs font-bold text-[var(--ink)] uppercase tracking-wider mb-1">
            Case Study Title
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => onTitleChange(e.target.value)}
            placeholder="Case study title"
            className="w-full rounded-xl border border-[var(--line-2)] px-3 py-2 text-xs font-semibold text-[var(--ink)] bg-white"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-xs font-bold text-[var(--ink)] uppercase tracking-wider">
              URL Slug
            </label>
            <button
              type="button"
              onClick={() => setSlugLocked((prev) => !prev)}
              className="inline-flex items-center gap-1 text-2xs font-mono text-blue-link hover:underline cursor-pointer"
            >
              {slugLocked ? <Unlock className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
              <span>{slugLocked ? 'Unlock & Edit' : 'Lock Slug'}</span>
            </button>
          </div>
          <div className="flex items-center rounded-xl border border-[var(--line-2)] overflow-hidden bg-slate-50">
            <span className="px-2.5 py-2 text-[11px] font-mono text-[var(--fg-3)] border-r border-[var(--line-2)] shrink-0">
              /case-study/
            </span>
            <input
              type="text"
              value={slug}
              disabled={slugLocked}
              onChange={(e) => onSlugChange(e.target.value)}
              className="flex-1 min-w-0 px-2.5 py-2 text-xs font-mono text-[var(--ink)] bg-white disabled:bg-slate-50 disabled:text-[var(--fg-3)]"
            />
          </div>
          {!slugLocked && slugStatus === 'available' && (
            <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-mono text-emerald-700">
              <CheckCircle2 className="w-3 h-3" /> Available: /case-study/{slug}
            </p>
          )}
          {!slugLocked && slugStatus === 'taken' && (
            <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-mono text-rose-600">
              <AlertCircle className="w-3 h-3" /> Slug already in use
            </p>
          )}
        </div>
      </div>

      {/* Status & Work Type */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-[var(--line-2)]">
        <div>
          <label className="block text-xs font-bold text-[var(--ink)] uppercase tracking-wider mb-1">
            Status
          </label>
          <CustomSelect
            value={status}
            onChange={(val) => onStatusChange((val as CaseStudyStatus) || 'draft')}
            options={STATUS_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-[var(--ink)] uppercase tracking-wider mb-1">
            Work Type
          </label>
          <CustomSelect
            value={workType}
            onChange={(val) => onChange({ workType: val })}
            options={WORK_TYPE_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
          />
        </div>
      </div>

      {/* Client & Year */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-bold text-[var(--ink)] uppercase tracking-wider mb-1">
            Client Name
          </label>
          <input
            type="text"
            value={clientName}
            onChange={(e) => onChange({ clientName: e.target.value })}
            placeholder="e.g. Atomique"
            className="w-full rounded-xl border border-[var(--line-2)] px-3 py-2 text-xs text-[var(--ink)]"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-[var(--ink)] uppercase tracking-wider mb-1">
            Year
          </label>
          <input
            type="text"
            value={year}
            onChange={(e) => onChange({ year: e.target.value })}
            placeholder="e.g. 2026"
            className="w-full rounded-xl border border-[var(--line-2)] px-3 py-2 text-xs text-[var(--ink)]"
          />
        </div>
      </div>

      {/* Excerpt */}
      <div>
        <label className="block text-xs font-bold text-[var(--ink)] uppercase tracking-wider mb-1">
          Short Excerpt / Summary
        </label>
        <textarea
          rows={3}
          value={excerpt}
          onChange={(e) => onChange({ excerpt: e.target.value })}
          placeholder="Concise 1-2 sentence overview..."
          className="w-full rounded-xl border border-[var(--line-2)] px-3 py-2 text-xs text-[var(--ink)] leading-relaxed"
        />
      </div>

      {/* Categories & Primary Category */}
      <div className="space-y-3 pt-3 border-t border-[var(--line-2)]">
        <div>
          <label className="block text-xs font-bold text-[var(--ink)] uppercase tracking-wider mb-1">
            Categories (Multi-Select)
          </label>
          <MultiSelectCombobox
            options={categoryOptions}
            values={categorySlugs}
            onChange={handleCategoriesChange}
            placeholder="Select categories..."
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-[var(--ink)] uppercase tracking-wider mb-1">
            Primary Category
          </label>
          <CustomSelect
            value={primaryCategorySlug}
            onChange={(val) => onChange({ primaryCategorySlug: val })}
            options={[
              { value: '', label: 'None' },
              ...categories
                .filter((c) => categorySlugs.includes(c.slug))
                .map((c) => ({ value: c.slug, label: c.name })),
            ]}
          />
        </div>
      </div>

      {/* Cover Image & Hover Image (Visual Cards) */}
      <div className="space-y-4 pt-3 border-t border-[var(--line-2)]">
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-bold text-[var(--ink)] uppercase tracking-wider">
              Cover Image
            </label>
            {coverImage && (
              <button
                type="button"
                onClick={() => onChange({ coverImage: '' })}
                className="text-2xs text-rose-600 hover:underline cursor-pointer"
              >
                Remove
              </button>
            )}
          </div>
          {coverImage ? (
            <div className="relative rounded-xl overflow-hidden border border-[var(--line-2)] bg-slate-50 mb-2">
              <img
                src={cdnAsset(coverImage)}
                alt={coverImageAlt || title}
                className="w-full h-36 object-cover"
              />
              <button
                type="button"
                onClick={() => setMediaTarget('cover')}
                className="absolute top-2 right-2 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/95 border border-[var(--line-2)] text-[11px] font-semibold text-[var(--ink)] shadow-xs hover:bg-white cursor-pointer"
              >
                <ImageIcon className="w-3 h-3" />
                <span>Replace</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setMediaTarget('cover')}
              className="w-full py-6 rounded-xl border border-dashed border-[var(--line-2)] bg-slate-50/70 hover:bg-slate-50 flex flex-col items-center justify-center gap-1.5 text-xs text-[var(--fg-3)] cursor-pointer mb-2"
            >
              <ImageIcon className="w-5 h-5" />
              <span>Select Cover Image</span>
            </button>
          )}
          <input
            type="text"
            value={coverImageAlt}
            onChange={(e) => onChange({ coverImageAlt: e.target.value })}
            placeholder="Cover image alt text"
            className="w-full rounded-xl border border-[var(--line-2)] px-3 py-1.5 text-xs text-[var(--ink)]"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-bold text-[var(--ink)] uppercase tracking-wider">
              Hover Image (Optional)
            </label>
            {hoverImage && (
              <button
                type="button"
                onClick={() => onChange({ hoverImage: '' })}
                className="text-2xs text-rose-600 hover:underline cursor-pointer"
              >
                Remove
              </button>
            )}
          </div>
          {hoverImage ? (
            <div className="relative rounded-xl overflow-hidden border border-[var(--line-2)] bg-slate-50">
              <img
                src={cdnAsset(hoverImage)}
                alt="Hover preview"
                className="w-full h-28 object-cover"
              />
              <button
                type="button"
                onClick={() => setMediaTarget('hover')}
                className="absolute top-2 right-2 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/95 border border-[var(--line-2)] text-[11px] font-semibold text-[var(--ink)] shadow-xs hover:bg-white cursor-pointer"
              >
                <ImageIcon className="w-3 h-3" />
                <span>Replace</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setMediaTarget('hover')}
              className="w-full py-4 rounded-xl border border-dashed border-[var(--line-2)] bg-slate-50/70 hover:bg-slate-50 flex items-center justify-center gap-1.5 text-xs text-[var(--fg-3)] cursor-pointer"
            >
              <ImageIcon className="w-4 h-4" />
              <span>Select Hover Image</span>
            </button>
          )}
        </div>
      </div>

      {/* Deliverables */}
      <div className="pt-3 border-t border-[var(--line-2)]">
        <label className="block text-xs font-bold text-[var(--ink)] uppercase tracking-wider mb-1.5">
          Deliverables
        </label>
        <div className="flex items-center gap-2 mb-2">
          <input
            type="text"
            value={deliverableInput}
            onChange={(e) => setDeliverableInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                handleAddDeliverable()
              }
            }}
            placeholder="Add deliverable (press Enter)..."
            className="flex-1 min-w-0 rounded-xl border border-[var(--line-2)] px-3 py-2 text-xs text-[var(--ink)]"
          />
          <button
            type="button"
            onClick={handleAddDeliverable}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-100 text-xs font-semibold text-[var(--ink)] hover:bg-slate-200 cursor-pointer shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add</span>
          </button>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {deliverables.map((item) => (
            <span
              key={item}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 text-xs text-[var(--ink)]"
            >
              {item}
              <button
                type="button"
                onClick={() =>
                  onChange({ deliverables: deliverables.filter((d) => d !== item) })
                }
                className="text-[var(--fg-3)] hover:text-rose-600 cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
      </div>

      {/* Featured & Display Order */}
      <div className="flex items-center justify-between gap-4 pt-3 border-t border-[var(--line-2)]">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={isFeatured}
            onChange={(e) => onChange({ isFeatured: e.target.checked })}
            className="accent-[var(--ink)] w-4 h-4"
          />
          <Star className={`w-4 h-4 ${isFeatured ? 'fill-[var(--yellow)] text-[var(--ink)]' : 'text-[var(--dim)]'}`} />
          <span className="text-xs font-semibold text-[var(--ink)]">Featured</span>
        </label>

        <div className="flex items-center gap-2">
          <label className="text-xs font-semibold text-[var(--ink)]">Order</label>
          <input
            type="number"
            value={displayOrder}
            onChange={(e) => onChange({ displayOrder: Number(e.target.value) || 0 })}
            className="w-20 rounded-xl border border-[var(--line-2)] px-2.5 py-1.5 text-xs text-[var(--ink)]"
          />
        </div>
      </div>

      <MediaPickerModal
        isOpen={mediaTarget !== null}
        onClose={() => setMediaTarget(null)}
        onSelect={(item) => {
          if (mediaTarget === 'cover') onChange({ coverImage: item.url })
          if (mediaTarget === 'hover') onChange({ hoverImage: item.url })
          setMediaTarget(null)
        }}
      />
    </div>
  )
}
