'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import {
  Tag,
  Plus,
  Edit2,
  Trash2,
  Check,
  AlertCircle,
  Search,
  BookOpen,
  FolderTree,
  Boxes,
} from 'lucide-react'
import {
  saveBlogTagAction,
  deleteBlogTagAction,
  type BlogTagWithCount,
} from '@/app/(admin)/_actions/blogTagActions'
import { CustomSelect } from '@/components/ui/form/CustomSelect'

interface TagManagerClientProps {
  initialTags: BlogTagWithCount[]
}

export const TagManagerClient: React.FC<TagManagerClientProps> = ({
  initialTags,
}) => {
  const [tags, setTags] = useState<BlogTagWithCount[]>(initialTags)
  const [search, setSearch] = useState('')

  // Form State
  const [editingId, setEditingId] = useState<number | null>(null)
  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')
  const [description, setDescription] = useState('')
  const [displayOrder, setDisplayOrder] = useState<number>(0)

  // Status & Delete State
  const [isSaving, setIsSaving] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<number | null>(null)
  const [reassignTagSlug, setReassignTagSlug] = useState<string>('')
  const [isDeleting, setIsDeleting] = useState(false)

  const handleOpenDelete = (id: number) => {
    setDeletingId(id)
    setReassignTagSlug('')
  }

  const handleNameChange = (val: string) => {
    setName(val)
    if (!editingId) {
      const autoSlug = val
        .toLowerCase()
        .replace(/[^\w\s-]/g, '')
        .trim()
        .replace(/\s+/g, '-')
      setSlug(autoSlug)
    }
  }

  const handleStartEdit = (tag: BlogTagWithCount) => {
    setEditingId(tag.id)
    setName(tag.name)
    setSlug(tag.slug)
    setDescription(tag.description || '')
    setDisplayOrder(tag.displayOrder || 0)
    setErrorMessage(null)
    setSaveSuccess(false)
  }

  const handleResetForm = () => {
    setEditingId(null)
    setName('')
    setSlug('')
    setDescription('')
    setDisplayOrder(0)
    setErrorMessage(null)
    setSaveSuccess(false)
  }

  const handleSaveTag = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) {
      setErrorMessage('Please enter a tag name.')
      return
    }

    setIsSaving(true)
    setErrorMessage(null)
    setSaveSuccess(false)

    const res = await saveBlogTagAction({
      id: editingId || undefined,
      name,
      slug,
      description,
      displayOrder: Number(displayOrder) || 0,
    })

    setIsSaving(false)

    if (res.success && res.data) {
      setSaveSuccess(true)
      const saved = res.data

      setTags((prev) => {
        const enriched: BlogTagWithCount = {
          ...saved,
          postCount: editingId ? prev.find((t) => t.id === editingId)?.postCount || 0 : 0,
        }
        if (editingId) {
          return prev.map((t) => (t.id === editingId ? enriched : t))
        }
        return [...prev, enriched]
      })

      handleResetForm()
      setTimeout(() => setSaveSuccess(false), 3000)
    } else {
      setErrorMessage(res.error || 'Failed to save tag')
    }
  }

  const handleDeleteTag = async (id: number) => {
    setIsDeleting(true)
    setErrorMessage(null)

    const targetTag = tags.find((t) => t.id === id)
    const targetReassign = reassignTagSlug ? tags.find((t) => t.slug === reassignTagSlug) : undefined
    const res = await deleteBlogTagAction(id, reassignTagSlug || undefined)
    setIsDeleting(false)

    if (res.success) {
      setTags((prev) =>
        prev
          .filter((t) => t.id !== id)
          .map((t) =>
            targetReassign && t.id === targetReassign.id && targetTag
              ? { ...t, postCount: t.postCount + (targetTag.postCount || 0) }
              : t
          )
      )
      setDeletingId(null)
      if (editingId === id) {
        handleResetForm()
      }
    } else {
      setErrorMessage(res.error || 'Failed to delete tag')
      setDeletingId(null)
    }
  }

  const filteredTags = tags.filter((t) => {
    if (!search.trim()) return true
    const q = search.toLowerCase()
    return (
      t.name.toLowerCase().includes(q) ||
      t.slug.toLowerCase().includes(q) ||
      (t.description && t.description.toLowerCase().includes(q))
    )
  })

  const deletingTag = deletingId ? tags.find((t) => t.id === deletingId) : null

  return (
    <div className="space-y-6 font-sans">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-1">
        <div>
          <div className="flex items-center gap-2 mb-0.5">
            <h1 className="text-2xl font-bold tracking-tight text-[var(--ink)]">
              Blog &amp; Editorial CMS
            </h1>
            <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-[var(--fg-2)] font-mono font-medium">
              {tags.length} Tags
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[var(--fg-2)] max-w-xl">
            Manage article topic tags. Renaming or merging a tag updates all linked articles automatically.
          </p>
        </div>

        {/* View Switcher Tabs: Articles | Categories | Tags | Components */}
        <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1 border border-[var(--line-2)]/60 shrink-0">
          <Link
            href="/admin/blogs"
            className="flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold text-[var(--fg-3)] hover:text-[var(--ink)] transition-colors"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Articles</span>
          </Link>
          <Link
            href="/admin/blogs/categories"
            className="flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold text-[var(--fg-3)] hover:text-[var(--ink)] transition-colors"
          >
            <FolderTree className="w-3.5 h-3.5" />
            <span>Categories</span>
          </Link>
          <div className="flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-1.5 text-xs font-bold text-[var(--ink)] shadow-2xs">
            <Tag className="w-3.5 h-3.5 text-blue-link" />
            <span>Tags</span>
          </div>
          <Link
            href="/admin/blogs/components"
            className="flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold text-[var(--fg-3)] hover:text-[var(--ink)] transition-colors"
          >
            <Boxes className="w-3.5 h-3.5" />
            <span>Components</span>
          </Link>
        </div>
      </div>

      {/* Global Error Banner */}
      {errorMessage && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-700 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{errorMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setErrorMessage(null)}
            className="text-rose-500 hover:text-rose-700 text-xs font-bold cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Add / Edit Tag Form */}
        <div className="lg:col-span-5 rounded-2xl border border-[var(--line-2)] bg-white p-5 shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-[var(--line-2)] pb-3">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[var(--yellow)] shadow-xs" />
              <h3 className="text-sm font-bold text-[var(--ink)]">
                {editingId ? 'Edit Tag' : 'Add New Tag'}
              </h3>
            </div>
            {editingId && (
              <button
                type="button"
                onClick={handleResetForm}
                className="text-xs font-semibold text-[var(--blue-link)] hover:underline cursor-pointer"
              >
                + Add New Instead
              </button>
            )}
          </div>

          <form onSubmit={handleSaveTag} className="space-y-4">
            {/* Tag Name */}
            <div>
              <label className="block text-xs font-bold text-[var(--ink)] uppercase tracking-wider mb-1">
                Tag Name *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="e.g. Human-in-the-Loop"
                required
                className="w-full rounded-xl border border-[var(--line-2)] p-2.5 text-xs text-[var(--ink)] placeholder:text-[var(--dim)] focus:border-[var(--yellow)] focus:outline-none"
              />
              <p className="mt-1 text-[11px] text-[var(--fg-3)]">
                Displayed in article topic pills, sidebar filters, and editor tag picker.
              </p>
            </div>

            {/* URL Slug */}
            <div>
              <label className="block text-xs font-bold text-[var(--ink)] uppercase tracking-wider mb-1">
                URL Slug *
              </label>
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="e.g. human-in-the-loop"
                required
                className="w-full rounded-xl border border-[var(--line-2)] p-2.5 font-mono text-xs text-[var(--ink)] placeholder:text-[var(--dim)] focus:border-[var(--yellow)] focus:outline-none"
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-bold text-[var(--ink)] uppercase tracking-wider mb-1">
                Description
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                placeholder="Brief editorial scope for this tag..."
                className="w-full rounded-xl border border-[var(--line-2)] p-2.5 text-xs leading-relaxed text-[var(--ink)] placeholder:text-[var(--dim)] focus:border-[var(--yellow)] focus:outline-none resize-y"
              />
            </div>

            {/* Display Order */}
            <div>
              <label className="block text-xs font-bold text-[var(--ink)] uppercase tracking-wider mb-1">
                Display Order
              </label>
              <input
                type="number"
                value={displayOrder}
                onChange={(e) => setDisplayOrder(Number(e.target.value))}
                min={0}
                className="w-28 rounded-xl border border-[var(--line-2)] p-2 text-xs font-mono text-[var(--ink)] focus:border-[var(--yellow)] focus:outline-none"
              />
            </div>

            {/* Submit Actions */}
            <div className="flex items-center gap-2.5 pt-2">
              <button
                type="submit"
                disabled={isSaving}
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--yellow)] px-4 py-2 text-xs font-bold text-[var(--ink)] hover:brightness-95 transition-all shadow-2xs cursor-pointer disabled:opacity-50"
              >
                {isSaving ? (
                  'Saving...'
                ) : editingId ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    Update Tag
                  </>
                ) : (
                  <>
                    <Plus className="w-3.5 h-3.5" />
                    Add Tag
                  </>
                )}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={handleResetForm}
                  className="rounded-xl border border-[var(--line-2)] bg-white px-3.5 py-2 text-xs font-semibold text-[var(--fg-2)] hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
              )}

              {saveSuccess && (
                <span className="flex items-center gap-1 text-xs font-semibold text-emerald-600 animate-in fade-in">
                  <Check className="w-3.5 h-3.5" /> Saved!
                </span>
              )}
            </div>
          </form>
        </div>

        {/* RIGHT COLUMN: Tag Directory Table */}
        <div className="lg:col-span-7 space-y-3">
          {/* Search Bar */}
          <div className="rounded-2xl border border-[var(--line-2)] bg-white p-3 shadow-2xs">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[var(--dim)]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search tags by name, slug or description..."
                className="w-full rounded-xl border border-[var(--line-2)] bg-slate-50/50 pl-8 pr-3 py-1.5 text-xs text-[var(--ink)] placeholder:text-[var(--dim)] focus:border-[var(--yellow)] focus:bg-white focus:outline-none transition-colors"
              />
            </div>
          </div>

          {/* Tags Table */}
          <div className="rounded-2xl border border-[var(--line-2)] bg-white shadow-2xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-slate-50/80 border-b border-[var(--line-2)] text-[var(--fg-3)] font-mono uppercase tracking-wider text-2xs">
                  <tr>
                    <th className="py-3 px-4">Tag Name</th>
                    <th className="py-3 px-3">Slug</th>
                    <th className="py-3 px-3 text-center">Order</th>
                    <th className="py-3 px-3 text-center">Articles</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--line-2)]/60 bg-white">
                  {filteredTags.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-10 text-center text-[var(--dim)]">
                        No tags found.
                      </td>
                    </tr>
                  ) : (
                    filteredTags.map((tag) => (
                      <tr key={tag.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <span className="grid h-5 w-5 place-items-center rounded bg-ink text-[10px] font-bold text-[var(--yellow)]">
                              <Tag className="w-3 h-3" />
                            </span>
                            <div>
                              <span className="font-bold text-xs text-[var(--ink)] block">
                                {tag.name}
                              </span>
                              {tag.description && (
                                <span className="text-[11px] text-[var(--fg-3)] block truncate max-w-xs">
                                  {tag.description}
                                </span>
                              )}
                            </div>
                          </div>
                        </td>

                        <td className="py-3 px-3">
                          <span className="rounded-full bg-slate-100 px-2 py-0.5 font-mono text-[10.5px] text-[var(--fg-2)] border border-slate-200">
                            {tag.slug}
                          </span>
                        </td>

                        <td className="py-3 px-3 text-center font-mono text-2xs text-[var(--fg-3)]">
                          {tag.displayOrder}
                        </td>

                        <td className="py-3 px-3 text-center">
                          <span
                            className={`rounded-full px-2 py-0.5 text-2xs font-mono font-bold ${
                              (tag.postCount || 0) > 0
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-slate-100 text-slate-500'
                            }`}
                          >
                            {tag.postCount || 0}
                          </span>
                        </td>

                        <td className="py-3 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleStartEdit(tag)}
                              className="p-1.5 rounded-lg border border-[var(--line-2)] bg-white hover:bg-slate-50 text-[var(--ink)] transition-colors cursor-pointer"
                              title="Edit tag"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleOpenDelete(tag.id)}
                              className="p-1.5 rounded-lg border border-rose-200 bg-white hover:bg-rose-50 text-rose-600 transition-colors cursor-pointer"
                              title="Delete tag"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal with Optional Merge/Reassign */}
      {deletingTag && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/60 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="w-full max-w-md rounded-2xl border border-[var(--line-2)] bg-white p-5 shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-full bg-rose-100 text-rose-600 shrink-0">
                <AlertCircle className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-[var(--ink)]">
                  Delete &quot;{deletingTag.name}&quot;?
                </h4>
                <p className="text-xs text-[var(--fg-3)]">
                  {deletingTag.postCount > 0
                    ? `This tag appears on ${deletingTag.postCount} active article(s).`
                    : 'No active articles currently use this tag.'}
                </p>
              </div>
            </div>

            {deletingTag.postCount > 0 && (
              <div className="rounded-xl border border-[var(--line-2)] p-3.5 bg-slate-50/70 space-y-2">
                <label className="block text-xs font-bold text-[var(--ink)] uppercase tracking-wider">
                  Merge / Reassign Articles To (Optional)
                </label>
                <CustomSelect
                  value={reassignTagSlug}
                  onChange={(val) => setReassignTagSlug(val)}
                  searchable
                  searchPlaceholder="Search replacement tag..."
                  options={[
                    { value: '', label: 'Remove tag from articles cleanly' },
                    ...tags
                      .filter((t) => t.id !== deletingTag.id)
                      .map((t) => ({
                        value: t.slug,
                        label: `${t.name} (${t.slug})`,
                      })),
                  ]}
                />
                <p className="text-[11px] text-[var(--fg-3)]">
                  Choose another tag to merge into, or leave blank to strip this tag from articles.
                </p>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--line-2)]">
              <button
                type="button"
                onClick={() => setDeletingId(null)}
                disabled={isDeleting}
                className="rounded-xl border border-[var(--line-2)] bg-white px-3.5 py-1.5 text-xs font-semibold text-[var(--ink)] hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDeleteTag(deletingTag.id)}
                disabled={isDeleting}
                className="rounded-xl bg-rose-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-rose-700 cursor-pointer shadow-xs"
              >
                {isDeleting
                  ? 'Deleting...'
                  : reassignTagSlug
                  ? 'Merge & Delete'
                  : 'Delete Tag'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default TagManagerClient
