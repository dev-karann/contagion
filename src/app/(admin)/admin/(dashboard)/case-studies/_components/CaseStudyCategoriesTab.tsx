'use client'

import React, { useState, useTransition } from 'react'
import { Plus, Edit3, Trash2, Check, X, FolderTree, Loader2 } from 'lucide-react'
import {
  saveCaseStudyCategoryAction,
  deleteCaseStudyCategoryAction,
} from '@/app/(admin)/_actions/caseStudyActions'
import { ConfirmDialog, type ConfirmDialogConfig } from '@/components/ui/ConfirmDialog'
import type { CaseStudyCategorySummary } from './types'

interface CaseStudyCategoriesTabProps {
  categories: CaseStudyCategorySummary[]
  onChanged: () => void
  onFeedback: (type: 'success' | 'error', message: string) => void
}

function toSlugPreview(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
}

export function CaseStudyCategoriesTab({
  categories,
  onChanged,
  onFeedback,
}: CaseStudyCategoriesTabProps) {
  const [isPending, startTransition] = useTransition()
  const [editingId, setEditingId] = useState<number | null>(null)
  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')
  const [slugTouched, setSlugTouched] = useState(false)
  const [description, setDescription] = useState('')
  const [displayOrder, setDisplayOrder] = useState(categories.length + 1)
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogConfig | null>(null)

  const resetForm = () => {
    setEditingId(null)
    setName('')
    setSlug('')
    setSlugTouched(false)
    setDescription('')
    setDisplayOrder(categories.length + 1)
  }

  const startEdit = (cat: CaseStudyCategorySummary) => {
    setEditingId(cat.id)
    setName(cat.name)
    setSlug(cat.slug)
    setSlugTouched(true)
    setDescription(cat.description || '')
    setDisplayOrder(cat.displayOrder)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) {
      onFeedback('error', 'Category name is required.')
      return
    }

    startTransition(async () => {
      const res = await saveCaseStudyCategoryAction({
        id: editingId ?? undefined,
        name: name.trim(),
        slug: (slug || name).trim(),
        description: description.trim() || null,
        displayOrder: Number(displayOrder) || 0,
      })

      if (!res.success) {
        onFeedback('error', res.error || 'Failed to save category.')
        return
      }

      onFeedback(
        'success',
        editingId ? `Updated category "${name.trim()}".` : `Created category "${name.trim()}".`
      )
      resetForm()
      onChanged()
    })
  }

  const requestDelete = (cat: CaseStudyCategorySummary) => {
    setConfirmDialog({
      isOpen: true,
      title: `Delete "${cat.name}"?`,
      description:
        cat.caseStudyCount > 0
          ? `This category is currently assigned to ${cat.caseStudyCount} case ${
              cat.caseStudyCount === 1 ? 'study' : 'studies'
            }. Deleting it will unassign it from those records.`
          : 'This category has no assigned case studies and will be permanently removed.',
      confirmLabel: 'Delete Category',
      variant: 'danger',
      onConfirm: async () => {
        const res = await deleteCaseStudyCategoryAction(cat.id)
        if (!res.success) {
          onFeedback('error', res.error || 'Failed to delete category.')
          return
        }
        onFeedback('success', `Deleted category "${cat.name}".`)
        if (editingId === cat.id) resetForm()
        onChanged()
      },
    })
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Add / Edit Form */}
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-4 bg-white rounded-2xl border border-[var(--line-2)] p-5 space-y-4 shadow-2xs"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-ink">
            {editingId ? 'Edit Category' : 'Add Category'}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 text-xs text-[var(--fg-3)] hover:text-ink cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              Cancel
            </button>
          )}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="cs-category-name"
            className="text-xs font-semibold text-ink block"
          >
            Name
          </label>
          <input
            id="cs-category-name"
            type="text"
            required
            value={name}
            onChange={(e) => {
              const val = e.target.value
              setName(val)
              if (!slugTouched) setSlug(toSlugPreview(val))
            }}
            placeholder="e.g. Packaging"
            className="w-full px-3 py-2 text-sm rounded-xl border border-[var(--line-2)] bg-white text-ink placeholder:text-[var(--dim)]"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="cs-category-slug"
            className="text-xs font-semibold text-ink block"
          >
            Slug
          </label>
          <input
            id="cs-category-slug"
            type="text"
            value={slug}
            onChange={(e) => {
              setSlugTouched(true)
              setSlug(e.target.value)
            }}
            placeholder="packaging"
            className="w-full px-3 py-2 text-sm font-mono rounded-xl border border-[var(--line-2)] bg-white text-ink placeholder:text-[var(--dim)]"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="cs-category-description"
            className="text-xs font-semibold text-ink block"
          >
            Description
          </label>
          <textarea
            id="cs-category-description"
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Short note on what fits in this discipline"
            className="w-full px-3 py-2 text-sm rounded-xl border border-[var(--line-2)] bg-white text-ink placeholder:text-[var(--dim)] resize-none"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="cs-category-order"
            className="text-xs font-semibold text-ink block"
          >
            Display Order
          </label>
          <input
            id="cs-category-order"
            type="number"
            min={0}
            value={displayOrder}
            onChange={(e) => setDisplayOrder(Number(e.target.value))}
            className="w-28 px-3 py-2 text-sm font-mono rounded-xl border border-[var(--line-2)] bg-white text-ink"
          />
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-ink text-white text-xs font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 cursor-pointer"
        >
          {isPending ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : editingId ? (
            <Check className="w-3.5 h-3.5" />
          ) : (
            <Plus className="w-3.5 h-3.5" />
          )}
          {editingId ? 'Save Changes' : 'Create Category'}
        </button>
      </form>

      {/* Categories Table */}
      <div className="lg:col-span-8 bg-white rounded-2xl border border-[var(--line-2)] overflow-hidden shadow-2xs">
        {categories.length === 0 ? (
          <div className="p-10 text-center">
            <FolderTree className="w-7 h-7 text-[var(--dim)] mx-auto mb-2" />
            <p className="text-sm font-semibold text-ink">No categories yet</p>
            <p className="text-xs text-[var(--fg-3)] mt-1">
              Create your first case study category using the form on the left.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-canvas-subtle/70 border-b border-[var(--line-2)] text-[10.5px] font-mono uppercase tracking-wider text-[var(--fg-3)]">
                  <th className="py-3 px-4 w-12">#</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Slug</th>
                  <th className="py-3 px-4 text-center">Assigned</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line-2)]/70">
                {categories.map((cat) => (
                  <tr
                    key={cat.id}
                    className={`hover:bg-canvas-subtle/40 transition-colors ${
                      editingId === cat.id ? 'bg-yellow/10' : ''
                    }`}
                  >
                    <td className="py-3 px-4 text-xs font-mono text-[var(--fg-3)]">
                      {cat.displayOrder}
                    </td>
                    <td className="py-3 px-4">
                      <div className="text-sm font-semibold text-ink">{cat.name}</div>
                      {cat.description && (
                        <div className="text-xs text-[var(--fg-3)] mt-0.5 line-clamp-1">
                          {cat.description}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-xs font-mono px-2 py-0.5 rounded bg-canvas-subtle text-[var(--fg-2)] border border-[var(--line-2)]">
                        {cat.slug}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="inline-flex items-center justify-center min-w-[26px] px-2 py-0.5 rounded-full text-2xs font-mono bg-canvas-subtle text-ink border border-[var(--line-2)]">
                        {cat.caseStudyCount}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => startEdit(cat)}
                          className="p-1.5 rounded-lg border border-[var(--line-2)] bg-white text-[var(--fg-2)] hover:text-ink hover:bg-canvas-subtle transition-colors cursor-pointer"
                          title="Edit category"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => requestDelete(cat)}
                          className="p-1.5 rounded-lg border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 transition-colors cursor-pointer"
                          title="Delete category"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmDialog dialog={confirmDialog} onClose={() => setConfirmDialog(null)} />
    </div>
  )
}
