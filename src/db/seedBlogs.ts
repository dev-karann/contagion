/**
 * DEFAULT BLOG SEED DATA
 * File: src/db/seedBlogs.ts
 *
 * Provides a clean placeholder/dummy article for initial Contagion setups.
 * Content can be edited or deleted anytime from Admin → Blog & Guides.
 */

import { db } from './index'
import { adminUsers, blogPosts, blogCategories } from './schema'
import { eq, sql } from 'drizzle-orm'
import { extractTocFromMarkdown } from '@/lib/blog/tocExtractor'

export interface CanonicalBlogPostSeed {
  slug: string
  title: string
  categorySlug: string
  categoryName: string
  authorEmail: string
  readingTime: string
  updatedDateText: string
  featuredImage: string
  featuredImageAlt: string
  inShortLabel: string
  inShortText: string
  introProse: string
  contentMarkdown: string
  faqs: Array<{ id: string; question: string; answer: string }>
  tags: string[]
}

export const CANONICAL_BLOGS: CanonicalBlogPostSeed[] = [
  {
    title: 'Welcome to Contagion — Insights on Brand, Digital & AI-Native Work',
    slug: 'welcome-to-contagion',
    categorySlug: 'insights',
    categoryName: 'Insights',
    authorEmail: '',
    readingTime: '3 min read',
    updatedDateText: '29 Dec 2026',
    featuredImage: '/images/Home_Banner.webp',
    featuredImageAlt: 'Contagion brand, digital, and AI-native creative work',
    inShortLabel: 'In short',
    inShortText:
      'This is a sample article demonstrating headings, tables, callouts, and FAQs inside the Contagion Blog CMS. Edit or replace it anytime from Admin → Blog & Guides.',
    introProse:
      'Strong brands are built where clear strategy, distinctive craft, and modern AI-native workflows come together. This starter post shows how articles render on your site.',
    contentMarkdown: `Strong brands are built where clear strategy, distinctive craft, and modern AI-native workflows come together. This starter post shows how articles render on your site.

## What this sample post demonstrates

You can author articles in Markdown with full support for headings, lists, comparison tables, reusable blocks, FAQs, and SEO metadata.

| Feature | Supported |
| :--- | :--- |
| **Markdown & Tables** | Yes |
| **Custom HTML / Tailwind** | Compiled on save (zero iframe) |
| **Media Library / R2 CDN** | Automatic URL resolution |
| **SEO & Structured Data** | Synced with SEO Studio |

## Getting started with your first article

Head to **Admin → Blog & Guides** to edit this draft, upload a cover image, adjust SEO metadata, or publish a brand-new story.`,
    faqs: [
      {
        id: 'faq-1',
        question: 'Can I delete or replace this sample article?',
        answer:
          'Yes. You can edit, unpublish, or permanently delete it from Admin → Blog & Guides at any time.',
      },
      {
        id: 'faq-2',
        question: 'Where are article images stored?',
        answer:
          'Images are served via your configured storage driver (local public assets or Cloudflare R2 CDN).',
      },
    ],
    tags: ['brand-strategy', 'ai-native'],
  },
]

export async function ensureExactBlogsSeeded(force: boolean = false): Promise<void> {
  // Only seed on empty blog table unless force=true is explicitly passed
  if (!force) {
    const existingAny = await db
      .select({ id: blogPosts.id })
      .from(blogPosts)
      .limit(1)
    if (existingAny.length > 0) return
  }

  for (const item of CANONICAL_BLOGS) {
    // 1. Ensure category exists
    await db
      .insert(blogCategories)
      .values({
        slug: item.categorySlug,
        name: item.categoryName,
        description: `Articles and perspectives on ${item.categoryName}`,
      })
      .onConflictDoNothing()

    // 2. Resolve author from first active admin user (if any)
    const [author] = await db.select().from(adminUsers).limit(1)

    const authorId = author?.id || null
    const authorName = author?.name || 'Contagion Editorial'
    const authorRole = author?.jobTitle || 'Editorial Team'
    const authorAvatarText = authorName ? authorName[0].toUpperCase() : 'C'
    const authorAvatarImage = author?.avatar || null
    const authorBio = (author?.bio || '').trim()

    const tocItems = extractTocFromMarkdown(item.contentMarkdown)

    // 3. Insert or force-update sample post
    const [existing] = await db
      .select({ id: blogPosts.id })
      .from(blogPosts)
      .where(eq(blogPosts.slug, item.slug))
      .limit(1)

    if (existing) {
      if (force) {
        await db
          .update(blogPosts)
          .set({
            title: item.title,
            categorySlug: item.categorySlug,
            authorUserId: authorId,
            authorName,
            authorRole,
            authorAvatarText,
            authorAvatarImage,
            authorBio,
            readingTime: item.readingTime,
            updatedDateText: item.updatedDateText,
            featuredImage: item.featuredImage,
            featuredImageAlt: item.featuredImageAlt,
            inShortLabel: item.inShortLabel,
            inShortText: item.inShortText,
            contentMarkdown: item.contentMarkdown,
            tocItems,
            faqs: item.faqs,
            tags: item.tags,
            status: 'draft',
            updatedAt: new Date(),
          })
          .where(eq(blogPosts.id, existing.id))
      }
    } else {
      await db.insert(blogPosts).values({
        slug: item.slug,
        title: item.title,
        categorySlug: item.categorySlug,
        authorUserId: authorId,
        authorName,
        authorRole,
        authorAvatarText,
        authorAvatarImage,
        authorBio,
        readingTime: item.readingTime,
        updatedDateText: item.updatedDateText,
        featuredImage: item.featuredImage,
        featuredImageAlt: item.featuredImageAlt,
        inShortLabel: item.inShortLabel,
        inShortText: item.inShortText,
        contentMarkdown: item.contentMarkdown,
        tocItems,
        faqs: item.faqs,
        tags: item.tags,
        status: 'draft',
      })
    }

    if (item.introProse) {
      try {
        await db.execute(
          sql`UPDATE custom_blog_posts SET pre_text = ${item.introProse} WHERE slug = ${item.slug} AND (pre_text IS NULL OR pre_text = '');`
        )
      } catch {
        // ignore if column unavailable
      }
    }
  }
}
