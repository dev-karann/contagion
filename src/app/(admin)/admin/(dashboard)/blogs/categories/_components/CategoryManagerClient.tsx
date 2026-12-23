'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import {
  FolderTree,
  Tag,
  Plus,
  Edit2,
  Trash2,
  CornerDownRight,
  FileText,
  Layers,
  Check,
  AlertCircle,
  Search,
  BookOpen,
  Boxes,
} from 'lucide-react'
import {
  saveBlogCategoryAction,
  deleteBlogCategoryAction,
  type BlogCategoryWithCount,
} from '@/app/(admin)/_actions/blogActions'
import { CustomSelect } from '@/components/ui/form/CustomSelect'

interface CategoryManagerClientProps {
  initialCategories: BlogCategoryWithCount[]
}

export const CategoryManagerClient: React.FC<CategoryManagerClientProps> = ({
  initialCategories,
}) => {
  const [categories, setCategories] = useState<BlogCategoryWithCount[]>(initialCategories)
  const [search, setSearch] = useState('')

  // Form State
  const [editingId, setEditingId] = useState<number | null>(null)
  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')
  const [description, setDescription] = useState('')
  const [parentId, setParentId] = useState<number | null>(null)
  const [displayOrder, setDisplayOrder] = useState<number>(0)

  // Status State
  const [isSaving, setIsSaving] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<number | null>(null)
  const [reassignCategorySlug, setReassignCategorySlug] = useState<string>('')
  const [isDeleting, setIsDeleting] = useState(false)

  const handleOpenDelete = (id: number) => {
    setDeletingId(id)
    const otherCats = categories.filter((c) => c.id !== id)
    setReassignCategorySlug(otherCats[0]?.slug || 'agentic-ai')
  }

  // Auto-slugify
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

  // Set form to edit mode
  const handleStartEdit = (cat: BlogCategoryWithCount) => {
    setEditingId(cat.id)
    setName(cat.name)
    setSlug(cat.slug)
    setDescription(cat.description || '')
    setParentId(cat.parentId || null)
    setDisplayOrder(cat.displayOrder || 0)
    setErrorMessage(null)
    setSaveSuccess(false)
  }

  // Reset form to create mode
  const handleResetForm = () => {
    setEditingId(null)
    setName('')
    setSlug('')
    setDescription('')
    setParentId(null)
    setDisplayOrder(0)
    setErrorMessage(null)
    setSaveSuccess(false)
  }

  // Save handler
  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) {
      setErrorMessage('Please enter a category name.')
      return
    }

    setIsSaving(true)
    setErrorMessage(null)
    setSaveSuccess(false)

    const res = await saveBlogCategoryAction({
      id: editingId || undefined,
      name,
      slug,
      description,
      parentId: parentId || null,
      displayOrder: Number(displayOrder) || 0,
    })

    setIsSaving(false)

    if (res.success && res.data) {
      setSaveSuccess(true)
      const saved = res.data

      setCategories((prev) => {
        const parent = saved.parentId ? prev.find((c) => c.id === saved.parentId) : undefined
        const enriched: BlogCategoryWithCount = {
          ...saved,
          postCount: editingId ? prev.find((c) => c.id === editingId)?.postCount || 0 : 0,
          parentName: parent?.name,
          parentSlug: parent?.slug,
        }

        if (editingId) {
          return prev.map((c) => (c.id === editingId ? enriched : c))
        }
        return [...prev, enriched]
      })

      handleResetForm()
      setTimeout(() => setSaveSuccess(false), 3000)
    } else {
      setErrorMessage(res.error || 'Failed to save category')
    }
  }

  // Delete handler
  const handleDeleteCategory = async (id: number) => {
    const targetCategory = categories.find((c) => c.id === id)
    const hasAssignedPosts = (targetCategory?.postCount || 0) > 0

    setIsDeleting(true)
    setErrorMessage(null)

    const res = await deleteBlogCategoryAction(
      id,
      hasAssignedPosts ? reassignCategorySlug || undefined : undefined
    )
    setIsDeleting(false)

    if (res.success) {
      setCategories((prev) => prev.filter((c) => c.id !== id))
      setDeletingId(null)
      if (editingId === id) {
        handleResetForm()
      }
    } else {
      setErrorMessage(res.error || 'Failed to delete category')
      setDeletingId(null)
    }
  }

  // Potential parents (cannot be self)
  const availableParents = categories.filter((c) => c.id !== editingId)

  // Filtered categories
  const filteredCategories = categories.filter((c) => {
    if (!search.trim()) return true
    const q = search.toLowerCase()
    return (
      c.name.toLowerCase().includes(q) ||
      c.slug.toLowerCase().includes(q) ||
      (c.description && c.description.toLowerCase().includes(q))
    )
  })

  // Group into hierarchical tree
  // Top-level categories: parentId === null or parent doesn't exist
  const topLevelCategories = filteredCategories.filter((c) => !c.parentId)
  const childCategories = filteredCategories.filter((c) => !!c.parentId)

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
              {categories.length} Categories
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[var(--fg-2)] max-w-xl">
            Organize articles with hierarchical parent categories, slugs, descriptions, and display sorting.
          </p>
        </div>

        {/* View Switcher Tabs: Articles | Categories | Components */}
        <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1 border border-[var(--line-2)]/60 shrink-0">
          <Link
            href="/admin/blogs"
            className="flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold text-[var(--fg-3)] hover:text-[var(--ink)] transition-colors"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Articles</span>
          </Link>
          <div className="flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-1.5 text-xs font-bold text-[var(--ink)] shadow-2xs">
            <FolderTree className="w-3.5 h-3.5 text-blue-link" />
            <span>Categories</span>
          </div>
          <Link
            href="/admin/blogs/tags"
            className="flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold text-[var(--fg-3)] hover:text-[var(--ink)] transition-colors"
          >
            <Tag className="w-3.5 h-3.5" />
            <span>Tags</span>
          </Link>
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

      {/* Two Column Layout: Add/Edit Form (Left) & Hierarchical Category Tree (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Add / Edit Category Form */}
        <div className="lg:col-span-5 rounded-2xl border border-[var(--line-2)] bg-white p-5 shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-[var(--line-2)] pb-3">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[var(--yellow)] shadow-xs" />
              <h3 className="text-sm font-bold text-[var(--ink)]">
                {editingId ? 'Edit Category' : 'Add New Category'}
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

          <form onSubmit={handleSaveCategory} className="space-y-4">
            {/* Category Name */}
            <div>
              <label className="block text-xs font-bold text-[var(--ink)] uppercase tracking-wider mb-1">
                Category Name *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="e.g. Agentic Workflows"
                required
                className="w-full rounded-xl border border-[var(--line-2)] p-2.5 text-xs text-[var(--ink)] focus:border-[var(--yellow)] focus:outline-none"
              />
              <p className="mt-1 text-[11px] text-[var(--fg-3)]">
                The name displayed in pills, navigation, and article metadata.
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
                placeholder="e.g. agentic-workflows"
                required
                className="w-full rounded-xl border border-[var(--line-2)] p-2.5 font-mono text-xs text-[var(--ink)] focus:border-[var(--yellow)] focus:outline-none"
              />
              <p className="mt-1 text-[11px] text-[var(--fg-3)]">
                Used in filter query parameters (e.g. <code>/blog?category={slug || 'slug'}</code>).
              </p>
            </div>

            {/* Parent Category Support */}
            <div>
              <label className="block text-xs font-bold text-[var(--ink)] uppercase tracking-wider mb-1">
                Parent Category (Optional)
              </label>
              <CustomSelect
                value={parentId ?? ''}
                onChange={(val) => setParentId(val ? Number(val) : null)}
                searchable
                searchPlaceholder="Search parent category..."
                options={[
                  { value: '', label: 'None (Top-Level Category)' },
                  ...availableParents.map((parent) => ({
                    value: parent.id,
                    label: `${parent.name} (${parent.slug})`,
                  })),
                ]}
              />
              <p className="mt-1 text-[11px] text-[var(--fg-3)]">
                Assign a parent to nest this category as a subtopic.
              </p>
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
                placeholder="Brief editorial scope for this category..."
                className="w-full rounded-xl border border-[var(--line-2)] p-2.5 text-xs leading-relaxed text-[var(--ink)] focus:border-[var(--yellow)] focus:outline-none resize-y"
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
              <p className="mt-1 text-[11px] text-[var(--fg-3)]">
                Lower numbers appear first in filter bars and directory tabs.
              </p>
            </div>

            {/* Submit Action */}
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
                    Update Category
                  </>
                ) : (
                  <>
                    <Plus className="w-3.5 h-3.5" />
                    Add Category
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

        {/* RIGHT COLUMN: Category List & Hierarchy */}
        <div className="lg:col-span-7 space-y-3">
          {/* Search Bar */}
          <div className="rounded-2xl border border-[var(--line-2)] bg-white p-3 shadow-2xs">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[var(--dim)]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search categories by name, slug or description..."
                className="w-full rounded-xl border border-[var(--line-2)] bg-slate-50/50 pl-8 pr-3 py-1.5 text-xs text-[var(--ink)] placeholder:text-[var(--dim)] focus:border-[var(--yellow)] focus:bg-white focus:outline-none transition-colors"
              />
            </div>
          </div>

          {/* Categories Table */}
          <div className="rounded-2xl border border-[var(--line-2)] bg-white shadow-2xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-slate-50/80 border-b border-[var(--line-2)] text-[var(--fg-3)] font-mono uppercase tracking-wider text-2xs">
                  <tr>
                    <th className="py-3 px-4">Name &amp; Hierarchy</th>
                    <th className="py-3 px-3">Slug</th>
                    <th className="py-3 px-3 text-center">Order</th>
                    <th className="py-3 px-3 text-center">Articles</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--line-2)]/60 bg-white">
                  {filteredCategories.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-10 text-center text-[var(--dim)]">
                        No categories found.
                      </td>
                    </tr>
                  ) : (
                    topLevelCategories.map((topCat) => {
                      const children = childCategories.filter((c) => c.parentId === topCat.id)

                      return (
                        <React.Fragment key={topCat.id}>
                          {/* Top-Level Category Row */}
                          <tr className="hover:bg-slate-50/70 transition-colors">
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-2">
                                <span className="grid h-5 w-5 place-items-center rounded bg-ink text-[10px] font-bold text-[var(--yellow)]">
                                  {topCat.name[0]}
                                </span>
                                <div>
                                  <span className="font-bold text-xs text-[var(--ink)] block">
                                    {topCat.name}
                                  </span>
                                  {topCat.description && (
                                    <span className="text-[11px] text-[var(--fg-3)] block truncate max-w-xs">
                                      {topCat.description}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </td>

                            <td className="py-3 px-3">
                              <span className="rounded-full bg-slate-100 px-2 py-0.5 font-mono text-[10.5px] text-[var(--fg-2)] border border-slate-200">
                                {topCat.slug}
                              </span>
                            </td>

                            <td className="py-3 px-3 text-center font-mono text-2xs text-[var(--fg-3)]">
                              {topCat.displayOrder}
                            </td>

                            <td className="py-3 px-3 text-center">
                              <span
                                className={`rounded-full px-2 py-0.5 text-2xs font-mono font-bold ${
                                  (topCat.postCount || 0) > 0
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                    : 'bg-slate-100 text-slate-500'
                                }`}
                              >
                                {topCat.postCount || 0}
                              </span>
                            </td>

                            <td className="py-3 px-4 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleStartEdit(topCat)}
                                  className="p-1.5 rounded-lg border border-[var(--line-2)] bg-white hover:bg-slate-50 text-[var(--ink)] transition-colors cursor-pointer"
                                  title="Edit category"
                                >
                                  <Edit2 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleOpenDelete(topCat.id)}
                                  className="p-1.5 rounded-lg border border-rose-200 bg-white hover:bg-rose-50 text-rose-600 transition-colors cursor-pointer"
                                  title="Delete category"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>

                          {/* Nested Subcategories (Child Rows) */}
                          {children.map((subCat) => (
                            <tr
                              key={subCat.id}
                              className="bg-slate-50/40 hover:bg-slate-100/60 transition-colors"
                            >
                              <td className="py-2.5 px-4 pl-9">
                                <div className="flex items-center gap-2">
                                  <CornerDownRight className="w-3.5 h-3.5 text-[var(--dim)] shrink-0" />
                                  <div>
                                    <div className="flex items-center gap-1.5">
                                      <span className="font-semibold text-xs text-[var(--ink)]">
                                        {subCat.name}
                                      </span>
                                      <span className="text-[9.5px] font-mono text-[var(--fg-3)] bg-white px-1.5 py-0.2 rounded border border-[var(--line-2)]/60">
                                        sub
                                      </span>
                                    </div>
                                    {subCat.description && (
                                      <span className="text-[10.5px] text-[var(--fg-3)] block truncate max-w-xs">
                                        {subCat.description}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </td>

                              <td className="py-2.5 px-3">
                                <span className="rounded-full bg-white px-2 py-0.5 font-mono text-[10.5px] text-[var(--fg-2)] border border-slate-200">
                                  {subCat.slug}
                                </span>
                              </td>

                              <td className="py-2.5 px-3 text-center font-mono text-2xs text-[var(--fg-3)]">
                                {subCat.displayOrder}
                              </td>

                              <td className="py-2.5 px-3 text-center">
                                <span
                                  className={`rounded-full px-2 py-0.5 text-2xs font-mono font-bold ${
                                    (subCat.postCount || 0) > 0
                                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                      : 'bg-slate-100 text-slate-500'
                                  }`}
                                >
                                  {subCat.postCount || 0}
                                </span>
                              </td>

                              <td className="py-2.5 px-4 text-right">
                                <div className="flex items-center justify-end gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => handleStartEdit(subCat)}
                                    className="p-1.5 rounded-lg border border-[var(--line-2)] bg-white hover:bg-slate-50 text-[var(--ink)] transition-colors cursor-pointer"
                                    title="Edit subcategory"
                                  >
                                    <Edit2 className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleOpenDelete(subCat.id)}
                                    className="p-1.5 rounded-lg border border-rose-200 bg-white hover:bg-rose-50 text-rose-600 transition-colors cursor-pointer"
                                    title="Delete subcategory"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </React.Fragment>
                      )
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal (Reassign only when articles exist) */}
      {deletingId && (() => {
        const deletingCategory = categories.find((c) => c.id === deletingId)
        const hasPosts = (deletingCategory?.postCount || 0) > 0

        return (
          <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/60 backdrop-blur-xs p-4 animate-in fade-in duration-150">
            <div className="w-full max-w-md rounded-2xl border border-[var(--line-2)] bg-white p-5 shadow-2xl space-y-4">
              <div className="flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-full bg-rose-100 text-rose-600 shrink-0">
                  <AlertCircle className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-[var(--ink)]">
                    Delete &quot;{deletingCategory?.name}&quot;?
                  </h4>
                  <p className="text-xs text-[var(--fg-3)]">
                    {hasPosts
                      ? `There are ${deletingCategory?.postCount} article(s) assigned to this category.`
                      : 'This category has no assigned articles.'}
                  </p>
                </div>
              </div>

              {hasPosts && (
                <div className="rounded-xl border border-[var(--line-2)] p-3.5 bg-slate-50/70 space-y-2">
                  <label className="block text-xs font-bold text-[var(--ink)] uppercase tracking-wider">
                    Reassign Existing Articles To
                  </label>
                  <CustomSelect
                    value={reassignCategorySlug}
                    onChange={(val) => setReassignCategorySlug(val)}
                    searchable
                    searchPlaceholder="Search category to reassign..."
                    options={categories
                      .filter((c) => c.id !== deletingId)
                      .map((c) => ({
                        value: c.slug,
                        label: `${c.name} (${c.slug})`,
                      }))}
                  />
                  <p className="text-[11px] text-[var(--fg-3)]">
                    All articles under this category will automatically be moved to your selected category.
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
                  onClick={() => handleDeleteCategory(deletingId)}
                  disabled={isDeleting}
                  className="rounded-xl bg-rose-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-rose-700 cursor-pointer shadow-xs"
                >
                  {isDeleting
                    ? 'Deleting...'
                    : hasPosts
                    ? 'Reassign & Delete'
                    : 'Delete Category'}
                </button>
              </div>
            </div>
          </div>
        )
      })()}
    </div>
  )
}

export default CategoryManagerClient
