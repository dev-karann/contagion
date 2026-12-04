import { db } from '@/db'
import { blogCategories, blogPosts, type BlogCategory } from '@/db/schema'
import { eq, sql } from 'drizzle-orm'
import { formatAiSuccess, formatAiError } from '../responseFormatter'
import type { CreateCategoryAiInput, AiResponse } from '../types'

export async function listCategoriesForAi(): Promise<AiResponse> {
  try {
    const categories = await db
      .select()
      .from(blogCategories)
      .orderBy(blogCategories.displayOrder)

    // Compute post counts
    const enriched = await Promise.all(
      categories.map(async (cat) => {
        const [countRow] = await db
          .select({ count: sql<number>`count(*)::int` })
          .from(blogPosts)
          .where(eq(blogPosts.categorySlug, cat.slug))

        return {
          id: cat.id,
          slug: cat.slug,
          name: cat.name,
          description: cat.description,
          parentId: cat.parentId,
          displayOrder: cat.displayOrder,
          articleCount: countRow?.count || 0,
        }
      })
    )

    return formatAiSuccess('CATEGORIES_LISTED', `Retrieved ${categories.length} categories.`, {
      categories: enriched,
      count: categories.length,
    })
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err)
    return formatAiError({
      code: 'DB_QUERY_FAILED',
      issue: `Failed to list categories: ${msg}`,
      resolution: 'Check database connectivity.',
    })
  }
}

export async function createCategoryForAi(input: CreateCategoryAiInput): Promise<AiResponse> {
  try {
    if (!input.name || !input.name.trim()) {
      return formatAiError({
        code: 'VALIDATION_FAILED',
        issue: 'Category name is required.',
        resolution: 'Provide a name (e.g. "Agent Workflows").',
      })
    }

    const cleanSlug = (input.slug || input.name)
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '')

    const [existing] = await db
      .select({ id: blogCategories.id })
      .from(blogCategories)
      .where(eq(blogCategories.slug, cleanSlug))
      .limit(1)

    if (existing) {
      return formatAiError({
        code: 'SLUG_EXISTS',
        issue: `Category with slug '${cleanSlug}' already exists.`,
        resolution: `Use the existing category '${cleanSlug}' or choose a different name.`,
      })
    }

    const [inserted] = await db
      .insert(blogCategories)
      .values({
        name: input.name.trim(),
        slug: cleanSlug,
        description: input.description?.trim() || null,
        parentId: input.parentId || null,
        displayOrder: input.displayOrder || 10,
      })
      .returning()

    return formatAiSuccess('CATEGORY_CREATED', `Category '${inserted.name}' created with slug '${inserted.slug}'.`, inserted)
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err)
    return formatAiError({
      code: 'CREATE_CATEGORY_FAILED',
      issue: `Failed to create category: ${msg}`,
      resolution: 'Check payload values.',
    })
  }
}

export async function updateCategoryForAi(
  slug: string,
  input: Partial<CreateCategoryAiInput>
): Promise<AiResponse> {
  try {
    const [existing] = await db
      .select()
      .from(blogCategories)
      .where(eq(blogCategories.slug, slug.trim()))
      .limit(1)

    if (!existing) {
      return formatAiError({
        code: 'CATEGORY_NOT_FOUND',
        issue: `Category '${slug}' was not found.`,
        resolution: 'Call list_categories() to inspect active categories.',
      })
    }

    const updates: Partial<typeof blogCategories.$inferInsert> = {
      updatedAt: new Date(),
    }

    if (input.name) updates.name = input.name.trim()
    if (input.description !== undefined) updates.description = input.description?.trim() || null
    if (input.parentId !== undefined) updates.parentId = input.parentId
    if (input.displayOrder !== undefined) updates.displayOrder = input.displayOrder

    const [updated] = await db
      .update(blogCategories)
      .set(updates)
      .where(eq(blogCategories.id, existing.id))
      .returning()

    return formatAiSuccess('CATEGORY_UPDATED', `Category '${updated.name}' updated successfully.`, updated)
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err)
    return formatAiError({
      code: 'UPDATE_CATEGORY_FAILED',
      issue: `Failed to update category: ${msg}`,
      resolution: 'Check database connectivity.',
    })
  }
}

export async function deleteCategoryForAi(slug: string): Promise<AiResponse> {
  try {
    const [existing] = await db
      .select()
      .from(blogCategories)
      .where(eq(blogCategories.slug, slug.trim()))
      .limit(1)

    if (!existing) {
      return formatAiError({
        code: 'CATEGORY_NOT_FOUND',
        issue: `Category '${slug}' was not found.`,
        resolution: 'Call list_categories() to inspect active categories.',
      })
    }

    // Check if any articles use this category
    const [countRow] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(blogPosts)
      .where(eq(blogPosts.categorySlug, existing.slug))

    if (countRow?.count && countRow.count > 0) {
      return formatAiError({
        code: 'CATEGORY_IN_USE',
        issue: `Cannot delete category '${existing.name}' because it contains ${countRow.count} article(s).`,
        resolution: `Reassign or delete the articles in '${existing.slug}' before deleting this category.`,
      })
    }

    await db.delete(blogCategories).where(eq(blogCategories.id, existing.id))

    return formatAiSuccess('CATEGORY_DELETED', `Category '${existing.name}' (${existing.slug}) was deleted successfully.`, {
      slug: existing.slug,
      name: existing.name,
    })
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err)
    return formatAiError({
      code: 'DELETE_CATEGORY_FAILED',
      issue: `Failed to delete category: ${msg}`,
      resolution: 'Check database connectivity.',
    })
  }
}

export async function listTagsForAi(): Promise<AiResponse> {
  try {
    const posts = await db.select({ tags: blogPosts.tags }).from(blogPosts)
    const tagCounts: Record<string, number> = {}

    for (const post of posts) {
      if (Array.isArray(post.tags)) {
        for (const tag of post.tags) {
          if (typeof tag === 'string' && tag.trim()) {
            const clean = tag.trim()
            tagCounts[clean] = (tagCounts[clean] || 0) + 1
          }
        }
      }
    }

    const sortedTags = Object.entries(tagCounts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)

    return formatAiSuccess('TAGS_LISTED', `Retrieved ${sortedTags.length} distinct tags.`, {
      tags: sortedTags,
      totalDistinctTags: sortedTags.length,
    })
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err)
    return formatAiError({
      code: 'DB_QUERY_FAILED',
      issue: `Failed to aggregate tags: ${msg}`,
      resolution: 'Check database connectivity.',
    })
  }
}
