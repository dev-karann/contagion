'use client'

import React from 'react'
import { BLOG_CATEGORIES, BlogCategoryType } from './blogData'

export interface BlogCategoryFilterProps {
  categories?: readonly string[] | string[]
  selectedCategory: string | null
  onSelectCategory: (category: string | null) => void
}

export const BlogCategoryFilter: React.FC<BlogCategoryFilterProps> = ({
  categories = BLOG_CATEGORIES,
  selectedCategory,
  onSelectCategory,
}) => {
  if (!categories || categories.length === 0) return null

  return (
    <nav aria-label="Topics" className="mt-10 flex flex-wrap gap-2">
      {categories.map((cat) => {
        const isSelected = selectedCategory === cat
        return (
          <button
            key={cat}
            type="button"
            onClick={() => onSelectCategory(isSelected ? null : cat)}
            className={`chip transition-all duration-150 cursor-pointer ${
              isSelected
                ? 'yellow !bg-[var(--yellow)] !border-[var(--yellow)] !text-ink font-medium shadow-sm'
                : 'hover:border-ink/40 hover:bg-white/80'
            }`}
          >
            <span className="chip-text">{cat}</span>
          </button>
        )
      })}
    </nav>
  )
}

export default BlogCategoryFilter
