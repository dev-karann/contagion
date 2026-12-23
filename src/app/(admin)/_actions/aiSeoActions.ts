'use server'

import { db } from '@/db'
import { pageMetadata, blogPosts } from '@/db/schema'
import { eq } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { getAdminSession } from '@/lib/adminAuth'
import { computeAiSeoOverview, runBatchSyncBlogSchemas } from '@/lib/ai-gateway/services/seoService'
import type { AiSeoOverviewPayload } from '../admin/(dashboard)/ai/seo/_components/types'

/**
 * Returns comprehensive AI SEO overview covering AEO scores, Schema sync, Internal links, and Meta health.
 */
export async function getAiSeoSuiteOverviewAction(): Promise<{
  success: boolean
  data?: AiSeoOverviewPayload
  error?: string
}> {
  const session = await getAdminSession()
  if (!session) {
    return { success: false, error: 'Unauthorized: Admin login required.' }
  }
  return await computeAiSeoOverview()
}

/**
 * 1-Click Batch Generator: Generates & activates Article + FAQPage schemas for all published blogs.
 */
export async function batchSyncBlogSchemasAction(): Promise<{
  success: boolean
  createdCount: number
  updatedCount: number
  error?: string
}> {
  const session = await getAdminSession()
  if (!session) return { success: false, createdCount: 0, updatedCount: 0, error: 'Unauthorized' }
  return await runBatchSyncBlogSchemas()
}

/**
 * Injects a contextual internal link into a blog post's markdown.
 */
export async function injectInternalLinkAction(input: {
  sourceSlug: string
  anchorText: string
  targetUrl: string
}): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await getAdminSession()
    if (!session) return { success: false, error: 'Unauthorized' }

    const [post] = await db.select().from(blogPosts).where(eq(blogPosts.slug, input.sourceSlug)).limit(1)
    if (!post) return { success: false, error: 'Post not found' }

    let markdown = post.contentMarkdown || ''
    const linkMarkdown = `[${input.anchorText}](${input.targetUrl})`

    // If anchor text appears in raw prose without brackets, replace first occurrence
    const anchorRegex = new RegExp(`\\b${input.anchorText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i')
    if (anchorRegex.test(markdown)) {
      markdown = markdown.replace(anchorRegex, linkMarkdown)
    } else {
      // Append a polite contextual closing sentence before the end
      markdown = `${markdown.trim()}\n\n*Related:* Read more in ${linkMarkdown}.`
    }

    await db
      .update(blogPosts)
      .set({
        contentMarkdown: markdown,
        updatedAt: new Date(),
      })
      .where(eq(blogPosts.id, post.id))

    revalidatePath(`/blog/${post.slug}`)
    revalidatePath('/admin/ai/seo')

    return { success: true }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err)
    return { success: false, error: msg }
  }
}

/**
 * Applies optimized meta title and description to a page or blog.
 */
export async function applyAiMetaAction(input: {
  routePath: string
  metaTitle: string
  metaDescription: string
}): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await getAdminSession()
    if (!session) return { success: false, error: 'Unauthorized' }

    if (input.routePath.startsWith('/blog/')) {
      const slug = input.routePath.replace('/blog/', '')
      await db
        .update(blogPosts)
        .set({
          title: input.metaTitle,
          inShortText: input.metaDescription,
          updatedAt: new Date(),
        })
        .where(eq(blogPosts.slug, slug))
    }

    // Also update pageMetadata table
    const existing = await db
      .select()
      .from(pageMetadata)
      .where(eq(pageMetadata.routePath, input.routePath))
      .limit(1)

    if (existing.length > 0) {
      await db
        .update(pageMetadata)
        .set({
          metaTitle: input.metaTitle,
          metaDescription: input.metaDescription,
          isCustomized: true,
          updatedAt: new Date(),
        })
        .where(eq(pageMetadata.id, existing[0].id))
    } else {
      await db.insert(pageMetadata).values({
        routePath: input.routePath,
        pageName: input.metaTitle,
        metaTitle: input.metaTitle,
        metaDescription: input.metaDescription,
        isCustomized: true,
      })
    }

    revalidatePath(input.routePath)
    revalidatePath('/admin/ai/seo')
    revalidatePath('/admin/seo/pages')

    return { success: true }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err)
    return { success: false, error: msg }
  }
}
