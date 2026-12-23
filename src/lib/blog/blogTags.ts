import { asc, eq, ne } from 'drizzle-orm'
import { db } from '@/db'
import { blogPosts, blogTags, type BlogTag } from '@/db/schema'

export interface BlogTagWithCount extends BlogTag {
  postCount: number
}

export function normalizeTagSlug(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
}

/**
 * Ensures any tag labels used on posts or imports exist inside custom_blog_tags.
 */
export async function syncBlogTagsToRegistry(tagNames: string[]): Promise<void> {
  const uniqueNames = Array.from(
    new Set(tagNames.map((t) => t.trim()).filter(Boolean))
  )
  if (uniqueNames.length === 0) return

  const existing = await db.select({ name: blogTags.name, slug: blogTags.slug }).from(blogTags)
  const existingNamesLower = new Set(existing.map((e) => e.name.toLowerCase()))
  const existingSlugsLower = new Set(existing.map((e) => e.slug.toLowerCase()))

  let orderOffset = existing.length + 1
  for (const name of uniqueNames) {
    if (existingNamesLower.has(name.toLowerCase())) continue
    const baseSlug = normalizeTagSlug(name) || `tag-${Date.now().toString(36)}`
    let candidateSlug = baseSlug
    let suffix = 2
    while (existingSlugsLower.has(candidateSlug.toLowerCase())) {
      candidateSlug = `${baseSlug}-${suffix++}`
    }

    existingNamesLower.add(name.toLowerCase())
    existingSlugsLower.add(candidateSlug.toLowerCase())

    await db
      .insert(blogTags)
      .values({
        name,
        slug: candidateSlug,
        displayOrder: orderOffset++,
      })
      .onConflictDoNothing()
  }
}

/**
 * Lists all managed tags with article usage counts across active (non-trashed) posts.
 */
export async function listTagsWithCounts(): Promise<BlogTagWithCount[]> {
  const posts = await db
    .select({ id: blogPosts.id, tags: blogPosts.tags })
    .from(blogPosts)
    .where(ne(blogPosts.status, 'trash'))

  const countByNameLower = new Map<string, number>()
  const allPostTagNames: string[] = []

  for (const post of posts) {
    if (!Array.isArray(post.tags)) continue
    const seenOnPost = new Set<string>()
    for (const raw of post.tags) {
      if (typeof raw !== 'string') continue
      const clean = raw.trim()
      if (!clean) continue
      const lower = clean.toLowerCase()
      if (seenOnPost.has(lower)) continue
      seenOnPost.add(lower)
      allPostTagNames.push(clean)
      countByNameLower.set(lower, (countByNameLower.get(lower) || 0) + 1)
    }
  }

  // Auto-register any tags present on articles so Tags directory never drifts out of sync
  if (allPostTagNames.length > 0) {
    await syncBlogTagsToRegistry(allPostTagNames).catch(() => null)
  }

  const rows = await db
    .select()
    .from(blogTags)
    .orderBy(asc(blogTags.displayOrder), asc(blogTags.name))

  return rows.map((row) => ({
    ...row,
    postCount: countByNameLower.get(row.name.toLowerCase()) || 0,
  }))
}

async function replaceTagNameAcrossPosts(oldName: string, nextName: string | null): Promise<void> {
  const posts = await db
    .select({ id: blogPosts.id, tags: blogPosts.tags })
    .from(blogPosts)

  const oldLower = oldName.trim().toLowerCase()
  for (const post of posts) {
    if (!Array.isArray(post.tags)) continue
    let changed = false
    const nextTags: string[] = []
    const seen = new Set<string>()

    for (const raw of post.tags) {
      if (typeof raw !== 'string') continue
      const clean = raw.trim()
      if (!clean) continue

      const mapped = clean.toLowerCase() === oldLower ? nextName : clean
      if (clean.toLowerCase() === oldLower) {
        changed = true
      }
      if (!mapped) continue
      const lowerMapped = mapped.toLowerCase()
      if (!seen.has(lowerMapped)) {
        seen.add(lowerMapped)
        nextTags.push(mapped)
      }
    }

    if (changed) {
      await db
        .update(blogPosts)
        .set({ tags: nextTags, updatedAt: new Date() })
        .where(eq(blogPosts.id, post.id))
    }
  }
}

export async function upsertBlogTag(data: {
  id?: number
  name: string
  slug?: string
  description?: string | null
  displayOrder?: number
}): Promise<{ saved: BlogTag; previousName?: string }> {
  const cleanName = data.name.trim()
  const cleanSlug = normalizeTagSlug(data.slug?.trim() || cleanName)

  if (!cleanName) {
    throw new Error('Tag name is required.')
  }
  if (!cleanSlug) {
    throw new Error('Valid tag slug is required.')
  }

  if (data.id) {
    const [existing] = await db
      .select()
      .from(blogTags)
      .where(eq(blogTags.id, data.id))
      .limit(1)

    if (!existing) {
      throw new Error('Tag not found.')
    }

    const [updated] = await db
      .update(blogTags)
      .set({
        name: cleanName,
        slug: cleanSlug,
        description: data.description?.trim() || null,
        displayOrder: data.displayOrder ?? existing.displayOrder,
        updatedAt: new Date(),
      })
      .where(eq(blogTags.id, data.id))
      .returning()

    if (existing.name !== cleanName) {
      await replaceTagNameAcrossPosts(existing.name, cleanName)
    }

    return { saved: updated, previousName: existing.name }
  }

  const [created] = await db
    .insert(blogTags)
    .values({
      name: cleanName,
      slug: cleanSlug,
      description: data.description?.trim() || null,
      displayOrder: data.displayOrder ?? 0,
    })
    .returning()

  return { saved: created }
}

export async function deleteManagedBlogTag(
  id: number,
  reassignToSlug?: string
): Promise<{ deleted: BlogTag; reassignedToName: string | null }> {
  const [tag] = await db
    .select()
    .from(blogTags)
    .where(eq(blogTags.id, id))
    .limit(1)

  if (!tag) {
    throw new Error('Tag not found.')
  }

  let reassignedToName: string | null = null
  if (reassignToSlug && reassignToSlug.trim() && reassignToSlug.trim() !== tag.slug) {
    const [target] = await db
      .select()
      .from(blogTags)
      .where(eq(blogTags.slug, reassignToSlug.trim()))
      .limit(1)
    if (target) {
      reassignedToName = target.name
    }
  }

  await replaceTagNameAcrossPosts(tag.name, reassignedToName)

  const [deleted] = await db
    .delete(blogTags)
    .where(eq(blogTags.id, id))
    .returning()

  return { deleted, reassignedToName }
}
