'use client'

import React, { useState } from 'react'
import { Image as ImageIcon, Plus, X, Star } from 'lucide-react'
import { MediaPickerModal } from '@/components/admin/MediaPickerModal'
import { CustomSelect } from '@/components/ui/form/CustomSelect'
import { MultiSelectCombobox } from '@/components/ui/form/MultiSelectCombobox'
import {
  WORK_TYPE_OPTIONS,
  type CaseStudyCategorySummary,
  type CaseStudyWorkType,
} from '../../../_components/types'

interface CaseStudyDetailsTabProps {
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
    <div className="bg-white rounded-2xl border border-[var(--line-2)] p-6 space-y-6 max-w-4xl">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-semibold text-[var(--ink)] mb-1.5">
            Client Name
          </label>
          <input
            type="text"
            value={clientName}
            onChange={(e) => onChange({ clientName: e.target.value })}
            placeholder="e.g. Atomique"
            className="w-full rounded-xl border border-[var(--line-2)] px-3.5 py-2.5 text-sm text-[var(--ink)]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[var(--ink)] mb-1.5">Year</label>
          <input
            type="text"
            value={year}
            onChange={(e) => onChange({ year: e.target.value })}
            placeholder="e.g. 2026"
            className="w-full rounded-xl border border-[var(--line-2)] px-3.5 py-2.5 text-sm text-[var(--ink)]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[var(--ink)] mb-1.5">
            Work Type
          </label>
          <CustomSelect
            value={workType}
            onChange={(val) => onChange({ workType: val })}
            options={WORK_TYPE_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-[var(--ink)] mb-1.5">
          Short Excerpt / Summary
        </label>
        <textarea
          rows={3}
          value={excerpt}
          onChange={(e) => onChange({ excerpt: e.target.value })}
          placeholder="Concise 1-2 sentence overview..."
          className="w-full rounded-xl border border-[var(--line-2)] px-3.5 py-2.5 text-sm text-[var(--ink)]"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-[var(--ink)] mb-1.5">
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
          <label className="block text-xs font-semibold text-[var(--ink)] mb-1.5">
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

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-[var(--ink)] mb-1.5">
            Cover Image
          </label>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={coverImage}
              onChange={(e) => onChange({ coverImage: e.target.value })}
              placeholder="/images/..."
              className="flex-1 rounded-xl border border-[var(--line-2)] px-3 py-2 text-xs font-mono text-[var(--ink)]"
            />
            <button
              type="button"
              onClick={() => setMediaTarget('cover')}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-[var(--line-2)] text-xs font-semibold text-[var(--ink)] hover:bg-slate-50 cursor-pointer"
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>Pick</span>
            </button>
          </div>
          <input
            type="text"
            value={coverImageAlt}
            onChange={(e) => onChange({ coverImageAlt: e.target.value })}
            placeholder="Cover image alt text"
            className="mt-2 w-full rounded-xl border border-[var(--line-2)] px-3 py-2 text-xs text-[var(--ink)]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[var(--ink)] mb-1.5">
            Hover Image (Optional)
          </label>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={hoverImage}
              onChange={(e) => onChange({ hoverImage: e.target.value })}
              placeholder="/images/..."
              className="flex-1 rounded-xl border border-[var(--line-2)] px-3 py-2 text-xs font-mono text-[var(--ink)]"
            />
            <button
              type="button"
              onClick={() => setMediaTarget('hover')}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-[var(--line-2)] text-xs font-semibold text-[var(--ink)] hover:bg-slate-50 cursor-pointer"
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>Pick</span>
            </button>
          </div>
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-[var(--ink)] mb-1.5">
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
            className="flex-1 rounded-xl border border-[var(--line-2)] px-3 py-2 text-xs text-[var(--ink)]"
          />
          <button
            type="button"
            onClick={handleAddDeliverable}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-100 text-xs font-semibold text-[var(--ink)] hover:bg-slate-200 cursor-pointer"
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

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[var(--line-2)]">
        <label className="flex items-center gap-2.5 cursor-pointer">
          <input
            type="checkbox"
            checked={isFeatured}
            onChange={(e) => onChange({ isFeatured: e.target.checked })}
            className="accent-[var(--ink)] w-4 h-4"
          />
          <Star className={`w-4 h-4 ${isFeatured ? 'fill-[var(--yellow)] text-[var(--ink)]' : 'text-[var(--dim)]'}`} />
          <span className="text-xs font-semibold text-[var(--ink)]">Featured Case Study</span>
        </label>

        <div>
          <label className="block text-xs font-semibold text-[var(--ink)] mb-1">
            Display Order
          </label>
          <input
            type="number"
            value={displayOrder}
            onChange={(e) => onChange({ displayOrder: Number(e.target.value) || 0 })}
            className="w-32 rounded-xl border border-[var(--line-2)] px-3 py-1.5 text-xs text-[var(--ink)]"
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
