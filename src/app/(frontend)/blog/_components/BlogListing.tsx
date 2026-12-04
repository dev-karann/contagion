'use client'

import React, { useState, useMemo } from 'react'
import BlogCategoryFilter from './BlogCategoryFilter'
import BlogGrid from './BlogGrid'
import { BLOG_ARTICLES, type BlogArticle } from './blogData'

interface BlogListingProps {
  initialArticles?: BlogArticle[]
  categories?: string[]
}

export const BlogListing: React.FC<BlogListingProps> = ({
  initialArticles = BLOG_ARTICLES,
  categories,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)

  // Only display categories that have at least 1 blog article associated
  const availableCategories = useMemo(() => {
    const presentCategories = new Set(initialArticles.map((a) => a.category))
    if (categories && categories.length > 0) {
      return categories.filter((c) => presentCategories.has(c as any))
    }
    return Array.from(presentCategories)
  }, [categories, initialArticles])

  const filteredArticles =
    selectedCategory === null
      ? initialArticles
      : initialArticles.filter((article) => article.category === selectedCategory)

  return (
    <>
      <BlogCategoryFilter
        categories={availableCategories}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
      />
      <BlogGrid articles={filteredArticles} />
    </>
  )
}

export default BlogListing
