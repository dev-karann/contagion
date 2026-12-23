'use client'

import React from 'react'
import { Search, X } from 'lucide-react'

export interface BlogSearchInputProps {
  value: string
  onChange: (value: string) => void
}

export const BlogSearchInput: React.FC<BlogSearchInputProps> = ({
  value,
  onChange,
}) => {
  return (
    <div className="relative flex w-full shrink-0 items-center md:w-[260px] lg:w-[290px]">
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute left-3.5 h-3.5 w-3.5 text-[var(--dim)]"
      />
      <input
        id="blog-search-input"
        type="text"
        role="searchbox"
        aria-label="Search blog articles"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search articles..."
        className="h-[36px] w-full rounded-full border border-[var(--line-2)] bg-white pl-9 pr-9 text-sm-minus text-ink transition-colors placeholder:text-[var(--dim)] placeholder:opacity-80 focus:border-[var(--yellow)] focus:outline-none focus:ring-0"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          className="absolute right-2.5 grid h-5 w-5 place-items-center rounded-full text-fg-2 transition-colors hover:text-ink cursor-pointer"
        >
          <X aria-hidden="true" className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  )
}

export default BlogSearchInput
