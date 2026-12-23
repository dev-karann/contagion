'use client'

import React, { useState, useTransition, useEffect } from 'react'
import {
  Search,
  SlidersHorizontal,
  ExternalLink,
  RefreshCw,
  Radio,
  CheckCircle2,
  AlertTriangle,
  X,
  FileCode,
  Globe,
  ChevronLeft,
  ChevronRight,
  MoreVertical,
  Check,
  AlertCircle,
  Sparkles,
} from 'lucide-react'
import { PageMetadataData, RouteCategory } from '@/lib/seo/types'
import {
  togglePageSitemapSettingAction,
  bulkUpdateSitemapSettingsAction,
  reindexAndPingAction,
} from '@/app/(admin)/_actions/seoActions'
import { EditPageSeoDrawer } from './EditPageSeoDrawer'

interface SitemapsDirectoryTableProps {
  pages: PageMetadataData[]
  onRefresh?: () => void
}

function getPageNumbers(current: number, total: number): (number | string)[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1)
  }
  if (current <= 4) {
    return [1, 2, 3, 4, 5, '...', total]
  }
  if (current >= total - 3) {
    return [1, '...', total - 4, total - 3, total - 2, total - 1, total]
  }
  return [1, '...', current - 1, current, current + 1, '...', total]
}

export function SitemapsDirectoryTable({ pages, onRefresh }: SitemapsDirectoryTableProps) {
  const [localPages, setLocalPages] = useState<PageMetadataData[]>(pages)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [selectedSitemapFilter, setSelectedSitemapFilter] = useState<'all' | 'xml' | 'html' | 'excluded' | 'conflict'>('all')
  const [pageSize, setPageSize] = useState<number>(10)
  const [currentPage, setCurrentPage] = useState<number>(1)

  const [loadingToggleKey, setLoadingToggleKey] = useState<string | null>(null)
  const [isReindexing, setIsReindexing] = useState(false)
  const [isBulkPending, setIsBulkPending] = useState(false)
  const [isBulkMenuOpen, setIsBulkMenuOpen] = useState(false)
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null)

  const [selectedPageForEdit, setSelectedPageForEdit] = useState<PageMetadataData | null>(null)

  // Sync props to local state if pages change externally
  useEffect(() => {
    setLocalPages(pages)
  }, [pages])

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type })
    setTimeout(() => {
      setToast(null)
    }, 3500)
  }

  // Counts
  const counts = {
    all: localPages.length,
    frontend_core: localPages.filter((p) => p.category === 'frontend_core').length,
    blog: localPages.filter((p) => p.category === 'blog').length,
    case_study: localPages.filter((p) => p.category === 'case_study').length,
    legal: localPages.filter((p) => p.category === 'legal').length,
    account: localPages.filter((p) => p.category === 'account').length,
    xmlIncluded: localPages.filter((p) => p.sitemapIncluded).length,
    htmlIncluded: localPages.filter((p) => p.htmlSitemapIncluded).length,
    excluded: localPages.filter((p) => !p.sitemapIncluded && !p.htmlSitemapIncluded).length,
    conflict: localPages.filter((p) => p.sitemapIncluded && !p.robotsIndex).length,
  }

  const categoryFilters = [
    { id: 'all', label: 'All Pages', count: counts.all },
    { id: 'frontend_core', label: 'Core Pages', count: counts.frontend_core },
    { id: 'blog', label: 'Blog Posts', count: counts.blog },
    { id: 'case_study', label: 'Case Studies', count: counts.case_study },
    { id: 'legal', label: 'Policies', count: counts.legal },
    { id: 'account', label: 'Login & Register', count: counts.account },
  ]

  const sitemapStatusFilters = [
    { id: 'all', label: 'All Statuses' },
    { id: 'xml', label: `In XML Sitemap (${counts.xmlIncluded})` },
    { id: 'html', label: `In HTML Sitemap (${counts.htmlIncluded})` },
    { id: 'excluded', label: `Excluded (${counts.excluded})` },
    ...(counts.conflict > 0 ? [{ id: 'conflict', label: `⚠️ Conflicts (${counts.conflict})` }] : []),
  ]

  const hasSearch = searchQuery.trim().length > 0
  const q = searchQuery.toLowerCase().trim()

  const filteredPages = localPages.filter((page) => {
    const matchesSearch =
      !hasSearch ||
      page.pageName.toLowerCase().includes(q) ||
      page.routePath.toLowerCase().includes(q) ||
      (page.sitemapCategory || '').toLowerCase().includes(q)

    const matchesCategory =
      selectedCategory === 'all' || page.category === selectedCategory

    let matchesSitemapFilter = true
    if (selectedSitemapFilter === 'xml') {
      matchesSitemapFilter = page.sitemapIncluded
    } else if (selectedSitemapFilter === 'html') {
      matchesSitemapFilter = page.htmlSitemapIncluded
    } else if (selectedSitemapFilter === 'excluded') {
      matchesSitemapFilter = !page.sitemapIncluded && !page.htmlSitemapIncluded
    } else if (selectedSitemapFilter === 'conflict') {
      matchesSitemapFilter = page.sitemapIncluded && !page.robotsIndex
    }

    return matchesSearch && matchesCategory && matchesSitemapFilter
  })

  // Pagination
  const totalItems = filteredPages.length
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize))
  const safeCurrentPage = Math.min(Math.max(1, currentPage), totalPages)
  const startIndex = (safeCurrentPage - 1) * pageSize
  const endIndex = Math.min(startIndex + pageSize, totalItems)
  const paginatedPages = filteredPages.slice(startIndex, endIndex)

  // Toggle Handlers
  const handleToggle = async (
    page: PageMetadataData,
    field: 'sitemapIncluded' | 'htmlSitemapIncluded'
  ) => {
    const key = `${page.routePath}-${field}`
    const previousVal = page[field]
    const nextVal = !previousVal

    // Optimistic Update
    setLocalPages((prev) =>
      prev.map((p) => (p.routePath === page.routePath ? { ...p, [field]: nextVal } : p))
    )
    setLoadingToggleKey(key)

    try {
      const res = await togglePageSitemapSettingAction(
        page.routePath,
        field,
        nextVal,
        page.pageName
      )
      if (res.success) {
        showToast(res.message, 'success')
      } else {
        // Revert on failure
        setLocalPages((prev) =>
          prev.map((p) => (p.routePath === page.routePath ? { ...p, [field]: previousVal } : p))
        )
        showToast(res.message, 'error')
      }
    } catch {
      // Revert on error
      setLocalPages((prev) =>
        prev.map((p) => (p.routePath === page.routePath ? { ...p, [field]: previousVal } : p))
      )
      showToast('Network error updating sitemap setting.', 'error')
    } finally {
      setLoadingToggleKey(null)
    }
  }

  // Bulk Actions
  const handleBulkUpdate = async (
    field: 'sitemapIncluded' | 'htmlSitemapIncluded',
    value: boolean
  ) => {
    setIsBulkMenuOpen(false)
    const routesToUpdate = filteredPages.map((p) => p.routePath)
    if (routesToUpdate.length === 0) return

    setIsBulkPending(true)
    // Optimistic update
    setLocalPages((prev) =>
      prev.map((p) => (routesToUpdate.includes(p.routePath) ? { ...p, [field]: value } : p))
    )

    try {
      const res = await bulkUpdateSitemapSettingsAction(routesToUpdate, field, value)
      if (res.success) {
        showToast(res.message, 'success')
      } else {
        showToast(res.message, 'error')
      }
    } catch {
      showToast('Bulk action failed.', 'error')
    } finally {
      setIsBulkPending(false)
    }
  }

  // Re-index and Ping Action
  const handleReindexAndPing = async () => {
    setIsReindexing(true)
    try {
      const res = await reindexAndPingAction()
      if (res.success) {
        showToast(
          `Sitemaps re-generated & ping dispatches sent to Google, Bing & IndexNow at ${res.timestamp}`,
          'success'
        )
        if (onRefresh) onRefresh()
      } else {
        showToast(res.message, 'error')
      }
    } catch {
      showToast('Error during reindex and ping.', 'error')
    } finally {
      setIsReindexing(false)
    }
  }

  const getCategoryBadge = (category: RouteCategory) => {
    switch (category) {
      case 'frontend_core':
        return (
          <span className="px-2 py-0.5 rounded-full text-2xs font-mono font-medium bg-blue-50 text-blue-700 border border-blue-200">
            Core
          </span>
        )
      case 'blog':
        return (
          <span className="px-2 py-0.5 rounded-full text-2xs font-mono font-medium bg-amber-50 text-amber-700 border border-amber-200">
            Blog
          </span>
        )
      case 'legal':
        return (
          <span className="px-2 py-0.5 rounded-full text-2xs font-mono font-medium bg-slate-100 text-slate-700 border border-slate-200">
            Legal
          </span>
        )
      case 'account':
        return (
          <span className="px-2 py-0.5 rounded-full text-2xs font-mono font-medium bg-purple-50 text-purple-700 border border-purple-200">
            Portal
          </span>
        )
      default:
        return (
          <span className="px-2 py-0.5 rounded-full text-2xs font-mono font-medium bg-slate-100 text-slate-600">
            {category}
          </span>
        )
    }
  }

  return (
    <div className="space-y-4 font-sans w-full">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-2xl animate-in slide-in-from-bottom-2 duration-200 text-xs font-semibold ${
            toast.type === 'error'
              ? 'bg-[#1c0f0a] text-orange-200 border border-orange-500/50'
              : 'bg-[var(--ink)] text-[var(--yellow)] border border-[var(--yellow)]/30'
          }`}
        >
          {toast.type === 'error' ? (
            <AlertCircle className="w-4 h-4 text-orange-400 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Top Header & Quick Actions Bar */}
      <div className="bg-white p-5 rounded-2xl border border-[var(--line-2)] shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-ink flex items-center gap-2">
              <FileCode className="w-4 h-4 text-[var(--ink)]" />
              <span>Per-Page Sitemap Controls</span>
            </h3>
            <p className="text-xs text-[var(--fg-2)] mt-0.5">
              Directly toggle XML &amp; HTML sitemap inclusion, audit search engine crawl targets, and configure per-page priority.
            </p>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
            <button
              type="button"
              onClick={handleReindexAndPing}
              disabled={isReindexing}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--ink)] hover:bg-[#0c1b3b] text-[var(--yellow)] text-xs font-semibold transition-colors shadow-2xs disabled:opacity-50 cursor-pointer"
              title="Ping Google, Bing & IndexNow to re-crawl sitemaps"
            >
              <Radio className={`w-3.5 h-3.5 ${isReindexing ? 'animate-pulse text-yellow' : ''}`} />
              <span>{isReindexing ? 'Pinging Engines...' : 'Ping Search Engines'}</span>
            </button>

            {/* Bulk Actions Menu */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsBulkMenuOpen(!isBulkMenuOpen)}
                disabled={isBulkPending}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-[var(--line-2)] text-ink hover:bg-slate-50 text-xs font-semibold transition-colors shadow-2xs cursor-pointer disabled:opacity-50"
              >
                <span>Bulk Actions</span>
                <MoreVertical className="w-3.5 h-3.5 text-[var(--fg-2)]" />
              </button>

              {isBulkMenuOpen && (
                <>
                  <div className="fixed inset-0 z-20" onClick={() => setIsBulkMenuOpen(false)} />
                  <div className="absolute right-0 top-full mt-1.5 w-60 rounded-xl bg-white border border-[var(--line-2)] shadow-xl z-30 p-1.5 space-y-1 text-xs text-ink">
                    <button
                      type="button"
                      onClick={() => handleBulkUpdate('sitemapIncluded', true)}
                      className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-100 flex items-center gap-2 cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Enable XML for filtered ({filteredPages.length})</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleBulkUpdate('sitemapIncluded', false)}
                      className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-100 flex items-center gap-2 text-rose-700 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5 text-rose-600" />
                      <span>Disable XML for filtered ({filteredPages.length})</span>
                    </button>
                    <div className="border-t border-[var(--line-2)] my-1" />
                    <button
                      type="button"
                      onClick={() => handleBulkUpdate('htmlSitemapIncluded', true)}
                      className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-100 flex items-center gap-2 cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5 text-blue-600" />
                      <span>Enable HTML for filtered ({filteredPages.length})</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleBulkUpdate('htmlSitemapIncluded', false)}
                      className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-100 flex items-center gap-2 text-rose-700 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5 text-rose-600" />
                      <span>Disable HTML for filtered ({filteredPages.length})</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Search & Category Filter Pills */}
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 pt-3 border-t border-[var(--line-2)]">
          {/* Search Input */}
          <div className="relative w-full lg:w-80">
            <Search className="w-4 h-4 text-[var(--dim)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value)
                setCurrentPage(1)
              }}
              placeholder="Search pages by title or route..."
              className="w-full pl-9 pr-8 py-2 text-xs rounded-xl border border-[var(--line-2)] bg-slate-50 text-ink placeholder:text-[var(--dim)] focus:outline-none focus:border-[var(--yellow)] transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 text-[var(--dim)] hover:text-ink cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Category Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            {categoryFilters.map((cat) => {
              const isActive = selectedCategory === cat.id
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(cat.id)
                    setCurrentPage(1)
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-slate-900 text-white shadow-2xs'
                      : 'bg-slate-100 text-[var(--fg-2)] hover:bg-slate-200'
                  }`}
                >
                  <span>{cat.label}</span>
                  <span
                    className={`px-1.5 py-0.2 rounded-full font-mono text-[10.5px] font-medium ${
                      isActive ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {cat.count}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Sitemap Status Secondary Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[var(--line-2)]/50">
          <span className="text-[11px] font-mono uppercase text-[var(--dim)] mr-1">Filter:</span>
          {sitemapStatusFilters.map((f) => {
            const isActive = selectedSitemapFilter === f.id
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => {
                  setSelectedSitemapFilter(f.id as any)
                  setCurrentPage(1)
                }}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-amber-100 text-amber-900 font-semibold'
                    : 'text-[var(--fg-2)] hover:bg-slate-100'
                }`}
              >
                {f.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Pages Table */}
      <div className="bg-white rounded-2xl border border-[var(--line-2)] shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[var(--line-2)] bg-slate-50/80 text-[11px] font-mono uppercase tracking-wider text-[var(--dim)]">
                <th className="py-3.5 px-5 font-medium">Page &amp; Route</th>
                <th className="py-3.5 px-3 font-medium">Sub-Sitemap</th>
                <th className="py-3.5 px-4 font-medium text-center">XML Sitemap (/sitemap.xml)</th>
                <th className="py-3.5 px-4 font-medium text-center">HTML Sitemap (/sitemap)</th>
                <th className="py-3.5 px-3 font-medium text-center">Robots Status</th>
                <th className="py-3.5 px-5 font-medium text-right">Configure</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--line-2)]">
              {paginatedPages.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-xs text-[var(--dim)]">
                    {hasSearch
                      ? `No pages matched "${searchQuery}". Clear your search query to view all pages.`
                      : 'No pages found in this category / filter.'}
                  </td>
                </tr>
              ) : (
                paginatedPages.map((page) => {
                  const isXmlLoading = loadingToggleKey === `${page.routePath}-sitemapIncluded`
                  const isHtmlLoading = loadingToggleKey === `${page.routePath}-htmlSitemapIncluded`
                  const isBlog = page.routePath.startsWith('/blog')
                  const targetSubSitemap = isBlog ? 'post-sitemap.xml' : 'page-sitemap.xml'
                  const hasNoindexConflict = page.sitemapIncluded && !page.robotsIndex

                  return (
                    <tr
                      key={page.routePath}
                      className="hover:bg-slate-50/70 transition-colors group"
                    >
                      {/* 1. Page & Route */}
                      <td className="py-3.5 px-5">
                        <div className="flex flex-col gap-0.5 max-w-xs">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-ink truncate text-[13px]">
                              {page.pageName}
                            </span>
                            {getCategoryBadge(page.category)}
                          </div>
                          <div className="flex items-center gap-1.5 text-xs font-mono text-[var(--dim)]">
                            <span className="truncate">{page.routePath}</span>
                            <a
                              href={page.routePath}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[var(--dim)] hover:text-ink opacity-0 group-hover:opacity-100 transition-opacity"
                              title="Open live page in new tab"
                            >
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          </div>
                        </div>
                      </td>

                      {/* 2. Sub-Sitemap Badge */}
                      <td className="py-3.5 px-3">
                        <span
                          className={`font-mono text-[10.5px] px-2 py-0.5 rounded-md border font-medium ${
                            isBlog
                              ? 'bg-amber-50 text-amber-800 border-amber-200'
                              : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          }`}
                        >
                          /{targetSubSitemap}
                        </span>
                      </td>

                      {/* 3. XML Sitemap Toggle & Priority */}
                      <td className="py-3.5 px-4 text-center">
                        <div className="flex flex-col items-center gap-1">
                          <label className="relative inline-flex items-center cursor-pointer">
                            <input
                              type="checkbox"
                              checked={page.sitemapIncluded}
                              disabled={isXmlLoading}
                              onChange={() => handleToggle(page, 'sitemapIncluded')}
                              className="sr-only peer"
                            />
                            <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[var(--ink)]"></div>
                          </label>
                          <span className="text-[10.5px] font-mono text-[var(--fg-3)]">
                            {page.sitemapPriority || '0.8'} · {page.sitemapChangefreq || 'weekly'}
                          </span>
                        </div>
                      </td>

                      {/* 4. HTML Sitemap Toggle & Category */}
                      <td className="py-3.5 px-4 text-center">
                        <div className="flex flex-col items-center gap-1">
                          <label className="relative inline-flex items-center cursor-pointer">
                            <input
                              type="checkbox"
                              checked={page.htmlSitemapIncluded}
                              disabled={isHtmlLoading}
                              onChange={() => handleToggle(page, 'htmlSitemapIncluded')}
                              className="sr-only peer"
                            />
                            <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[var(--ink)]"></div>
                          </label>
                          <span className="text-[10.5px] font-mono text-[var(--dim)] truncate max-w-[140px]" title={page.sitemapCategory}>
                            {page.sitemapCategory || 'Programmes & Curriculum'}
                          </span>
                        </div>
                      </td>

                      {/* 5. Robots Status */}
                      <td className="py-3.5 px-3 text-center">
                        <div className="flex flex-col items-center gap-0.5">
                          <span
                            className={`font-mono text-[11px] font-semibold ${
                              page.robotsIndex ? 'text-emerald-700' : 'text-rose-700'
                            }`}
                          >
                            {page.robotsIndex ? 'index' : 'noindex'}
                          </span>
                          {hasNoindexConflict && (
                            <span
                              className="inline-flex items-center gap-1 text-[10px] text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200 font-medium"
                              title="Page is toggled into XML sitemap but has noindex directive"
                            >
                              <AlertTriangle className="w-3 h-3 text-amber-600" />
                              <span>Conflict</span>
                            </span>
                          )}
                        </div>
                      </td>

                      {/* 6. Configure Action */}
                      <td className="py-3.5 px-5 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedPageForEdit(page)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-[var(--line-2)] bg-white hover:bg-slate-100 text-xs font-semibold text-ink transition-colors shadow-2xs cursor-pointer"
                          title="Open full sitemaps and indexing overrides drawer"
                        >
                          <SlidersHorizontal className="w-3.5 h-3.5 text-[var(--fg-2)]" />
                          <span>Configure</span>
                        </button>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        {totalPages > 1 && (
          <div className="p-4 border-t border-[var(--line-2)] bg-slate-50/50 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[var(--fg-2)]">
            <div className="flex items-center gap-2">
              <span>
                Showing <strong>{startIndex + 1}</strong> to <strong>{endIndex}</strong> of{' '}
                <strong>{totalItems}</strong> pages
              </span>
              <span className="text-[var(--dim)]">·</span>
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value))
                  setCurrentPage(1)
                }}
                className="bg-white border border-[var(--line-2)] rounded-lg px-2 py-1 text-xs text-ink focus:outline-none focus:border-[var(--yellow)]"
              >
                <option value={10}>10 / page</option>
                <option value={25}>25 / page</option>
                <option value={50}>50 / page</option>
              </select>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={safeCurrentPage === 1}
                className="p-1.5 rounded-lg border border-[var(--line-2)] bg-white text-ink hover:bg-slate-50 disabled:opacity-40 transition-colors cursor-pointer"
                aria-label="Previous page"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              {getPageNumbers(safeCurrentPage, totalPages).map((num, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => typeof num === 'number' && setCurrentPage(num)}
                  disabled={num === '...'}
                  className={`min-w-8 h-8 px-2 rounded-lg text-xs font-semibold transition-colors ${
                    num === safeCurrentPage
                      ? 'bg-slate-900 text-white'
                      : num === '...'
                      ? 'text-[var(--dim)] cursor-default'
                      : 'bg-white border border-[var(--line-2)] text-ink hover:bg-slate-50 cursor-pointer'
                  }`}
                >
                  {num}
                </button>
              ))}

              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={safeCurrentPage === totalPages}
                className="p-1.5 rounded-lg border border-[var(--line-2)] bg-white text-ink hover:bg-slate-50 disabled:opacity-40 transition-colors cursor-pointer"
                aria-label="Next page"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Edit Page Drawer (Opens directly on Dual Sitemaps tab) */}
      {selectedPageForEdit && (
        <EditPageSeoDrawer
          page={selectedPageForEdit}
          initialTab="sitemaps"
          onClose={() => setSelectedPageForEdit(null)}
          onSaved={() => {
            setSelectedPageForEdit(null)
            showToast('Sitemaps configuration saved.', 'success')
            if (onRefresh) onRefresh()
          }}
        />
      )}
    </div>
  )
}
