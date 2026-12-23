import React from 'react'
import type { Metadata } from 'next'
import BlogHero from './_components/BlogHero'
import BlogListing from './_components/BlogListing'
import { getBlogPostsAction, getBlogCategoriesAction } from '@/app/(admin)/_actions/blogActions'
import { BLOG_ARTICLES, type BlogArticle } from './_components/blogData'
import { resolveBlogDescription } from '@/lib/blog/blogExcerpt'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Blog | Contagion',
  description:
    'Perspectives, guides, and practical frameworks on brand strategy, digital experiences, packaging, and AI-native creative systems.',
  openGraph: {
    title: 'Blog | Contagion',
    description:
      'Perspectives, guides, and practical frameworks on brand strategy, digital experiences, packaging, and AI-native creative systems.',
    siteName: 'Contagion',
    locale: 'en_IN',
    type: 'website',
  },
}

export default async function BlogPage() {
  const [postsRes, categoriesRes] = await Promise.all([
    getBlogPostsAction({ status: 'published' }),
    getBlogCategoriesAction({ publishedOnly: true }),
  ])
  const dbPosts = postsRes.success && postsRes.data ? postsRes.data : []
  const categories = categoriesRes.success && categoriesRes.data ? categoriesRes.data : []

  // Dynamic category name lookup from DB
  const categoryNameMap = new Map<string, string>()
  categories.forEach((c) => categoryNameMap.set(c.slug, c.name))

  const dynamicArticles: BlogArticle[] = dbPosts.map((post) => ({
    slug: post.slug,
    href: `/post/${post.slug}`,
    category: (categoryNameMap.get(post.categorySlug) || 'Agentic AI') as any,
    readTime: post.readingTime || '4 min read',
    title: post.title,
    description: resolveBlogDescription(post),
    published: true,
    ctaText: 'Read the guide →',
  }))

  const mergedArticles = dynamicArticles

  // Only categories that have at least 1 published blog in PostgreSQL
  const categoriesWithBlogs = categories
    .filter((c) => (c.postCount ?? 0) > 0)
    .map((c) => c.name)

  return (
    <>
      {/* Main Blog Section */}
      <section className="wrap pt-10 pb-[clamp(80px,9vw,120px)]">
        <BlogHero />
        <BlogListing
          initialArticles={mergedArticles}
          categories={categoriesWithBlogs.length > 0 ? categoriesWithBlogs : undefined}
        />
      </section>
    </>
  )
}
