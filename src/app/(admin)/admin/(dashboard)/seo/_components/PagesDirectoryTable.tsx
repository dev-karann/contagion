'use client'

import React, { useState } from 'react'
import {
  Search,
  SlidersHorizontal,
  ExternalLink,
  Edit3,
  Layers,
  Code,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  Info,
  Check,
  X,
  FileText,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import { PageMetadataData, RouteCategory } from '@/lib/seo/types'
import { CustomSelect } from '@/components/ui/form/CustomSelect'

interface PagesDirectoryTableProps {
  pages: PageMetadataData[]
  onEditPage: (page: PageMetadataData) => void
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

export function PagesDirectoryTable({ pages, onEditPage }: PagesDirectoryTableProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [pageSize, setPageSize] = useState<number>(10)
  const [currentPage, setCurrentPage] = useState<number>(1)

  const counts = {
    all: pages.length,
    frontend_core: pages.filter((p) => p.category === 'frontend_core').length,
    blog: pages.filter((p) => p.category === 'blog').length,
    case_study: pages.filter((p) => p.category === 'case_study').length,
    legal: pages.filter((p) => p.category === 'legal').length,
    account: pages.filter((p) => p.category === 'account').length,
  }

  const categoryFilters = [
    { id: 'all', label: 'All Pages', count: counts.all },
    { id: 'frontend_core', label: 'Core Frontend', count: counts.frontend_core },
    { id: 'blog', label: 'Blog & Articles', count: counts.blog },
    { id: 'case_study', label: 'Case Studies', count: counts.case_study },
    { id: 'legal', label: 'Policies', count: counts.legal },
    { id: 'account', label: 'Login & Register', count: counts.account },
  ]

  const hasSearch = searchQuery.trim().length > 0
  const q = searchQuery.toLowerCase().trim()

  const filteredPages = pages.filter((page) => {
    const matchesSearch =
      !hasSearch ||
      page.pageName.toLowerCase().includes(q) ||
      page.routePath.toLowerCase().includes(q) ||
      (page.metaTitle || '').toLowerCase().includes(q) ||
      (page.metaDescription || '').toLowerCase().includes(q) ||
      (page.keywords || '').toLowerCase().includes(q)

    const matchesCategory =
      selectedCategory === 'all' || page.category === selectedCategory

    return matchesSearch && matchesCategory
  })

  // Pagination calculations
  const totalItems = filteredPages.length
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize))
  const safeCurrentPage = Math.min(Math.max(1, currentPage), totalPages)
  const startIndex = (safeCurrentPage - 1) * pageSize
  const endIndex = Math.min(startIndex + pageSize, totalItems)
  const paginatedPages = filteredPages.slice(startIndex, endIndex)

  const handleSearchChange = (val: string) => {
    setSearchQuery(val)
    setCurrentPage(1)
    // When actively typing search query, ensure searching across all categories
    if (val.trim() && selectedCategory !== 'all') {
      setSelectedCategory('all')
    }
  }

  const handleCategorySelect = (catId: string) => {
    setSelectedCategory(catId)
    setCurrentPage(1)
  }

  const handleClearSearch = () => {
    setSearchQuery('')
    setCurrentPage(1)
  }

  const getScoreBadge = (score?: number) => {
    const val = score ?? 0
    if (val >= 80) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-mono font-normal bg-emerald-100 text-emerald-800 border border-emerald-300">
          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
          <span>{val}%</span>
        </span>
      )
    }
    if (val >= 50) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-mono font-normal bg-amber-100 text-amber-800 border border-amber-300">
          <AlertTriangle className="w-3 h-3 text-amber-600" />
          <span>{val}%</span>
        </span>
      )
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-mono font-normal bg-rose-100 text-rose-800 border border-rose-300">
        <ShieldAlert className="w-3 h-3 text-rose-600" />
        <span>{val}%</span>
      </span>
    )
  }

  const getCategoryBadge = (cat: RouteCategory) => {
    switch (cat) {
      case 'frontend_core':
        return <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-blue-50 text-blue-700 border border-blue-200">Core</span>
      case 'blog':
        return <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-purple-50 text-purple-700 border border-purple-200">Blog</span>
      case 'case_study':
        return <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-cyan-50 text-cyan-800 border border-cyan-200">Case Study</span>
      case 'legal':
        return <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-slate-100 text-slate-700 border border-slate-200">Legal</span>
      case 'account':
        return <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-amber-50 text-amber-800 border border-amber-200">Account</span>
      default:
        return <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-slate-100 text-slate-700">Other</span>
    }
  }

  return (
    <div className="space-y-4 font-sans">
      {/* Search & Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-[var(--line-2)] shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Search Input */}
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-[var(--dim)] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Search across all pages, paths, or titles..."
            className="w-full pl-9 pr-8 py-2 text-xs rounded-xl border border-[var(--line-2)] bg-slate-50 text-ink placeholder:text-[var(--dim)] focus:outline-none focus:border-[var(--yellow)] transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={handleClearSearch}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 text-[var(--dim)] hover:text-ink cursor-pointer"
              title="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-1.5 w-full sm:w-auto">
          {categoryFilters.map((cat) => {
            const isActive = selectedCategory === cat.id
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategorySelect(cat.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-slate-900 text-white shadow-2xs'
                    : 'bg-slate-100 text-[var(--fg-2)] hover:bg-slate-200'
                }`}
              >
                <span>{cat.label}</span>
                <span
                  className={`px-1.5 py-0.2 rounded-full font-mono text-[10.5px] font-medium transition-colors ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {cat.count}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Active Search Notification */}
      {hasSearch && (
        <div className="flex items-center justify-between px-4 py-2 rounded-xl bg-yellow-50 border border-yellow/60 text-xs text-ink shadow-2xs">
          <span className="font-mono text-2xs">
            Searching across all pages: found <strong>{totalItems}</strong> {totalItems === 1 ? 'match' : 'matches'} for &quot;{searchQuery}&quot;
          </span>
          <button
            type="button"
            onClick={handleClearSearch}
            className="text-2xs font-semibold text-ink underline hover:no-underline cursor-pointer"
          >
            Clear Search
          </button>
        </div>
      )}

      {/* Pages Table */}
      <div className="bg-white rounded-2xl border border-[var(--line-2)] shadow-2xs overflow-visible">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[var(--line-2)] bg-slate-50/80 text-[11px] font-mono uppercase tracking-wider text-[var(--dim)]">
                <th className="py-3.5 px-5 font-medium">Page & URL</th>
                <th className="py-3.5 px-3 font-medium">Category</th>
                <th className="py-3.5 px-3 font-medium">Robots Indexing</th>
                <th className="py-3.5 px-3 font-medium">Sitemaps</th>
                <th className="py-3.5 px-3 font-medium text-center">Schemas</th>
                <th className="py-3.5 px-3 font-medium text-center">Scripts</th>
                <th className="py-3.5 px-4 font-medium text-center">SEO Health</th>
                <th className="py-3.5 px-5 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--line-2)]">
              {paginatedPages.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-xs text-[var(--dim)]">
                    {hasSearch
                      ? `No pages matched "${searchQuery}". Click "Clear Search" to view all pages.`
                      : 'No pages in this category.'}
                  </td>
                </tr>
              ) : (
                paginatedPages.map((page) => (
                  <tr
                    key={page.routePath}
                    onClick={() => onEditPage(page)}
                    className="hover:bg-slate-50/80 transition-colors group cursor-pointer"
                  >
                    {/* Page Name & URL */}
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-ink group-hover:text-[var(--blue-link)] transition-colors">
                          {page.pageName}
                        </span>
                        {page.isCustomized && (
                          <span
                            title="Custom SEO Overrides: This page has customized metadata, robots directives, or social cards saved in the database."
                            className="px-1.5 py-0.2 rounded text-[10px] font-mono bg-[var(--yellow)] text-ink font-medium cursor-help"
                          >
                            Custom
                          </span>
                        )}
                      </div>
                      <div className="font-mono text-[11px] text-[var(--dim)] mt-0.5 flex items-center gap-1.5">
                        <span>{page.routePath}</span>
                        <a
                          href={page.routePath}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="opacity-0 group-hover:opacity-100 transition-opacity hover:text-ink"
                          title="Open public page"
                        >
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </td>

                    {/* Category */}
                    <td className="py-3.5 px-3">
                      {getCategoryBadge(page.category)}
                    </td>

                    {/* Robots Indexing */}
                    <td className="py-3.5 px-3">
                      <div className="flex flex-col gap-0.5">
                        <span
                          className={`inline-block font-mono text-[11px] font-medium ${
                            page.robotsIndex ? 'text-emerald-700' : 'text-rose-700'
                          }`}
                        >
                          {page.robotsIndex ? 'index' : 'noindex'}
                        </span>
                        <span className="text-[10px] text-[var(--dim)] font-mono">
                          {page.robotsFollow ? 'follow' : 'nofollow'}
                        </span>
                      </div>
                    </td>

                    {/* Sitemaps */}
                    <td className="py-3.5 px-3">
                      <div className="flex items-center gap-1.5 font-mono text-[10px]">
                        <span
                          className={`px-1.5 py-0.5 rounded ${
                            page.sitemapIncluded
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-slate-100 text-slate-400'
                          }`}
                          title="XML Sitemap Inclusion"
                        >
                          XML
                        </span>
                        <span
                          className={`px-1.5 py-0.5 rounded ${
                            page.htmlSitemapIncluded
                              ? 'bg-blue-50 text-blue-700 border border-blue-200'
                              : 'bg-slate-100 text-slate-400'
                          }`}
                          title="HTML Sitemap Directory Inclusion"
                        >
                          HTML
                        </span>
                      </div>
                    </td>

                    {/* Schemas Attached */}
                    <td className="py-3.5 px-3 text-center">
                      <span className="inline-flex items-center gap-1 font-mono text-xs font-normal text-[var(--fg-2)]">
                        <Layers className="w-3 h-3 text-[var(--dim)]" />
                        <span>{page.attachedSchemasCount ?? 0}</span>
                      </span>
                    </td>

                    {/* Scripts Attached */}
                    <td className="py-3.5 px-3 text-center">
                      <span className="inline-flex items-center gap-1 font-mono text-xs font-normal text-[var(--dim)]">
                        <Code className="w-3 h-3 text-[var(--dim)]" />
                        <span>{page.attachedScriptsCount ?? 0}</span>
                      </span>
                    </td>

                    {/* SEO Health Grade */}
                    <td className="py-3.5 px-4 text-center">
                      {getScoreBadge(page.healthScore)}
                    </td>

                    {/* Action */}
                    <td className="py-3.5 px-5 text-right">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          onEditPage(page)
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 group-hover:bg-[var(--yellow)] text-ink text-xs font-semibold transition-all shadow-2xs"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        <div className="p-4 bg-slate-50/70 border-t border-[var(--line-2)] rounded-b-2xl relative z-10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          {/* Left: Info & Per Page Custom Select */}
          <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-start">
            <span className="text-[var(--fg-2)] font-mono text-2xs">
              {totalItems === 0
                ? '0 pages'
                : `Showing ${startIndex + 1}–${endIndex} of ${totalItems} pages`}
            </span>

            <div className="flex items-center gap-2">
              <span className="text-2xs font-mono text-[var(--dim)]">Per page:</span>
              <div className="w-32 relative z-20">
                <CustomSelect
                  options={[
                    { label: '10 / page', value: 10 },
                    { label: '20 / page', value: 20 },
                    { label: '50 / page', value: 50 },
                    { label: 'All', value: 9999 },
                  ]}
                  value={pageSize}
                  onChange={(val) => {
                    setPageSize(Number(val))
                    setCurrentPage(1)
                  }}
                  sizeVariant="sm"
                  dropdownPosition="top"
                />
              </div>
            </div>
          </div>

          {/* Right: Page Buttons */}
          {totalPages > 1 && (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={safeCurrentPage === 1}
                className="p-1.5 px-2.5 rounded-lg border border-[var(--line-2)] bg-white text-ink hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed font-medium text-xs transition-colors cursor-pointer flex items-center gap-1"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Prev</span>
              </button>

              {getPageNumbers(safeCurrentPage, totalPages).map((pageNum, idx) => {
                if (pageNum === '...') {
                  return (
                    <span key={`dots-${idx}`} className="px-2 py-1 text-2xs text-[var(--dim)]">
                      ...
                    </span>
                  )
                }
                const isCurrent = pageNum === safeCurrentPage
                return (
                  <button
                    key={pageNum}
                    type="button"
                    onClick={() => setCurrentPage(Number(pageNum))}
                    className={`min-w-8 h-8 rounded-lg text-xs font-mono font-medium transition-all cursor-pointer ${
                      isCurrent
                        ? 'bg-slate-900 text-white shadow-2xs'
                        : 'bg-white border border-[var(--line-2)] text-ink hover:bg-slate-100'
                    }`}
                  >
                    {pageNum}
                  </button>
                )
              })}

              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={safeCurrentPage === totalPages}
                className="p-1.5 px-2.5 rounded-lg border border-[var(--line-2)] bg-white text-ink hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed font-medium text-xs transition-colors cursor-pointer flex items-center gap-1"
              >
                <span>Next</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
