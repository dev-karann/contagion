'use server'

import { db } from '@/db'
import { contentBlocks, blogPosts, type ContentBlock, type NewContentBlock } from '@/db/schema'
import { eq, desc, asc } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { compileTailwindUtilitiesForHtml } from '@/lib/case-studies/compileCustomHtmlCss'
import { sanitizeCustomHtml } from '@/lib/security/sanitizeCustomHtml'
import { ensureDatabaseSchema } from '@/db/autoMigrate'
import { getAdminSession } from '@/lib/adminAuth'

export interface ArticleUsageItem {
  id: number
  title: string
  slug: string
  uuid?: string | null
  status: string
}

export interface ContentBlockWithUsage extends ContentBlock {
  usedCount: number
  usedInArticles: ArticleUsageItem[]
}

/**
 * Get all content blocks (simple list for editor picker)
 */
export async function getContentBlocksAction() {
  try {
    await ensureDatabaseSchema()
    const blocks = await db
      .select()
      .from(contentBlocks)
      .orderBy(asc(contentBlocks.displayOrder), asc(contentBlocks.id))

    return { success: true, data: blocks }
  } catch (error) {
    console.error('Failed to get content blocks:', error)
    return { success: false, data: [] }
  }
}

/**
 * Get all content blocks enriched with real-time usage intelligence and article inspection
 */
export async function getContentBlocksWithUsageAction() {
  try {
    await ensureDatabaseSchema()
    const [blocks, posts] = await Promise.all([
      db
        .select()
        .from(contentBlocks)
        .orderBy(asc(contentBlocks.displayOrder), asc(contentBlocks.id)),
      db
        .select({
          id: blogPosts.id,
          title: blogPosts.title,
          slug: blogPosts.slug,
          uuid: blogPosts.uuid,
          status: blogPosts.status,
          contentMarkdown: blogPosts.contentMarkdown,
        })
        .from(blogPosts),
    ])

    const enriched: ContentBlockWithUsage[] = blocks.map((block) => {
      const slugNeedle = `[[block:${block.slug}`
      const typeNeedle = `[[block:${block.componentType}`
      
      const usedInArticles: ArticleUsageItem[] = []

      for (const post of posts) {
        const md = post.contentMarkdown || ''
        const matchesSlug = md.includes(slugNeedle)
        const matchesType = block.blockMode === 'local_template' && md.includes(typeNeedle)

        if (matchesSlug || matchesType) {
          usedInArticles.push({
            id: post.id,
            title: post.title,
            slug: post.slug,
            uuid: post.uuid,
            status: post.status,
          })
        }
      }

      return {
        ...block,
        usedCount: usedInArticles.length,
        usedInArticles,
      }
    })

    return { success: true, data: enriched }
  } catch (error) {
    console.error('Failed to get content blocks with usage:', error)
    return { success: false, data: [] }
  }
}

/**
 * Get a single block by slug (used by public BlockRenderer on any page)
 */
export async function getContentBlockBySlugAction(slug: string) {
  try {
    await ensureDatabaseSchema()
    const [block] = await db
      .select()
      .from(contentBlocks)
      .where(eq(contentBlocks.slug, slug))
      .limit(1)

    return { success: true, data: block || null }
  } catch (error) {
    console.error(`Failed to get content block by slug (${slug}):`, error)
    return { success: false, data: null }
  }
}

/**
 * Create or update a content block
 */
export async function saveContentBlockAction(data: {
  id?: number
  name: string
  slug: string
  category: string
  blockMode: 'global_synced' | 'local_template'
  componentType: string
  description?: string | null
  props: Record<string, any>
  contentBody?: string | null
  isSystem?: boolean
  displayOrder?: number
}) {
  try {
    const session = await getAdminSession()
    if (!session) {
      return { success: false, error: 'Unauthorized: Admin authentication required.' }
    }

    await ensureDatabaseSchema()

    if (!data.name?.trim()) {
      return { success: false, error: 'Component name is required.' }
    }

    const cleanSlug = (data.slug || data.name)
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-')

    if (!cleanSlug) {
      return { success: false, error: 'Valid shortcode slug is required.' }
    }

    let nextProps = { ...(data.props || {}) }
    let nextContentBody = data.contentBody || null
    if (data.componentType === 'custom_html' || data.componentType === 'html') {
      const rawHtml = data.contentBody || nextProps.html || ''
      const safeHtml = sanitizeCustomHtml(rawHtml)
      if (data.contentBody) {
        nextContentBody = safeHtml
      } else if (nextProps.html) {
        nextProps = { ...nextProps, html: safeHtml }
      }
      if (safeHtml.trim()) {
        const compiled = await compileTailwindUtilitiesForHtml(safeHtml)
        if (compiled) {
          nextProps = { ...nextProps, compiledCss: compiled }
        }
      } else {
        nextProps = { ...nextProps, compiledCss: '' }
      }
    }

    const payload = {
      name: data.name.trim(),
      slug: cleanSlug,
      category: data.category || 'CTA',
      blockMode: data.blockMode || 'global_synced',
      componentType: data.componentType || 'callout',
      description: data.description?.trim() || null,
      props: nextProps,
      contentBody: nextContentBody,
      displayOrder: data.displayOrder ?? 0,
      updatedAt: new Date(),
    }

    let savedBlock: ContentBlock

    if (data.id) {
      // Update
      const [updated] = await db
        .update(contentBlocks)
        .set(payload)
        .where(eq(contentBlocks.id, data.id))
        .returning()
      savedBlock = updated
    } else {
      // Create
      const [created] = await db
        .insert(contentBlocks)
        .values({
          ...payload,
          isSystem: data.isSystem ?? false,
        } as NewContentBlock)
        .returning()
      savedBlock = created
    }

    revalidatePath('/admin/blogs')
    revalidatePath('/admin/blogs/components')
    revalidatePath('/blog')

    return { success: true, data: savedBlock }
  } catch (error: any) {
    console.error('Failed to save content block:', error)
    if (error.code === '23505') {
      return { success: false, error: 'A component with this shortcode slug already exists.' }
    }
    return { success: false, error: error.message || 'Database error' }
  }
}

/**
 * Delete a content block with strict delete protection
 */
export async function deleteContentBlockAction(id: number) {
  try {
    const session = await getAdminSession()
    if (!session) {
      return { success: false, error: 'Unauthorized: Admin authentication required.' }
    }

    await ensureDatabaseSchema()

    const [block] = await db
      .select()
      .from(contentBlocks)
      .where(eq(contentBlocks.id, id))
      .limit(1)

    if (!block) {
      return { success: false, error: 'Component block not found.' }
    }

    if (block.isSystem) {
      return { success: false, error: 'System default components cannot be deleted.' }
    }

    // Verify usage in blog posts before allowing delete
    const slugNeedle = `[[block:${block.slug}`
    const typeNeedle = `[[block:${block.componentType}`

    const posts = await db
      .select({ id: blogPosts.id, title: blogPosts.title, contentMarkdown: blogPosts.contentMarkdown })
      .from(blogPosts)

    const usedIn = posts.filter(
      (p) =>
        (p.contentMarkdown && p.contentMarkdown.includes(slugNeedle)) ||
        (block.blockMode === 'local_template' && p.contentMarkdown?.includes(typeNeedle))
    )

    if (usedIn.length > 0) {
      return {
        success: false,
        error: `Cannot delete "${block.name}": It is actively embedded in ${usedIn.length} article(s). Please remove or replace this block before deleting.`,
        usedInCount: usedIn.length,
      }
    }

    const [deleted] = await db
      .delete(contentBlocks)
      .where(eq(contentBlocks.id, id))
      .returning()

    revalidatePath('/admin/blogs')
    revalidatePath('/admin/blogs/components')
    revalidatePath('/blog')

    return { success: true, data: deleted }
  } catch (error: any) {
    console.error('Failed to delete content block:', error)
    return { success: false, error: error.message || 'Database error' }
  }
}
