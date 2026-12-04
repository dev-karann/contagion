'use client'

import React from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { CustomSelect } from '@/components/ui/form/CustomSelect'

export function getPageNumbers(current: number, total: number): (number | string)[] {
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

export interface BlogTablePaginationProps {
  currentPage: number
  totalPages: number
  pageSize: number
  totalItems: number
  startIndex: number
  endIndex: number
  onPageChange: (page: number) => void
  onPageSizeChange: (size: number) => void
}

export const BlogTablePagination: React.FC<BlogTablePaginationProps> = ({
  currentPage,
  totalPages,
  pageSize,
  totalItems,
  startIndex,
  endIndex,
  onPageChange,
  onPageSizeChange,
}) => {
  if (totalItems === 0) return null

  const safeCurrentPage = Math.min(Math.max(1, currentPage), totalPages)

  return (
    <div className="p-3.5 px-4 bg-slate-50/70 border-t border-[var(--line-2)] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
      {/* Left: Range and Per-Page Selector */}
      <div className="flex items-center gap-3 text-[var(--fg-3)]">
        <span className="font-mono text-2xs text-[var(--fg-2)]">
          Showing{' '}
          <strong className="text-[var(--ink)] font-semibold">{startIndex + 1}</strong>
          –
          <strong className="text-[var(--ink)] font-semibold">{endIndex}</strong> of{' '}
          <strong className="text-[var(--ink)] font-semibold">{totalItems}</strong> articles
        </span>

        <div className="flex items-center gap-1.5 pl-2 border-l border-[var(--line-2)]">
          <span className="text-2xs font-mono text-[var(--dim)]">Per page:</span>
          <div className="w-28 relative z-20">
            <CustomSelect
              options={[
                { label: '10 / page', value: 10 },
                { label: '20 / page', value: 20 },
                { label: '50 / page', value: 50 },
                { label: 'All', value: 9999 },
              ]}
              value={pageSize}
              onChange={(val) => {
                onPageSizeChange(Number(val))
              }}
              sizeVariant="sm"
              dropdownPosition="top"
            />
          </div>
        </div>
      </div>

      {/* Right: Page Navigation Buttons */}
      {totalPages > 1 && (
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onPageChange(Math.max(1, safeCurrentPage - 1))}
            disabled={safeCurrentPage === 1}
            className="p-1 px-2.5 rounded-lg border border-[var(--line-2)] bg-white text-[var(--ink)] hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed font-medium text-xs transition-colors cursor-pointer flex items-center gap-1 shadow-2xs"
            title="Previous page"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Prev</span>
          </button>

          {getPageNumbers(safeCurrentPage, totalPages).map((pageNum, idx) => {
            if (pageNum === '...') {
              return (
                <span
                  key={`dots-${idx}`}
                  className="px-1.5 py-1 text-2xs text-[var(--dim)] select-none font-mono"
                >
                  ...
                </span>
              )
            }
            const isCurrent = pageNum === safeCurrentPage
            return (
              <button
                key={pageNum}
                type="button"
                onClick={() => onPageChange(Number(pageNum))}
                className={`min-w-7 h-7 sm:min-w-8 sm:h-8 rounded-lg text-xs font-mono font-medium transition-all cursor-pointer ${
                  isCurrent
                    ? 'bg-slate-900 text-white shadow-2xs font-bold'
                    : 'bg-white border border-[var(--line-2)] text-[var(--ink)] hover:bg-slate-100'
                }`}
              >
                {pageNum}
              </button>
            )
          })}

          <button
            type="button"
            onClick={() => onPageChange(Math.min(totalPages, safeCurrentPage + 1))}
            disabled={safeCurrentPage === totalPages}
            className="p-1 px-2.5 rounded-lg border border-[var(--line-2)] bg-white text-[var(--ink)] hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed font-medium text-xs transition-colors cursor-pointer flex items-center gap-1 shadow-2xs"
            title="Next page"
          >
            <span className="hidden sm:inline">Next</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  )
}
