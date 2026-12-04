import { db } from '@/db'
import { contentBlocks, blogPosts, type ContentBlock } from '@/db/schema'
import { eq, ilike, sql, desc } from 'drizzle-orm'
import { getSnippetForBlock } from '@/lib/blog/snippetHelper'
import { formatAiSuccess, formatAiError } from '../responseFormatter'
import type { CreateComponentAiInput, AiResponse } from '../types'

export async function listComponentsForAi(): Promise<AiResponse> {
  try {
    const blocks = await db
      .select()
      .from(contentBlocks)
      .orderBy(contentBlocks.category, contentBlocks.displayOrder)

    // Compute usage for each block across blog posts
    const enriched = await Promise.all(
      blocks.map(async (b) => {
        const pattern = `%[[block:${b.slug}%`
        const [usageCount] = await db
          .select({ count: sql<number>`count(*)::int` })
          .from(blogPosts)
          .where(ilike(blogPosts.contentMarkdown, pattern))

        return {
          id: b.id,
          slug: b.slug,
          name: b.name,
          category: b.category,
          blockMode: b.blockMode,
          componentType: b.componentType,
          description: b.description,
          props: b.props,
          contentBody: b.contentBody,
          snippet: getSnippetForBlock(b),
          usedInArticlesCount: usageCount?.count || 0,
        }
      })
    )

    return formatAiSuccess('COMPONENTS_LISTED', `Retrieved ${blocks.length} reusable components.`, {
      components: enriched,
      count: blocks.length,
    })
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err)
    return formatAiError({
      code: 'DB_QUERY_FAILED',
      issue: `Failed to list components: ${msg}`,
      resolution: 'Check database connectivity.',
    })
  }
}

export async function getComponentForAi(slug: string): Promise<AiResponse> {
  try {
    const [block] = await db
      .select()
      .from(contentBlocks)
      .where(eq(contentBlocks.slug, slug.trim()))
      .limit(1)

    if (!block) {
      return formatAiError({
        code: 'COMPONENT_NOT_FOUND',
        issue: `Component with slug '${slug}' does not exist.`,
        resolution: 'Call list_components() to browse available components.',
      })
    }

    const pattern = `%[[block:${block.slug}%`
    const articles = await db
      .select({ id: blogPosts.id, title: blogPosts.title, slug: blogPosts.slug })
      .from(blogPosts)
      .where(ilike(blogPosts.contentMarkdown, pattern))

    return formatAiSuccess('COMPONENT_FOUND', `Component '${block.name}' (${block.slug})`, {
      ...block,
      snippet: getSnippetForBlock(block),
      activeArticles: articles,
    })
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err)
    return formatAiError({
      code: 'DB_QUERY_FAILED',
      issue: `Failed to inspect component: ${msg}`,
      resolution: 'Check database connectivity.',
    })
  }
}

export async function createComponentForAi(input: CreateComponentAiInput): Promise<AiResponse> {
  try {
    if (!input.name || !input.name.trim()) {
      return formatAiError({
        code: 'VALIDATION_FAILED',
        issue: 'Component name is required.',
        resolution: 'Provide a name (e.g. "Admissions Deadline Banner").',
      })
    }

    const cleanSlug = (input.slug || input.name)
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '')

    const [existing] = await db
      .select({ id: contentBlocks.id })
      .from(contentBlocks)
      .where(eq(contentBlocks.slug, cleanSlug))
      .limit(1)

    if (existing) {
      return formatAiError({
        code: 'SLUG_ALREADY_EXISTS',
        issue: `A component with slug '${cleanSlug}' already exists.`,
        resolution: `Choose a distinct slug or call update_component(slug: '${cleanSlug}', ...) instead.`,
      })
    }

    const [inserted] = await db
      .insert(contentBlocks)
      .values({
        slug: cleanSlug,
        name: input.name.trim(),
        category: input.category || 'CTA',
        blockMode: input.blockMode || 'global_synced',
        componentType: input.componentType || 'callout',
        description: input.description || null,
        props: input.props || {},
        contentBody: input.contentBody || null,
        isSystem: false,
      })
      .returning()

    return formatAiSuccess('COMPONENT_CREATED', `Component '${inserted.name}' created with shortcode [[block:${inserted.slug}]].`, {
      ...inserted,
      snippet: getSnippetForBlock(inserted),
    })
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err)
    return formatAiError({
      code: 'CREATE_COMPONENT_FAILED',
      issue: `Failed to create component: ${msg}`,
      resolution: 'Verify payload properties.',
    })
  }
}

export async function updateComponentForAi(
  slug: string,
  input: Partial<CreateComponentAiInput>
): Promise<AiResponse> {
  try {
    const [existing] = await db
      .select()
      .from(contentBlocks)
      .where(eq(contentBlocks.slug, slug.trim()))
      .limit(1)

    if (!existing) {
      return formatAiError({
        code: 'COMPONENT_NOT_FOUND',
        issue: `Component '${slug}' was not found.`,
        resolution: 'Call list_components() to verify existing component slugs.',
      })
    }

    const updates: Partial<typeof contentBlocks.$inferInsert> = {
      updatedAt: new Date(),
    }

    if (input.name) updates.name = input.name.trim()
    if (input.category) updates.category = input.category
    if (input.blockMode) updates.blockMode = input.blockMode
    if (input.componentType) updates.componentType = input.componentType
    if (input.description !== undefined) updates.description = input.description
    if (input.props) updates.props = input.props
    if (input.contentBody !== undefined) updates.contentBody = input.contentBody

    const [updated] = await db
      .update(contentBlocks)
      .set(updates)
      .where(eq(contentBlocks.id, existing.id))
      .returning()

    return formatAiSuccess('COMPONENT_UPDATED', `Component '${updated.name}' updated successfully.`, {
      ...updated,
      snippet: getSnippetForBlock(updated),
    })
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err)
    return formatAiError({
      code: 'UPDATE_COMPONENT_FAILED',
      issue: `Failed to update component: ${msg}`,
      resolution: 'Check input fields.',
    })
  }
}

export async function deleteComponentForAi(slug: string): Promise<AiResponse> {
  try {
    const [existing] = await db
      .select()
      .from(contentBlocks)
      .where(eq(contentBlocks.slug, slug.trim()))
      .limit(1)

    if (!existing) {
      return formatAiError({
        code: 'COMPONENT_NOT_FOUND',
        issue: `Component '${slug}' was not found.`,
        resolution: 'Call list_components() to verify active components.',
      })
    }

    // Active Article Delete Protection Check!
    const pattern = `%[[block:${existing.slug}%`
    const activeArticles = await db
      .select({ id: blogPosts.id, title: blogPosts.title, slug: blogPosts.slug })
      .from(blogPosts)
      .where(ilike(blogPosts.contentMarkdown, pattern))

    if (activeArticles.length > 0) {
      return formatAiError({
        code: 'DELETE_PROTECTION_BLOCKED',
        issue: `Cannot delete component '${existing.slug}' because it is actively embedded in ${activeArticles.length} article(s).`,
        details: {
          affectedArticles: activeArticles,
          activeCount: activeArticles.length,
        },
        resolution: `You must edit or remove the [[block:${existing.slug}]] shortcode from these articles before this component can be safely deleted.`,
      })
    }

    await db.delete(contentBlocks).where(eq(contentBlocks.id, existing.id))

    return formatAiSuccess('COMPONENT_DELETED', `Component '${existing.name}' (${existing.slug}) deleted successfully.`, {
      slug: existing.slug,
      name: existing.name,
    })
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err)
    return formatAiError({
      code: 'DELETE_COMPONENT_FAILED',
      issue: `Failed to delete component: ${msg}`,
      resolution: 'Check database connectivity.',
    })
  }
}
