'use client'

import React from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

export interface BlogPaginationProps {
  currentPage: number
  totalPages: number
  totalItems: number
  pageSize: number
  onPageChange: (page: number) => void
}

function getPageNumbers(currentPage: number, totalPages: number): (number | 'ellipsis')[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1)
  }

  const pages: (number | 'ellipsis')[] = [1]

  if (currentPage > 3) {
    pages.push('ellipsis')
  }

  const start = Math.max(2, currentPage - 1)
  const end = Math.min(totalPages - 1, currentPage + 1)

  for (let i = start; i <= end; i++) {
    pages.push(i)
  }

  if (currentPage < totalPages - 2) {
    pages.push('ellipsis')
  }

  pages.push(totalPages)
  return pages
}

export const BlogPagination: React.FC<BlogPaginationProps> = ({
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
}) => {
  if (totalPages <= 1) return null

  const startItem = (currentPage - 1) * pageSize + 1
  const endItem = Math.min(currentPage * pageSize, totalItems)
  const pageNumbers = getPageNumbers(currentPage, totalPages)

  return (
    <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-[var(--line)] pt-6 sm:flex-row">
      <p className="font-mono text-2xs uppercase tracking-wider text-fg-3">
        Showing {startItem}–{endItem} of {totalItems}
      </p>

      <nav aria-label="Blog pagination" className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          aria-label="Previous page"
          className="inline-flex h-8 items-center gap-1 rounded-full border border-[var(--line-2)] bg-white px-3 font-mono text-2xs uppercase tracking-wider text-ink transition-colors hover:border-ink/40 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
        >
          <ChevronLeft aria-hidden="true" className="h-3.5 w-3.5" />
          <span>Prev</span>
        </button>

        {pageNumbers.map((item, idx) =>
          item === 'ellipsis' ? (
            <span
              key={`ellipsis-${idx}`}
              className="px-1.5 font-mono text-xs text-fg-3 select-none"
            >
              …
            </span>
          ) : (
            <button
              key={item}
              type="button"
              onClick={() => onPageChange(item)}
              aria-label={`Page ${item}`}
              aria-current={item === currentPage ? 'page' : undefined}
              className={`grid h-8 min-w-[32px] place-items-center rounded-full border px-2.5 font-mono text-2xs transition-colors cursor-pointer ${
                item === currentPage
                  ? 'border-[var(--yellow)] bg-[var(--yellow)] font-semibold text-ink shadow-sm'
                  : 'border-[var(--line-2)] bg-white text-ink hover:border-ink/40'
              }`}
            >
              {item}
            </button>
          )
        )}

        <button
          type="button"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages}
          aria-label="Next page"
          className="inline-flex h-8 items-center gap-1 rounded-full border border-[var(--line-2)] bg-white px-3 font-mono text-2xs uppercase tracking-wider text-ink transition-colors hover:border-ink/40 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
        >
          <span>Next</span>
          <ChevronRight aria-hidden="true" className="h-3.5 w-3.5" />
        </button>
      </nav>
    </div>
  )
}

export default BlogPagination
