import { db } from '@/db'
import { blogCategories, blogPosts, blogTags, type BlogCategory } from '@/db/schema'
import { eq, sql, and, ne } from 'drizzle-orm'
import { formatAiSuccess, formatAiError } from '../responseFormatter'
import type { CreateCategoryAiInput, AiResponse } from '../types'
import {
  deleteManagedBlogTag,
  listTagsWithCounts,
  normalizeTagSlug,
  upsertBlogTag,
} from '@/lib/blog/blogTags'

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
          .where(and(eq(blogPosts.categorySlug, cat.slug), ne(blogPosts.status, 'trash')))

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
      .where(and(eq(blogPosts.categorySlug, existing.slug), ne(blogPosts.status, 'trash')))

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
    const tags = await listTagsWithCounts()
    const sorted = [...tags].sort((a, b) => b.postCount - a.postCount || a.displayOrder - b.displayOrder)

    return formatAiSuccess('TAGS_LISTED', `Retrieved ${sorted.length} managed tags.`, {
      tags: sorted.map((t) => ({
        id: t.id,
        slug: t.slug,
        name: t.name,
        description: t.description,
        displayOrder: t.displayOrder,
        count: t.postCount,
      })),
      totalDistinctTags: sorted.length,
    })
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err)
    return formatAiError({
      code: 'DB_QUERY_FAILED',
      issue: `Failed to retrieve tags: ${msg}`,
      resolution: 'Check database connectivity.',
    })
  }
}

export async function createTagForAi(input: {
  name: string
  slug?: string
  description?: string
  displayOrder?: number
}): Promise<AiResponse> {
  try {
    if (!input.name?.trim()) {
      return formatAiError({
        code: 'VALIDATION_FAILED',
        issue: 'Tag name is required.',
        resolution: 'Provide a name (e.g. "Human-in-the-Loop").',
      })
    }

    const cleanSlug = normalizeTagSlug(input.slug || input.name)
    const [existing] = await db
      .select({ id: blogTags.id, name: blogTags.name, slug: blogTags.slug })
      .from(blogTags)
      .where(eq(blogTags.slug, cleanSlug))
      .limit(1)

    if (existing) {
      return formatAiError({
        code: 'TAG_EXISTS',
        issue: `Tag '${existing.name}' (${existing.slug}) already exists.`,
        resolution: `Use the existing tag '${existing.name}' or choose a different name/slug.`,
      })
    }

    const { saved } = await upsertBlogTag(input)
    return formatAiSuccess('TAG_CREATED', `Tag '${saved.name}' created with slug '${saved.slug}'.`, saved)
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err)
    return formatAiError({
      code: 'CREATE_TAG_FAILED',
      issue: `Failed to create tag: ${msg}`,
      resolution: 'Ensure tag name and slug are unique and valid.',
    })
  }
}

export async function updateTagForAi(
  slug: string,
  input: { name?: string; newSlug?: string; description?: string; displayOrder?: number }
): Promise<AiResponse> {
  try {
    const [existing] = await db
      .select()
      .from(blogTags)
      .where(eq(blogTags.slug, slug.trim()))
      .limit(1)

    if (!existing) {
      return formatAiError({
        code: 'TAG_NOT_FOUND',
        issue: `Tag '${slug}' was not found.`,
        resolution: 'Call list_tags() to inspect available tag slugs.',
      })
    }

    const { saved } = await upsertBlogTag({
      id: existing.id,
      name: input.name || existing.name,
      slug: input.newSlug || existing.slug,
      description: input.description !== undefined ? input.description : existing.description,
      displayOrder: input.displayOrder ?? existing.displayOrder,
    })

    return formatAiSuccess('TAG_UPDATED', `Tag '${saved.name}' updated cleanly across registry and linked articles.`, saved)
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err)
    return formatAiError({
      code: 'UPDATE_TAG_FAILED',
      issue: `Failed to update tag: ${msg}`,
      resolution: 'Check tag slug uniqueness and retry.',
    })
  }
}

export async function deleteTagForAi(slug: string, reassignToSlug?: string): Promise<AiResponse> {
  try {
    const [existing] = await db
      .select()
      .from(blogTags)
      .where(eq(blogTags.slug, slug.trim()))
      .limit(1)

    if (!existing) {
      return formatAiError({
        code: 'TAG_NOT_FOUND',
        issue: `Tag '${slug}' was not found.`,
        resolution: 'Call list_tags() to inspect available tag slugs.',
      })
    }

    const { deleted, reassignedToName } = await deleteManagedBlogTag(existing.id, reassignToSlug)
    return formatAiSuccess(
      'TAG_DELETED',
      reassignedToName
        ? `Tag '${deleted.name}' deleted and articles reassigned to '${reassignedToName}'.`
        : `Tag '${deleted.name}' deleted and removed from linked articles.`,
      { deleted, reassignedToName }
    )
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err)
    return formatAiError({
      code: 'DELETE_TAG_FAILED',
      issue: `Failed to delete tag: ${msg}`,
      resolution: 'Check database connectivity.',
    })
  }
}
