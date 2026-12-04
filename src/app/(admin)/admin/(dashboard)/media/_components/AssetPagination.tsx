'use client'

import React from 'react'
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from 'lucide-react'
import { CustomSelect } from '@/components/ui/form/CustomSelect'

interface AssetPaginationProps {
  currentPage: number
  totalItems: number
  pageSize: number
  pageSizeOptions?: number[]
  onPageChange: (page: number) => void
  onPageSizeChange: (size: number) => void
  className?: string
}

export const AssetPagination: React.FC<AssetPaginationProps> = ({
  currentPage,
  totalItems,
  pageSize,
  pageSizeOptions = [15, 25, 35, 50],
  onPageChange,
  onPageSizeChange,
  className = '',
}) => {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize))

  // Ensure current page is valid
  const safeCurrentPage = Math.min(Math.max(1, currentPage), totalPages)

  const startItem = totalItems === 0 ? 0 : (safeCurrentPage - 1) * pageSize + 1
  const endItem = Math.min(safeCurrentPage * pageSize, totalItems)

  // Calculate visible page numbers with ellipsis
  const getPageNumbers = () => {
    const pages: (number | string)[] = []
    const delta = 1 // pages around current

    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i)
    } else {
      pages.push(1)
      if (safeCurrentPage > 3) {
        pages.push('...')
      }

      const start = Math.max(2, safeCurrentPage - delta)
      const end = Math.min(totalPages - 1, safeCurrentPage + delta)

      for (let i = start; i <= end; i++) {
        pages.push(i)
      }

      if (safeCurrentPage < totalPages - 2) {
        pages.push('...')
      }
      pages.push(totalPages)
    }

    return pages
  }

  const handlePageClick = (page: number) => {
    if (page >= 1 && page <= totalPages && page !== safeCurrentPage) {
      onPageChange(page)
    }
  }

  if (totalItems === 0) return null

  return (
    <div
      className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 bg-white rounded-2xl border border-[var(--line-2)] shadow-2xs font-sans text-xs ${className}`}
    >
      {/* Left: Summary Count */}
      <div className="flex items-center gap-2 text-[var(--fg-2)] font-mono text-2xs">
        <span>Showing</span>
        <span className="font-bold text-[var(--ink)]">
          {startItem}–{endItem}
        </span>
        <span>of</span>
        <span className="font-bold text-[var(--ink)]">{totalItems}</span>
        <span>assets</span>
        {totalPages > 1 && (
          <span className="text-[var(--dim)]">
            &middot; Page {safeCurrentPage} of {totalPages}
          </span>
        )}
      </div>

      {/* Right: Page Size Selector & Navigation Buttons */}
      <div className="flex items-center gap-3 self-end sm:self-auto flex-wrap sm:flex-nowrap">
        {/* Page Size Selector */}
        <div className="flex items-center gap-1.5 text-2xs font-mono text-[var(--dim)]">
          <span>Per page:</span>
          <div className="w-24">
            <CustomSelect
              value={String(pageSize)}
              onChange={(val) => onPageSizeChange(Number(val))}
              options={pageSizeOptions.map((opt) => ({
                value: String(opt),
                label: `${opt} items`,
              }))}
              sizeVariant="sm"
            />
          </div>
        </div>

        {/* Page Buttons (only if more than 1 page) */}
        {totalPages > 1 && (
          <div className="flex items-center gap-1">
            {/* First Page */}
            <button
              type="button"
              onClick={() => handlePageClick(1)}
              disabled={safeCurrentPage <= 1}
              className="p-1.5 rounded-lg border border-[var(--line-2)] hover:bg-slate-100 disabled:opacity-30 disabled:hover:bg-transparent text-[var(--ink)] transition-colors cursor-pointer"
              title="First page"
            >
              <ChevronsLeft className="w-3.5 h-3.5" />
            </button>

            {/* Previous */}
            <button
              type="button"
              onClick={() => handlePageClick(safeCurrentPage - 1)}
              disabled={safeCurrentPage <= 1}
              className="p-1.5 rounded-lg border border-[var(--line-2)] hover:bg-slate-100 disabled:opacity-30 disabled:hover:bg-transparent text-[var(--ink)] transition-colors cursor-pointer"
              title="Previous page"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>

            {/* Numbered Page Pills */}
            <div className="flex items-center gap-1">
              {getPageNumbers().map((p, idx) => {
                if (p === '...') {
                  return (
                    <span
                      key={`ellipsis-${idx}`}
                      className="px-1 text-[var(--dim)] font-mono text-2xs select-none"
                    >
                      &hellip;
                    </span>
                  )
                }

                const pageNum = p as number
                const isActive = pageNum === safeCurrentPage

                return (
                  <button
                    key={pageNum}
                    type="button"
                    onClick={() => handlePageClick(pageNum)}
                    className={`min-w-[28px] h-7 px-2 rounded-lg font-mono text-2xs font-semibold transition-all cursor-pointer ${
                      isActive
                        ? 'bg-[var(--ink)] text-[var(--yellow)] shadow-xs'
                        : 'border border-[var(--line-2)] bg-white hover:bg-slate-100 text-[var(--ink)]'
                    }`}
                  >
                    {pageNum}
                  </button>
                )
              })}
            </div>

            {/* Next */}
            <button
              type="button"
              onClick={() => handlePageClick(safeCurrentPage + 1)}
              disabled={safeCurrentPage >= totalPages}
              className="p-1.5 rounded-lg border border-[var(--line-2)] hover:bg-slate-100 disabled:opacity-30 disabled:hover:bg-transparent text-[var(--ink)] transition-colors cursor-pointer"
              title="Next page"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>

            {/* Last Page */}
            <button
              type="button"
              onClick={() => handlePageClick(totalPages)}
              disabled={safeCurrentPage >= totalPages}
              className="p-1.5 rounded-lg border border-[var(--line-2)] hover:bg-slate-100 disabled:opacity-30 disabled:hover:bg-transparent text-[var(--ink)] transition-colors cursor-pointer"
              title="Last page"
            >
              <ChevronsRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default AssetPagination
