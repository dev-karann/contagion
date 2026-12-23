'use server'

import { db } from '@/db'
import { blogPosts, blogCategories } from '@/db/schema'
import { desc, sql } from 'drizzle-orm'
import { ensureDatabaseSchema } from '@/db/autoMigrate'
import { ensureExactBlogsSeeded } from '@/db/seedBlogs'
import { resolveBlogDescription } from '@/lib/blog/blogExcerpt'
import { getBlogCategoriesAction } from '@/app/(admin)/_actions/blogActions'
import {
  isLivePublishedBlogCondition,
  publishDueScheduledBlogPostsIfNeeded,
} from '@/lib/blog/scheduledPublisher'
import { BLOG_ARTICLES, type BlogArticle } from '../_components/blogData'

type BlogCardRow = {
  slug: string
  categorySlug: string
  readingTime: string | null
  title: string
  inShortText: string | null
  showInShortOnPage: boolean | null
  metaDescription: string | null
  contentMarkdown: string | null
}

function mapDbRowToArticle(
  post: BlogCardRow,
  categoryNameMap: Map<string, string>
): BlogArticle {
  return {
    slug: post.slug,
    href: `/post/${post.slug}`,
    category: (categoryNameMap.get(post.categorySlug) || 'Agentic AI') as BlogArticle['category'],
    readTime: post.readingTime || '4 min read',
    title: post.title,
    description: resolveBlogDescription(post),
    published: true,
    ctaText: 'Read the guide →',
  }
}

async function getCategoryNameMapAndPublishedNames() {
  const categoriesRes = await getBlogCategoriesAction({ publishedOnly: true })
  const categories = categoriesRes.success && categoriesRes.data ? categoriesRes.data : []

  const categoryNameMap = new Map<string, string>()
  categories.forEach((c) => categoryNameMap.set(c.slug, c.name))

  const categoriesWithBlogs = categories
    .filter((c) => (c.postCount ?? 0) > 0)
    .map((c) => c.name)

  return { categoryNameMap, categoriesWithBlogs }
}

export async function getInitialBlogListingAction(limit = 15) {
  await ensureDatabaseSchema()
  await publishDueScheduledBlogPostsIfNeeded({ skipRevalidate: true })

  const [{ categoryNameMap, categoriesWithBlogs }, countResult] = await Promise.all([
    getCategoryNameMapAndPublishedNames(),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(blogPosts)
      .where(isLivePublishedBlogCondition()),
  ])

  let publishedDbCount = countResult[0]?.count ?? 0

  if (publishedDbCount === 0) {
    const [totalRow] = await db.select({ count: sql<number>`count(*)::int` }).from(blogPosts)
    if (!totalRow?.count) {
      await ensureExactBlogsSeeded(true)
      const [recount] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(blogPosts)
        .where(isLivePublishedBlogCondition())
      publishedDbCount = recount?.count ?? 0
    }
  }

  const dbRows = await db
    .select({
      slug: blogPosts.slug,
      categorySlug: blogPosts.categorySlug,
      readingTime: blogPosts.readingTime,
      title: blogPosts.title,
      inShortText: blogPosts.inShortText,
      showInShortOnPage: blogPosts.showInShortOnPage,
      metaDescription: blogPosts.metaDescription,
      contentMarkdown: blogPosts.contentMarkdown,
    })
    .from(blogPosts)
    .where(isLivePublishedBlogCondition())
    .orderBy(desc(blogPosts.publishedAt), desc(blogPosts.id))
    .limit(limit)

  const dynamicArticles = dbRows.map((row) => mapDbRowToArticle(row, categoryNameMap))

  let initialArticles = dynamicArticles
  let hasMore = publishedDbCount > limit

  // If fewer than `limit` published DB posts exist, fill from static coming-soon items
  if (dynamicArticles.length < limit) {
    const dbSlugRows = await db
      .select({ slug: blogPosts.slug })
      .from(blogPosts)
      .where(isLivePublishedBlogCondition())
    const dbSlugs = new Set(dbSlugRows.map((r) => r.slug))
    const remainingStatic = BLOG_ARTICLES.filter((a) => !dbSlugs.has(a.slug))
    const combined = [...dynamicArticles, ...remainingStatic]
    initialArticles = combined.slice(0, limit)
    hasMore = combined.length > limit
  }

  return {
    initialArticles,
    categories: categoriesWithBlogs,
    hasMore,
  }
}

export async function getRemainingBlogArticlesAction(offset = 15): Promise<BlogArticle[]> {
  await ensureDatabaseSchema()
  await publishDueScheduledBlogPostsIfNeeded({ skipRevalidate: true })

  const [categories, dbRows, allDbSlugs] = await Promise.all([
    db
      .select({ slug: blogCategories.slug, name: blogCategories.name })
      .from(blogCategories),
    db
      .select({
        slug: blogPosts.slug,
        categorySlug: blogPosts.categorySlug,
        readingTime: blogPosts.readingTime,
        title: blogPosts.title,
        inShortText: blogPosts.inShortText,
        showInShortOnPage: blogPosts.showInShortOnPage,
        metaDescription: blogPosts.metaDescription,
        contentMarkdown: blogPosts.contentMarkdown,
      })
      .from(blogPosts)
      .where(isLivePublishedBlogCondition())
      .orderBy(desc(blogPosts.publishedAt), desc(blogPosts.id))
      .offset(offset),
    db
      .select({ slug: blogPosts.slug })
      .from(blogPosts)
      .where(isLivePublishedBlogCondition()),
  ])

  const categoryNameMap = new Map<string, string>()
  categories.forEach((c) => categoryNameMap.set(c.slug, c.name))

  const dynamicArticles = dbRows.map((row) => mapDbRowToArticle(row, categoryNameMap))
  const dbSlugs = new Set(allDbSlugs.map((r) => r.slug))
  const remainingStatic = BLOG_ARTICLES.filter((a) => !dbSlugs.has(a.slug))
  const staticAlreadyIncluded = Math.max(0, offset - dbSlugs.size)

  return [...dynamicArticles, ...remainingStatic.slice(staticAlreadyIncluded)]
}
