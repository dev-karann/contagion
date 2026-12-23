import { eq, inArray, or, sql } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { db } from '@/db'
import { blogPosts, pageMetadata, pageSchemas, seoRedirects } from '@/db/schema'

function revalidateBlogRoutes(slugs: string[]) {
  try {
    revalidatePath('/blog')
    revalidatePath('/admin/blogs')
    revalidatePath('/admin/seo')
    revalidatePath('/admin/seo/pages')
    revalidatePath('/admin/seo/redirects')
    revalidatePath('/sitemap.xml')
    revalidatePath('/sitemap')
    for (const s of slugs) {
      if (s) {
        revalidatePath(`/post/${s}`)
        revalidatePath(`/blog/${s}`)
      }
    }
  } catch {}
}

/**
 * Soft-deletes blog posts into Trash (`status = 'trash'`, `deletedAt = now`),
 * removing them from public views & SEO indexing while allowing restoration.
 */
export async function softDeleteBlogPostsByIds(ids: number[]) {
  if (!ids || ids.length === 0) return []

  const existing = await db
    .select({ id: blogPosts.id, slug: blogPosts.slug })
    .from(blogPosts)
    .where(inArray(blogPosts.id, ids))

  if (existing.length === 0) return []

  const now = new Date()
  const updated = await db
    .update(blogPosts)
    .set({
      status: 'trash',
      deletedAt: now,
      updatedAt: now,
    })
    .where(inArray(blogPosts.id, ids))
    .returning()

  const slugs = existing.map((p) => p.slug).filter(Boolean)
  if (slugs.length > 0) {
    const routes = slugs.flatMap((s) => [`/post/${s}`, `/blog/${s}`])
    await db
      .update(pageMetadata)
      .set({
        robotsIndex: false,
        robotsFollow: false,
        sitemapIncluded: false,
        htmlSitemapIncluded: false,
        updatedAt: now,
      })
      .where(inArray(pageMetadata.routePath, routes))
      .catch(() => {})
  }

  revalidateBlogRoutes(slugs)
  return updated
}

/**
 * Restores trashed blog posts back to 'draft' status and clears `deletedAt`.
 */
export async function restoreBlogPostsByIds(ids: number[]) {
  if (!ids || ids.length === 0) return []

  const restored = await db
    .update(blogPosts)
    .set({
      status: 'draft',
      deletedAt: null,
      updatedAt: new Date(),
    })
    .where(inArray(blogPosts.id, ids))
    .returning()

  revalidateBlogRoutes(restored.map((p) => p.slug))
  return restored
}

/**
 * Permanently deletes blog posts AND cleans up every related record:
 * - custom_blog_revisions
 * - custom_page_metadata
 * - custom_page_schemas
 * - custom_seo_redirects
 * - custom_blog_posts
 */
export async function permanentlyPurgeBlogPostsByIds(ids: number[]) {
  if (!ids || ids.length === 0) return []

  const targets = await db
    .select({ id: blogPosts.id, slug: blogPosts.slug, title: blogPosts.title })
    .from(blogPosts)
    .where(inArray(blogPosts.id, ids))

  if (targets.length === 0) return []

  const targetIds = targets.map((t) => t.id)
  const slugs = targets.map((t) => t.slug).filter(Boolean)
  const routes = slugs.flatMap((s) => [`/post/${s}`, `/blog/${s}`])

  // 1. Purge article revision history (ignore if revisions table hasn't been initialized yet)
  await db
    .execute(sql`DELETE FROM custom_blog_revisions WHERE post_id = ANY(${targetIds}::int[])`)
    .catch(async () => {
      for (const pid of targetIds) {
        await db.execute(sql`DELETE FROM custom_blog_revisions WHERE post_id = ${pid}`).catch(() => {})
      }
    })

  // 2. Purge SEO metadata, JSON-LD schemas, and redirects pointing to or from this article
  if (routes.length > 0) {
    await db.delete(pageMetadata).where(inArray(pageMetadata.routePath, routes)).catch(() => {})
    await db.delete(pageSchemas).where(inArray(pageSchemas.routePath, routes)).catch(() => {})
    await db
      .delete(seoRedirects)
      .where(or(inArray(seoRedirects.sourceUrl, routes), inArray(seoRedirects.destinationUrl, routes)))
      .catch(() => {})
  }

  // 3. Delete the primary article rows
  const deleted = await db
    .delete(blogPosts)
    .where(inArray(blogPosts.id, targetIds))
    .returning()

  revalidateBlogRoutes(slugs)
  return deleted
}
