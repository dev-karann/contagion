'use client'

import React, { useState, useMemo, useEffect, useRef } from 'react'
import BlogCategoryFilter from './BlogCategoryFilter'
import BlogSearchInput from './BlogSearchInput'
import BlogGrid from './BlogGrid'
import BlogPagination from './BlogPagination'
import { BLOG_ARTICLES, type BlogArticle } from './blogData'
import { getRemainingBlogArticlesAction } from '../_actions/blogListingActions'

const BLOG_PAGE_SIZE = 15

interface BlogListingProps {
  initialArticles?: BlogArticle[]
  categories?: string[]
  hasMoreInitial?: boolean
}

export const BlogListing: React.FC<BlogListingProps> = ({
  initialArticles = BLOG_ARTICLES,
  categories,
  hasMoreInitial = false,
}) => {
  const [articles, setArticles] = useState<BlogArticle[]>(initialArticles)
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const listingTopRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setArticles(initialArticles)
  }, [initialArticles])

  // Silently load remaining articles in the background so search and pagination cover all blogs
  useEffect(() => {
    if (!hasMoreInitial) return

    let cancelled = false
    getRemainingBlogArticlesAction(initialArticles.length)
      .then((moreArticles) => {
        if (cancelled || !moreArticles || moreArticles.length === 0) return
        setArticles((prev) => {
          const seen = new Set(prev.map((a) => a.slug))
          const uniqueMore = moreArticles.filter((a) => !seen.has(a.slug))
          return uniqueMore.length > 0 ? [...prev, ...uniqueMore] : prev
        })
      })
      .catch(() => {})

    return () => {
      cancelled = true
    }
  }, [hasMoreInitial, initialArticles.length])

  const availableCategories = useMemo(() => {
    if (categories && categories.length > 0) {
      return categories
    }
    return Array.from(new Set(articles.map((a) => a.category)))
  }, [categories, articles])

  const filteredArticles = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase()

    return articles.filter((article) => {
      if (selectedCategory !== null && article.category !== selectedCategory) {
        return false
      }
      if (!normalizedQuery) {
        return true
      }
      return (
        article.title.toLowerCase().includes(normalizedQuery) ||
        article.description.toLowerCase().includes(normalizedQuery) ||
        article.category.toLowerCase().includes(normalizedQuery)
      )
    })
  }, [articles, selectedCategory, searchQuery])

  const totalPages = Math.max(1, Math.ceil(filteredArticles.length / BLOG_PAGE_SIZE))
  const safePage = Math.min(currentPage, totalPages)

  const paginatedArticles = useMemo(() => {
    const start = (safePage - 1) * BLOG_PAGE_SIZE
    return filteredArticles.slice(start, start + BLOG_PAGE_SIZE)
  }, [filteredArticles, safePage])

  const handleSelectCategory = (category: string | null) => {
    setSelectedCategory(category)
    setCurrentPage(1)
  }

  const handleSearchChange = (value: string) => {
    setSearchQuery(value)
    setCurrentPage(1)
  }

  const handleResetFilters = () => {
    setSelectedCategory(null)
    setSearchQuery('')
    setCurrentPage(1)
  }

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
    listingTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div ref={listingTopRef} className="scroll-mt-24">
      <div className="mt-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <BlogCategoryFilter
          categories={availableCategories}
          selectedCategory={selectedCategory}
          onSelectCategory={handleSelectCategory}
        />
        <BlogSearchInput value={searchQuery} onChange={handleSearchChange} />
      </div>
      <BlogGrid
        articles={paginatedArticles}
        searchQuery={searchQuery}
        selectedCategory={selectedCategory}
        onResetFilters={handleResetFilters}
      />
      <BlogPagination
        currentPage={safePage}
        totalPages={totalPages}
        totalItems={filteredArticles.length}
        pageSize={BLOG_PAGE_SIZE}
        onPageChange={handlePageChange}
      />
    </div>
  )
}

export default BlogListing
