import { and, eq, inArray, isNotNull, isNull, lte, or } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { db } from '@/db'
import { ensureDatabaseSchema } from '@/db/autoMigrate'
import { blogPosts, pageMetadata, type BlogPost } from '@/db/schema'
import { resolveBlogDescription } from '@/lib/blog/blogExcerpt'

const globalForBlogSchedule = globalThis as unknown as {
  __studioBlogScheduleLastCheckMs?: number
  __studioBlogScheduleInflight?: Promise<void> | null
}

/**
 * Drizzle filter matching blog posts that are live to public visitors right now.
 * Excludes scheduled posts and any post whose publishedAt timestamp is in the future.
 */
export function isLivePublishedBlogCondition(now = new Date()) {
  return and(
    eq(blogPosts.status, 'published'),
    or(isNull(blogPosts.publishedAt), lte(blogPosts.publishedAt, now))
  )
}

/**
 * Synchronizes a blog post's SEO & indexing settings with the page_metadata table.
 */
export async function syncBlogPageMetadata(
  savedPost: BlogPost,
  previousSlug?: string
): Promise<void> {
  const blogRoute = `/post/${savedPost.slug}`
  const isPublished =
    savedPost.status === 'published' &&
    (!savedPost.publishedAt || new Date(savedPost.publishedAt).getTime() <= Date.now())

  const existingMeta = await db
    .select({ id: pageMetadata.id })
    .from(pageMetadata)
    .where(
      or(
        eq(pageMetadata.routePath, blogRoute),
        eq(pageMetadata.routePath, `/blog/${savedPost.slug}`)
      )
    )
    .limit(1)

  const pageMetaPayload = {
    routePath: blogRoute,
    pageName: savedPost.title,
    category: 'blog',
    metaTitle: savedPost.metaTitle || `${savedPost.title} | Studio Incubator Pune`,
    metaDescription: savedPost.metaDescription || resolveBlogDescription(savedPost),
    keywords:
      savedPost.keywords || (Array.isArray(savedPost.tags) ? savedPost.tags.join(', ') : undefined),
    ogTitle: savedPost.metaTitle || savedPost.title,
    ogDescription: savedPost.metaDescription || resolveBlogDescription(savedPost),
    ogImage: savedPost.ogImage || savedPost.featuredImage || '/studio-incubator-og.png',
    canonicalUrl: savedPost.canonicalUrl || `https://www.studioincubator.com${blogRoute}`,
    robotsIndex: isPublished,
    robotsFollow: isPublished,
    sitemapIncluded: isPublished,
    htmlSitemapIncluded: isPublished,
    sitemapCategory: 'Editorial & Blog',
    sitemapChangefreq: 'monthly',
    sitemapPriority: '0.8',
    updatedAt: new Date(),
  }

  if (existingMeta && existingMeta.length > 0) {
    await db
      .update(pageMetadata)
      .set(pageMetaPayload)
      .where(eq(pageMetadata.id, existingMeta[0].id))
  } else {
    await db.insert(pageMetadata).values(pageMetaPayload)
  }

  if (previousSlug && previousSlug !== savedPost.slug) {
    await db
      .delete(pageMetadata)
      .where(
        or(
          eq(pageMetadata.routePath, `/post/${previousSlug}`),
          eq(pageMetadata.routePath, `/blog/${previousSlug}`)
        )
      )
      .catch(() => {})
  }
}

/**
 * Safely revalidates public blog, sitemap, and admin listing paths outside of RSC render.
 */
export function revalidateBlogPublicPaths(slugs: string[] = []): void {
  try {
    revalidatePath('/blog')
    revalidatePath('/sitemap.xml')
    revalidatePath('/post-sitemap.xml')
    revalidatePath('/sitemap')
    revalidatePath('/admin/blogs')
    revalidatePath('/admin/seo/pages')
    for (const slug of slugs) {
      if (!slug) continue
      revalidatePath(`/post/${slug}`)
      revalidatePath(`/blog/${slug}`)
    }
  } catch {
    // Ignore when called outside Next.js request/action context (e.g., background cron)
  }
}

/**
 * Promotes all due scheduled blog posts (status = 'scheduled' and publishedAt <= now) to 'published',
 * syncs their pageMetadata indexing flags, and revalidates public routes.
 */
export async function processDueScheduledBlogPosts(options?: {
  skipRevalidate?: boolean
}): Promise<{ publishedCount: number; publishedSlugs: string[] }> {
  try {
    await ensureDatabaseSchema()
    const now = new Date()

    const duePosts = await db
      .select({ id: blogPosts.id })
      .from(blogPosts)
      .where(
        and(
          eq(blogPosts.status, 'scheduled'),
          isNotNull(blogPosts.publishedAt),
          lte(blogPosts.publishedAt, now)
        )
      )

    if (duePosts.length === 0) {
      return { publishedCount: 0, publishedSlugs: [] }
    }

    const ids = duePosts.map((p) => p.id)
    const updatedPosts = await db
      .update(blogPosts)
      .set({
        status: 'published',
        updatedAt: now,
      })
      .where(and(inArray(blogPosts.id, ids), eq(blogPosts.status, 'scheduled')))
      .returning()

    if (updatedPosts.length === 0) {
      return { publishedCount: 0, publishedSlugs: [] }
    }

    for (const post of updatedPosts) {
      await syncBlogPageMetadata(post).catch((err) =>
        console.warn('[ScheduledBlogPublisher] Metadata sync failed:', err)
      )
    }

    const publishedSlugs = updatedPosts.map((p) => p.slug)
    if (!options?.skipRevalidate) {
      revalidateBlogPublicPaths(publishedSlugs)
    }

    return { publishedCount: updatedPosts.length, publishedSlugs }
  } catch (err) {
    console.error('[processDueScheduledBlogPosts] Error:', err)
    return { publishedCount: 0, publishedSlugs: [] }
  }
}

/**
 * Throttled opportunistic check for read paths so scheduled posts still go live promptly
 * even if internal cron is disabled or external cron hasn't ticked yet.
 */
export async function publishDueScheduledBlogPostsIfNeeded(options?: {
  skipRevalidate?: boolean
  minIntervalMs?: number
}): Promise<void> {
  const minIntervalMs = options?.minIntervalMs ?? 30_000
  const nowMs = Date.now()
  const lastCheckMs = globalForBlogSchedule.__studioBlogScheduleLastCheckMs ?? 0

  if (globalForBlogSchedule.__studioBlogScheduleInflight) {
    return globalForBlogSchedule.__studioBlogScheduleInflight
  }

  if (nowMs - lastCheckMs < minIntervalMs) {
    return
  }

  globalForBlogSchedule.__studioBlogScheduleLastCheckMs = nowMs
  const task = processDueScheduledBlogPosts({
    skipRevalidate: options?.skipRevalidate ?? true,
  })
    .then(() => undefined)
    .catch((err) => {
      console.warn('[publishDueScheduledBlogPostsIfNeeded] Check failed:', err)
    })
    .finally(() => {
      globalForBlogSchedule.__studioBlogScheduleInflight = null
    })

  globalForBlogSchedule.__studioBlogScheduleInflight = task
  return task
}
