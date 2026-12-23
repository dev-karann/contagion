import React from 'react'
import Link from 'next/link'
import { BlogArticle } from './blogData'

export interface BlogGridProps {
  articles: BlogArticle[]
  searchQuery?: string
  selectedCategory?: string | null
  onResetFilters?: () => void
}

export const BlogGrid: React.FC<BlogGridProps> = ({
  articles,
  searchQuery = '',
  selectedCategory = null,
  onResetFilters,
}) => {
  if (articles.length === 0) {
    const trimmedQuery = searchQuery.trim()
    return (
      <div className="mt-12 rounded-[24px] border border-dashed border-[var(--line-2)] p-12 text-center">
        <p className="text-fg-2">
          {trimmedQuery
            ? selectedCategory
              ? `No articles matching "${trimmedQuery}" in ${selectedCategory}.`
              : `No articles matching "${trimmedQuery}".`
            : 'No articles found in this category yet. Check back soon!'}
        </p>
        {(trimmedQuery || selectedCategory) && onResetFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-4 inline-flex items-center rounded-full border border-[var(--line-2)] bg-white px-4 py-1.5 text-xs-plus font-medium text-ink transition-colors hover:border-ink/40 cursor-pointer"
          >
            Clear filters
          </button>
        )}
      </div>
    )
  }

  return (
    <div className="mt-8 grid gap-[18px] sm:grid-cols-2 lg:grid-cols-3">
      {articles.map((article) => {
        if (article.published) {
          return (
            <Link
              key={article.slug}
              href={article.href || `/blog/${article.slug}`}
              className="card flex flex-col gap-3 p-7 hover:!bg-white/80 transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="lbl ink">{article.category}</span>
                <span className="lbl">{article.readTime}</span>
              </div>
              <h2 className="text-[22px] leading-snug tracking-[-0.03em] text-ink line-clamp-2">
                {article.title}
              </h2>
              <p className="text-[14.5px] text-fg-2 line-clamp-3 leading-relaxed">{article.description}</p>
              <span className="mt-auto text-[14px] font-semibold text-ink">
                {article.ctaText || 'Read the guide →'}
              </span>
            </Link>
          )
        }

        return (
          <article
            key={article.slug}
            className="card flex flex-col gap-3 p-7 border-dashed"
          >
            <div className="flex items-center justify-between">
              <span className="lbl ink">{article.category}</span>
              <span className="lbl">{article.readTime}</span>
            </div>
            <h2 className="text-[22px] leading-snug tracking-[-0.03em] text-ink line-clamp-2">
              {article.title}
            </h2>
            <p className="text-[14.5px] text-fg-2 line-clamp-3 leading-relaxed">{article.description}</p>
          </article>
        )
      })}
    </div>
  )
}

export default BlogGrid
