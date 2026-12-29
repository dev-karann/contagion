'use client'

import React, { useMemo, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import {
  Briefcase,
  FolderTree,
  Plus,
  Search,
  CheckCircle2,
  AlertCircle,
  X,
  RotateCcw,
} from 'lucide-react'
import {
  deleteCaseStudyRecordAction,
  duplicateCaseStudyAction,
  getCaseStudiesAdminAction,
  getCaseStudyCategoriesAdminAction,
  toggleCaseStudyFeaturedAction,
  toggleCaseStudyStatusAction,
} from '@/app/(admin)/_actions/caseStudyActions'
import { ConfirmDialog, type ConfirmDialogConfig } from '@/components/ui/ConfirmDialog'
import { CustomSelect } from '@/components/ui/form/CustomSelect'
import { CaseStudiesTable } from './CaseStudiesTable'
import { CaseStudyEditDrawer } from './CaseStudyEditDrawer'
import { CaseStudyCategoriesTab } from './CaseStudyCategoriesTab'
import { CreateCaseStudyModal } from './modals/CreateCaseStudyModal'
import type {
  CaseStudyCategorySummary,
  CaseStudiesTab,
  CaseStudyStatus,
  CaseStudyWithCategories,
} from './types'

interface CaseStudiesClientProps {
  initialItems: CaseStudyWithCategories[]
  initialCategories: CaseStudyCategorySummary[]
}

export function CaseStudiesClient({
  initialItems,
  initialCategories,
}: CaseStudiesClientProps) {
  const router = useRouter()
  const [items, setItems] = useState<CaseStudyWithCategories[]>(initialItems)
  const [categories, setCategories] = useState<CaseStudyCategorySummary[]>(initialCategories)
  const [activeTab, setActiveTab] = useState<CaseStudiesTab>('pages')
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [categoryFilter, setCategoryFilter] = useState<string>('all')
  const [editingItem, setEditingItem] = useState<CaseStudyWithCategories | null>(null)
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [busyId, setBusyId] = useState<number | null>(null)
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogConfig | null>(null)
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  )

  const categoryNameMap = useMemo(() => {
    const map = new Map<string, string>()
    categories.forEach((c) => map.set(c.slug, c.name))
    return map
  }, [categories])

  const refreshAll = async () => {
    const [itemsRes, catsRes] = await Promise.all([
      getCaseStudiesAdminAction(),
      getCaseStudyCategoriesAdminAction(),
    ])
    if (itemsRes.success) setItems(itemsRes.data)
    if (catsRes.success) setCategories(catsRes.data)
    router.refresh()
  }

  const showFeedback = (type: 'success' | 'error', message: string) => {
    setFeedback({ type, message })
  }

  const handleDuplicate = async (item: CaseStudyWithCategories) => {
    setBusyId(item.id)
    const res = await duplicateCaseStudyAction(item.id)
    setBusyId(null)
    if (!res.success) {
      showFeedback('error', res.error || 'Failed to duplicate case study.')
      return
    }
    await refreshAll()
    showFeedback('success', `Duplicated "${item.title}" as a new draft.`)
  }

  const handleToggleFeatured = async (item: CaseStudyWithCategories) => {
    setBusyId(item.id)
    const next = !item.isFeatured
    const res = await toggleCaseStudyFeaturedAction(item.id, next)
    setBusyId(null)
    if (!res.success) {
      showFeedback('error', res.error || 'Failed to update featured state.')
      return
    }
    setItems((prev) => prev.map((row) => (row.id === item.id ? { ...row, isFeatured: next } : row)))
  }

  const handleChangeStatus = async (item: CaseStudyWithCategories, status: CaseStudyStatus) => {
    setBusyId(item.id)
    const res = await toggleCaseStudyStatusAction(item.id, status)
    setBusyId(null)
    if (!res.success) {
      showFeedback('error', res.error || 'Failed to update status.')
      return
    }
    setItems((prev) => prev.map((row) => (row.id === item.id ? { ...row, status } : row)))
    showFeedback('success', `Marked "${item.title}" as ${status}.`)
  }

  const handleDeleteOrphan = (item: CaseStudyWithCategories) => {
    setConfirmDialog({
      isOpen: true,
      title: `Remove "${item.title}"?`,
      description: `The hardcoded route ${item.routePath} no longer exists on disk. Removing this record deletes its saved metadata and category mappings.`,
      confirmLabel: 'Remove Record',
      variant: 'danger',
      onConfirm: async () => {
        const res = await deleteCaseStudyRecordAction(item.id)
        if (!res.success) {
          showFeedback('error', res.error || 'Failed to remove record.')
          return
        }
        await refreshAll()
        showFeedback('success', `Removed missing route record "${item.title}".`)
      },
    })
  }

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return items.filter((item) => {
      if (statusFilter === 'missing' && item.existsInFs) return false
      if (statusFilter !== 'all' && statusFilter !== 'missing' && item.status !== statusFilter) {
        return false
      }
      if (
        categoryFilter !== 'all' &&
        !item.categorySlugs.includes(categoryFilter) &&
        item.primaryCategorySlug !== categoryFilter
      ) {
        return false
      }
      if (!q) return true
      return (
        item.title.toLowerCase().includes(q) ||
        item.slug.toLowerCase().includes(q) ||
        (item.clientName || '').toLowerCase().includes(q) ||
        (item.excerpt || '').toLowerCase().includes(q)
      )
    })
  }, [items, searchQuery, statusFilter, categoryFilter])

  const hasActiveFilters =
    searchQuery.trim().length > 0 || statusFilter !== 'all' || categoryFilter !== 'all'

  const handleResetFilters = () => {
    setSearchQuery('')
    setStatusFilter('all')
    setCategoryFilter('all')
  }

  const stats = useMemo(
    () => ({
      total: items.length,
      published: items.filter((i) => i.status === 'published').length,
      draft: items.filter((i) => i.status === 'draft').length,
      archived: items.filter((i) => i.status === 'archived').length,
      missing: items.filter((i) => !i.existsInFs).length,
      categories: categories.length,
    }),
    [items, categories]
  )

  const statusPills = [
    { id: 'all', label: 'All', count: stats.total, dotColor: undefined },
    { id: 'published', label: 'Published', count: stats.published, dotColor: 'bg-emerald-500' },
    { id: 'draft', label: 'Drafts', count: stats.draft, dotColor: 'bg-amber-500' },
    ...(stats.archived > 0
      ? [{ id: 'archived', label: 'Archived', count: stats.archived, dotColor: 'bg-slate-400' }]
      : []),
    ...(stats.missing > 0
      ? [{ id: 'missing', label: 'Missing Routes', count: stats.missing, dotColor: 'bg-rose-500' }]
      : []),
  ]

  return (
    <div className="space-y-4 font-sans">
      {/* Compact Header matching Blog & Editorial CMS */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-1">
        <div className="min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <h1 className="text-2xl font-bold tracking-tight text-[var(--ink)]">
              Case Studies
            </h1>
            <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-[var(--fg-2)] font-mono font-medium">
              {stats.total} {stats.total === 1 ? 'Page' : 'Pages'}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[var(--fg-2)] truncate">
            Create, compose sections, assign categories, and publish{' '}
            <code className="font-mono text-xs">/case-study/*</code> pages (separate from{' '}
            <code className="font-mono text-xs">/work</code>).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {/* View Switcher Tabs: Pages | Categories */}
          <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1 border border-[var(--line-2)]/60">
            <button
              type="button"
              onClick={() => setActiveTab('pages')}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs transition-colors cursor-pointer ${
                activeTab === 'pages'
                  ? 'bg-white font-bold text-[var(--ink)] shadow-2xs'
                  : 'font-semibold text-[var(--fg-3)] hover:text-[var(--ink)]'
              }`}
            >
              <Briefcase
                className={`w-3.5 h-3.5 ${activeTab === 'pages' ? 'text-blue-link' : ''}`}
              />
              <span>Pages</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('categories')}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs transition-colors cursor-pointer ${
                activeTab === 'categories'
                  ? 'bg-white font-bold text-[var(--ink)] shadow-2xs'
                  : 'font-semibold text-[var(--fg-3)] hover:text-[var(--ink)]'
              }`}
            >
              <FolderTree
                className={`w-3.5 h-3.5 ${activeTab === 'categories' ? 'text-blue-link' : ''}`}
              />
              <span>Categories</span>
              <span className="text-[10px] font-mono px-1.5 rounded-full bg-slate-200/70 text-[var(--fg-2)]">
                {stats.categories}
              </span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setIsCreateOpen(true)}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-[var(--ink)] text-white hover:opacity-90 font-semibold text-xs tracking-tight transition-opacity shadow-2xs cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Case Study</span>
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`px-3.5 py-2.5 rounded-xl border flex items-center justify-between gap-3 text-xs ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="opacity-70 hover:opacity-100 cursor-pointer"
            aria-label="Dismiss notification"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {activeTab === 'pages' ? (
        <div className="space-y-3">
          {/* Status Pills Rail (matches BlogFilterBar) */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              {statusPills.map((pill) => {
                const isActive = statusFilter === pill.id
                return (
                  <button
                    key={pill.id}
                    type="button"
                    onClick={() => setStatusFilter(pill.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                      isActive
                        ? 'bg-slate-900 text-white shadow-2xs'
                        : 'bg-white border border-[var(--line-2)] text-[var(--fg-2)] hover:bg-slate-100 hover:text-[var(--ink)]'
                    }`}
                  >
                    {pill.dotColor && (
                      <span
                        className={`w-1.5 h-1.5 rounded-full shrink-0 ${pill.dotColor} ${
                          isActive ? 'ring-2 ring-white/30' : ''
                        }`}
                      />
                    )}
                    <span>{pill.label}</span>
                    <span
                      className={`px-1.5 py-0.2 rounded-full font-mono text-[10px] font-medium ${
                        isActive ? 'bg-white/20 text-white' : 'bg-slate-100 text-[var(--fg-3)]'
                      }`}
                    >
                      {pill.count}
                    </span>
                  </button>
                )
              })}
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold text-[var(--fg-3)] hover:text-rose-700 bg-white border border-[var(--line-2)] hover:border-rose-300 transition-colors cursor-pointer"
                title="Clear all filters and search"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset Filters</span>
              </button>
            )}
          </div>

          {/* Compact Search & Filter Bar */}
          <div className="p-3 rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs flex flex-col lg:flex-row gap-2.5 items-stretch lg:items-center justify-between">
            <div className="relative flex-1 min-w-[240px]">
              <Search className="w-4 h-4 text-[var(--dim)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search title, slug, client, or excerpt..."
                className="w-full pl-9 pr-8 py-2 rounded-xl border border-[var(--line-2)] text-xs text-[var(--ink)] placeholder:text-[var(--dim)] bg-slate-50/70"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--dim)] hover:text-[var(--ink)] cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <div className="w-full sm:w-52">
                <CustomSelect
                  options={[
                    { value: 'all', label: 'All Categories' },
                    ...categories.map((c) => ({
                      value: c.slug,
                      label: `${c.name} (${c.caseStudyCount})`,
                    })),
                  ]}
                  value={categoryFilter}
                  onChange={(val) => setCategoryFilter(String(val || 'all'))}
                />
              </div>

              <span className="hidden sm:inline-block text-xs font-mono text-[var(--fg-3)] whitespace-nowrap pl-1">
                {filteredItems.length} of {stats.total}
              </span>
            </div>
          </div>

          <CaseStudiesTable
            items={filteredItems}
            categoryNameMap={categoryNameMap}
            onEdit={setEditingItem}
            onToggleFeatured={handleToggleFeatured}
            onChangeStatus={handleChangeStatus}
            onDuplicate={handleDuplicate}
            onDeleteOrphan={handleDeleteOrphan}
            busyId={busyId}
          />
        </div>
      ) : (
        <CaseStudyCategoriesTab
          categories={categories}
          onChanged={refreshAll}
          onFeedback={showFeedback}
        />
      )}

      {editingItem && (
        <CaseStudyEditDrawer
          item={editingItem}
          categories={categories}
          onClose={() => setEditingItem(null)}
          onSaved={async () => {
            setEditingItem(null)
            await refreshAll()
            showFeedback('success', 'Case study metadata saved.')
          }}
        />
      )}

      <CreateCaseStudyModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        categories={categories}
      />

      <ConfirmDialog dialog={confirmDialog} onClose={() => setConfirmDialog(null)} />
    </div>
  )
}
