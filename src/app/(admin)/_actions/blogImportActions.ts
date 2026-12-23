'use server'

import { and, eq, ne } from 'drizzle-orm'
import { db } from '@/db'
import { adminUsers, blogCategories, blogPosts } from '@/db/schema'
import { ensureDatabaseSchema } from '@/db/autoMigrate'
import { getAdminSession } from '@/lib/adminAuth'
import { resolveImportedBlogForEditor, type ImportedBlogPostData } from '@/lib/blog/importParser'
import { validateEmbeddedShortcodes } from '@/lib/ai-gateway/services/blogService'
import { saveBlogPostAction } from './blogActions'

export interface SlugAvailabilityResult {
  success: boolean
  available: boolean
  normalizedSlug: string
  suggestedSlug?: string
  conflictPost?: {
    id: number
    uuid: string | null
    title: string
    status: string
  }
  error?: string
}

function normalizeBlogSlug(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/^\/+|\/+$/g, '')
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
}

async function findAvailableSlugSuggestion(baseSlug: string, excludePostId?: number): Promise<string> {
  for (let i = 2; i <= 10; i++) {
    const candidate = `${baseSlug}-${i}`
    const [hit] = await db
      .select({ id: blogPosts.id })
      .from(blogPosts)
      .where(
        excludePostId
          ? and(eq(blogPosts.slug, candidate), ne(blogPosts.id, excludePostId))
          : eq(blogPosts.slug, candidate)
      )
      .limit(1)
    if (!hit) return candidate
  }
  return `${baseSlug}-${Date.now().toString(36).slice(-4)}`
}

/**
 * Checks whether a normalized blog slug is available across all articles (active and trashed).
 */
export async function checkBlogSlugAvailabilityAction(
  rawSlug: string,
  excludePostId?: number
): Promise<SlugAvailabilityResult> {
  try {
    const session = await getAdminSession()
    if (!session) {
      return {
        success: false,
        available: false,
        normalizedSlug: normalizeBlogSlug(rawSlug),
        error: 'Unauthorized',
      }
    }

    await ensureDatabaseSchema()
    const normalizedSlug = normalizeBlogSlug(rawSlug)
    if (!normalizedSlug) {
      return {
        success: true,
        available: false,
        normalizedSlug: '',
        error: 'Slug cannot be empty.',
      }
    }

    const [conflict] = await db
      .select({
        id: blogPosts.id,
        uuid: blogPosts.uuid,
        title: blogPosts.title,
        status: blogPosts.status,
      })
      .from(blogPosts)
      .where(
        excludePostId
          ? and(eq(blogPosts.slug, normalizedSlug), ne(blogPosts.id, excludePostId))
          : eq(blogPosts.slug, normalizedSlug)
      )
      .limit(1)

    if (!conflict) {
      return {
        success: true,
        available: true,
        normalizedSlug,
      }
    }

    const suggestedSlug = await findAvailableSlugSuggestion(normalizedSlug, excludePostId)
    return {
      success: true,
      available: false,
      normalizedSlug,
      suggestedSlug,
      conflictPost: conflict,
    }
  } catch (error: any) {
    console.error('Slug availability check failed:', error)
    return {
      success: false,
      available: false,
      normalizedSlug: normalizeBlogSlug(rawSlug),
      error: error?.message || 'Failed to check slug availability.',
    }
  }
}

export interface ImportDraftOptions {
  slugOverride?: string
  parseWarnings?: string[]
}

/**
 * Resolves and persists an imported AI blog payload straight into PostgreSQL as a draft,
 * returning the persisted post with UUID and exact non-blocking warnings so the editor
 * always opens and notifies the user of any resolved issues.
 */
export async function createBlogDraftFromImportAction(
  imported: ImportedBlogPostData,
  options?: ImportDraftOptions
) {
  try {
    const session = await getAdminSession()
    if (!session) {
      return { success: false, error: 'Unauthorized: Admin authentication required.', warnings: [] as string[] }
    }

    await ensureDatabaseSchema()

    const [categories, users] = await Promise.all([
      db.select().from(blogCategories),
      db
        .select({
          id: adminUsers.id,
          name: adminUsers.name,
          jobTitle: adminUsers.jobTitle,
          bio: adminUsers.bio,
          avatar: adminUsers.avatar,
        })
        .from(adminUsers),
    ])

    const warnings = new Set<string>(options?.parseWarnings || [])
    const resolved = resolveImportedBlogForEditor(imported, categories, users)

    // 1. Check category match accuracy
    const rawCat = (imported.categorySlug || imported.category || '').trim()
    if (rawCat) {
      const catMatched = categories.some(
        (c) =>
          c.slug.toLowerCase() === rawCat.toLowerCase() ||
          c.name.toLowerCase() === rawCat.toLowerCase()
      )
      if (!catMatched) {
        warnings.add(
          `Category "${rawCat}" did not match any existing topic category; defaulted to "${resolved.categorySlug}".`
        )
      }
    } else if (resolved.categorySlug) {
      warnings.add(`No category provided; defaulted to "${resolved.categorySlug}".`)
    }

    // 2. Check author profile match
    const requestedAuthor = (imported.authorName || '').trim()
    if (requestedAuthor && !resolved.authorUserId) {
      warnings.add(
        `Author "${requestedAuthor}" did not match an admin staff profile; imported with custom display name "${resolved.authorName}".`
      )
    }

    // 3. Check shortcode references cleanly without blocking import
    const shortcodeCheck = await validateEmbeddedShortcodes(resolved.contentMarkdown || '')
    if (!shortcodeCheck.valid && shortcodeCheck.invalidSlugs?.length) {
      const blockList = shortcodeCheck.invalidSlugs.map((s) => `[[block:${s}]]`).join(', ')
      warnings.add(
        `Unrecognized block shortcode(s): ${blockList}. Review the body or register those blocks in Reusable Components.`
      )
    }

    // 4. Check In-Short summary presence
    if (!resolved.inShortText || resolved.inShortText.trim().length < 10) {
      warnings.add('In-Short callout summary is empty or very short — recommended before publishing.')
    }

    // 5. Note if requested status differed from Draft
    if (imported.status && imported.status !== 'draft') {
      warnings.add(
        `Saved as Draft for safety instead of immediately setting status to "${imported.status}".`
      )
    }

    // 6. Validate publishedAt
    let finalPublishedAt = resolved.publishedAt ? new Date(resolved.publishedAt) : new Date()
    if (Number.isNaN(finalPublishedAt.getTime())) {
      warnings.add(
        `Invalid publishedAt timestamp "${resolved.publishedAt}"; defaulted to current date and time.`
      )
      finalPublishedAt = new Date()
    }

    // 7. Resolve slug collision safely (respecting active + trashed posts)
    const rawSlugInput = options?.slugOverride?.trim() || resolved.slug
    const baseSlug =
      normalizeBlogSlug(rawSlugInput) || `imported-article-${Date.now().toString(36)}`

    const [existingSlug] = await db
      .select({
        id: blogPosts.id,
        title: blogPosts.title,
        status: blogPosts.status,
      })
      .from(blogPosts)
      .where(eq(blogPosts.slug, baseSlug))
      .limit(1)

    let finalSlug = baseSlug
    if (existingSlug) {
      finalSlug = await findAvailableSlugSuggestion(baseSlug)
      const statusNote = existingSlug.status === 'trash' ? 'in Trash' : existingSlug.status
      warnings.add(
        `Slug "/blog/${baseSlug}" already exists on "${existingSlug.title}" (${statusNote}). Imported as "/blog/${finalSlug}" — you can change it below in Meta & URL.`
      )
    }

    const saveRes = await saveBlogPostAction({
      uuid: crypto.randomUUID(),
      title: resolved.title,
      slug: finalSlug,
      categorySlug: resolved.categorySlug,
      tags: resolved.tags,
      status: 'draft',
      readingTime: resolved.readingTime,
      updatedDateText: resolved.updatedDateText,
      publishedAt: finalPublishedAt,
      authorUserId: resolved.authorUserId,
      authorName: resolved.authorName,
      authorRole: resolved.authorRole,
      authorBio: resolved.authorBio || null,
      authorAvatarText: resolved.authorAvatarText,
      authorAvatarImage: resolved.authorAvatarImage || null,
      featuredImage: resolved.featuredImage,
      featuredImageAlt: resolved.featuredImageAlt,
      showFeaturedImageOnPage: resolved.showFeaturedImageOnPage,
      preText: resolved.preText,
      showPreTextOnPage: resolved.showPreTextOnPage,
      inShortLabel: resolved.inShortLabel,
      inShortText: resolved.inShortText,
      showInShortOnPage: resolved.showInShortOnPage,
      contentMarkdown: resolved.contentMarkdown,
      faqTitle: resolved.faqTitle,
      faqs: resolved.faqs,
      metaTitle: resolved.metaTitle,
      metaDescription: resolved.metaDescription,
      keywords: resolved.keywords,
      canonicalUrl: resolved.canonicalUrl || null,
      sidebarCohortOverride: resolved.sidebarCohortOverride,
    } as any)

    return {
      ...saveRes,
      warnings: Array.from(warnings),
    }
  } catch (error: any) {
    console.error('Failed to import blog post:', error)
    return {
      success: false,
      error: error?.message || 'Failed to import article.',
      warnings: options?.parseWarnings || [],
    }
  }
}
