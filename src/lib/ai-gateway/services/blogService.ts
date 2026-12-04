import crypto from 'crypto'
import { db } from '@/db'
import {
  blogPosts,
  blogCategories,
  contentBlocks,
  type BlogPost,
  type BlogPostTocItem,
  type BlogPostFaqItem,
  type AiGatewaySetting,
} from '@/db/schema'
import { eq, or, ilike, desc, sql } from 'drizzle-orm'
import { calculateReadingTime } from '@/app/(admin)/admin/(dashboard)/blogs/_components/types'
import { formatAiSuccess, formatAiError } from '../responseFormatter'
import type { CreateBlogAiInput, UpdateBlogAiInput, AiResponse } from '../types'
import { resolveAuthorCredentials } from './authorResolver'
import { auditBlogPost } from './blogAuditService'

export function extractTocItems(markdown: string): BlogPostTocItem[] {
  const headings: BlogPostTocItem[] = []
  const lines = markdown.split('\n')
  for (const line of lines) {
    const trimmed = line.trim()
    const h2Match = trimmed.match(/^##\s+(.+)$/)
    if (h2Match) {
      const title = h2Match[1].trim()
      const id = title.toLowerCase().replace(/[^a-z0-9_-]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '')
      headings.push({ id, title, level: 2 })
      continue
    }
    const h3Match = trimmed.match(/^###\s+(.+)$/)
    if (h3Match) {
      const title = h3Match[1].trim()
      const id = title.toLowerCase().replace(/[^a-z0-9_-]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '')
      headings.push({ id, title, level: 3 })
    }
  }
  return headings
}

export async function validateEmbeddedShortcodes(
  markdown: string
): Promise<{ valid: boolean; invalidSlugs?: string[]; availableSlugs?: string[] }> {
  // Extract all shortcodes matching [[block:slug ...]]
  const matches = [...markdown.matchAll(/\[\[block:([a-zA-Z0-9_-]+)/g)]
  if (matches.length === 0) {
    return { valid: true }
  }

  const embeddedSlugs = Array.from(new Set(matches.map((m) => m[1])))
  // Native/builtin archetypes that don't need database block records
  const builtins = new Set(['html', 'custom_html', 'callout', 'quote', 'stat', 'metric', 'notice', 'alert', 'takeaways', 'video'])

  const allBlocks = await db.select({ slug: contentBlocks.slug }).from(contentBlocks)
  const dbSlugs = new Set(allBlocks.map((b) => b.slug))

  const invalid = embeddedSlugs.filter((s) => !builtins.has(s) && !dbSlugs.has(s))

  if (invalid.length > 0) {
    return {
      valid: false,
      invalidSlugs: invalid,
      availableSlugs: Array.from(dbSlugs),
    }
  }

  return { valid: true }
}

export function sanitizeMediaUrl(url?: string | null): string {
  if (!url) return '/images/ux-ui-designer-ai-product-design-course-pune.jpg'
  // Remove any localhost origins to prevent next/image unconfigured host errors
  return url.replace(/^https?:\/\/localhost(:\d+)?/i, '')
}

export async function listBlogsForAi(params: {
  search?: string
  categorySlug?: string
  status?: string
  limit?: number
  offset?: number
}): Promise<AiResponse> {
  try {
    const limit = Math.min(params.limit || 20, 50)
    const offset = params.offset || 0

    const conditions = []
    if (params.categorySlug && params.categorySlug !== 'all') {
      conditions.push(eq(blogPosts.categorySlug, params.categorySlug))
    }
    if (params.status && params.status !== 'all') {
      conditions.push(eq(blogPosts.status, params.status))
    }
    if (params.search && params.search.trim()) {
      const q = `%${params.search.trim()}%`
      conditions.push(or(ilike(blogPosts.title, q), ilike(blogPosts.inShortText, q)))
    }

    let query = db
      .select({
        id: blogPosts.id,
        uuid: blogPosts.uuid,
        slug: blogPosts.slug,
        title: blogPosts.title,
        categorySlug: blogPosts.categorySlug,
        status: blogPosts.status,
        readingTime: blogPosts.readingTime,
        publishedAt: blogPosts.publishedAt,
        authorName: blogPosts.authorName,
        featuredImage: blogPosts.featuredImage,
        showFeaturedImageOnPage: blogPosts.showFeaturedImageOnPage,
        showPreTextOnPage: blogPosts.showPreTextOnPage,
        showInShortOnPage: blogPosts.showInShortOnPage,
        generatedByAi: blogPosts.generatedByAi,
        tags: blogPosts.tags,
        createdAt: blogPosts.createdAt,
      })
      .from(blogPosts)

    const posts = conditions.length > 0
      ? await query.where(conditions.length === 1 ? conditions[0] : sql`${conditions[0]} AND ${conditions[1]}`).orderBy(desc(blogPosts.createdAt)).limit(limit).offset(offset)
      : await query.orderBy(desc(blogPosts.createdAt)).limit(limit).offset(offset)

    return formatAiSuccess('BLOGS_LISTED', `Retrieved ${posts.length} articles.`, {
      articles: posts,
      count: posts.length,
      limit,
      offset,
    })
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err)
    return formatAiError({
      code: 'DB_QUERY_FAILED',
      issue: `Failed to retrieve blog list: ${msg}`,
      resolution: 'Verify database connectivity and check request parameters.',
    })
  }
}

export type BlogIdentifier =
  | { id?: number; uuid?: string; slug?: string; identifier?: string | number }
  | string
  | number

export function resolveBlogCondition(identifier: BlogIdentifier) {
  if (typeof identifier === 'number') {
    return eq(blogPosts.id, identifier)
  }
  if (typeof identifier === 'string') {
    const trimmed = identifier.trim()
    if (/^\d+$/.test(trimmed)) {
      return eq(blogPosts.id, parseInt(trimmed, 10))
    }
    if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(trimmed)) {
      return eq(blogPosts.uuid, trimmed)
    }
    return eq(blogPosts.slug, trimmed)
  }
  if (identifier && typeof identifier === 'object') {
    if (identifier.uuid) return eq(blogPosts.uuid, identifier.uuid)
    if (identifier.id) return eq(blogPosts.id, identifier.id)
    if (identifier.slug) return eq(blogPosts.slug, identifier.slug)
    if (identifier.identifier) {
      return resolveBlogCondition(identifier.identifier)
    }
  }
  return null
}

export async function getBlogForAi(identifier: BlogIdentifier): Promise<AiResponse> {
  try {
    const condition = resolveBlogCondition(identifier)
    if (!condition) {
      return formatAiError({
        code: 'MISSING_IDENTIFIER',
        issue: 'Provide an id, uuid, or slug to inspect an article.',
        resolution: 'Pass identifier like { slug: "what-is-agentic-ai" } or "what-is-agentic-ai".',
      })
    }

    const [post] = await db.select().from(blogPosts).where(condition).limit(1)
    if (!post) {
      return formatAiError({
        code: 'BLOG_NOT_FOUND',
        issue: `No article found matching the specified identifier.`,
        resolution: 'Call list_blogs() to verify existing article slugs and IDs.',
      })
    }

    return formatAiSuccess('BLOG_FOUND', `Found article '${post.title}'`, post)
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err)
    return formatAiError({
      code: 'DB_QUERY_FAILED',
      issue: `Error retrieving article: ${msg}`,
      resolution: 'Check database connectivity.',
    })
  }
}

export async function createBlogForAi(
  input: CreateBlogAiInput,
  apiKeyId?: number | null,
  settings?: AiGatewaySetting
): Promise<AiResponse> {
  try {
    if (!input.title || !input.title.trim()) {
      return formatAiError({
        code: 'VALIDATION_FAILED',
        issue: 'Article title is required.',
        resolution: 'Provide a descriptive title (e.g. "Designing Autonomous AI Agents").',
      })
    }

    if (!input.contentMarkdown || !input.contentMarkdown.trim()) {
      return formatAiError({
        code: 'VALIDATION_FAILED',
        issue: 'Article contentMarkdown body is required.',
        resolution: 'Provide Markdown body prose with ## headings and paragraphs.',
      })
    }

    // Category validation & allowed categories whitelist check
    const categorySlug = input.categorySlug?.trim() || 'agentic-ai'
    if (settings?.allowedCategorySlugs && settings.allowedCategorySlugs.length > 0) {
      if (!settings.allowedCategorySlugs.includes(categorySlug)) {
        return formatAiError({
          code: 'CATEGORY_NOT_ALLOWED',
          issue: `Category '${categorySlug}' is not in the allowed AI categories whitelist.`,
          resolution: `Choose one of the allowed categories: [${settings.allowedCategorySlugs.join(', ')}] or ask an admin to update settings in /admin/ai/blog-engine.`,
          details: { allowedCategories: settings.allowedCategorySlugs },
        })
      }
    }

    // Clean and normalize markdown: remove stray <p> / </p> / < p > tags
    const cleanedMarkdown = input.contentMarkdown
      .replace(/<\s*\/?\s*p\b[^>]*>/gi, '')
      .replace(/\n{3,}/g, '\n\n')
      .trim()

    // Verify shortcodes
    const shortcodeCheck = await validateEmbeddedShortcodes(cleanedMarkdown)
    if (!shortcodeCheck.valid) {
      return formatAiError({
        code: 'INVALID_SHORTCODE',
        issue: `Unknown shortcodes detected: ${shortcodeCheck.invalidSlugs?.map((s) => `[[block:${s}]]`).join(', ')}.`,
        resolution: `Use an existing registered component or call create_component() first.`,
        details: {
          invalidSlugs: shortcodeCheck.invalidSlugs,
          validAvailableSlugs: shortcodeCheck.availableSlugs,
        },
      })
    }

    // Generate unique slug
    let baseSlug = input.slug
      ? input.slug.toLowerCase().replace(/[^a-z0-9_-]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '')
      : input.title.toLowerCase().replace(/[^a-z0-9_-]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '')

    if (!baseSlug) baseSlug = `article-${Date.now()}`

    // Check slug collision
    const [existingWithSlug] = await db.select({ id: blogPosts.id }).from(blogPosts).where(eq(blogPosts.slug, baseSlug)).limit(1)
    const finalSlug = existingWithSlug ? `${baseSlug}-${Math.floor(1000 + Math.random() * 9000)}` : baseSlug

    const uuid = crypto.randomUUID()
    const readingTime = calculateReadingTime(cleanedMarkdown)
    const tocItems = extractTocItems(cleanedMarkdown)

    // Formatted FAQs
    const faqs: BlogPostFaqItem[] = (input.faqs || []).map((f, i) => ({
      id: `faq-${Date.now()}-${i}`,
      question: f.question.trim(),
      answer: f.answer.trim(),
    }))

    // Intelligent Author Credentials Resolution
    const resolvedAuthor = await resolveAuthorCredentials({
      userId: input.authorUserId,
      name: input.authorName || settings?.defaultAuthorName,
    })
    const authorUserId = resolvedAuthor.authorUserId
    const authorName = input.authorName?.trim() || resolvedAuthor.authorName
    const authorRole = input.authorRole?.trim() || resolvedAuthor.authorRole
    const authorAvatarText = resolvedAuthor.authorAvatarText
    const authorAvatarImage = input.authorAvatarImage?.trim() || resolvedAuthor.authorAvatarImage
    const authorBio = input.authorBio?.trim() || resolvedAuthor.authorBio

    const status = input.status || 'draft'
    let publishedAt: Date = new Date()
    if (status === 'scheduled' && input.scheduledAt) {
      const scheduledDate = new Date(input.scheduledAt)
      if (!isNaN(scheduledDate.getTime())) {
        publishedAt = scheduledDate
      }
    }

    const featuredImage = sanitizeMediaUrl(input.featuredImage)

    const [inserted] = await db
      .insert(blogPosts)
      .values({
        uuid,
        slug: finalSlug,
        title: input.title.trim(),
        categorySlug,
        status,
        publishedAt,
        readingTime,
        authorUserId,
        authorName,
        authorRole,
        authorAvatarText,
        authorAvatarImage,
        authorBio,
        featuredImage,
        featuredImageAlt: input.featuredImageAlt?.trim() || input.title.trim(),
        showFeaturedImageOnPage: input.showFeaturedImageOnPage !== undefined ? Boolean(input.showFeaturedImageOnPage) : true,
        showPreTextOnPage: input.showPreTextOnPage !== undefined ? Boolean(input.showPreTextOnPage) : true,
        showInShortOnPage: input.showInShortOnPage !== undefined ? Boolean(input.showInShortOnPage) : true,
        inShortLabel: `In short · ${input.title.trim()}`,
        inShortText: input.inShortText?.trim() || input.title.trim(),
        contentMarkdown: cleanedMarkdown,
        tocItems,
        faqs,
        tags: input.tags && input.tags.length > 0 ? input.tags : ['AI agents', 'AI product design'],
        metaTitle: input.metaTitle?.trim() || input.title.trim(),
        metaDescription: input.metaDescription?.trim() || input.inShortText?.trim() || input.title.trim(),
        generatedByAi: true,
        aiApiKeyId: apiKeyId || null,
      })
      .returning()

    const audit = auditBlogPost(inserted)

    return formatAiSuccess('BLOG_CREATED', `Article '${inserted.title}' successfully created as ${inserted.status}.`, {
      id: inserted.id,
      uuid: inserted.uuid,
      slug: inserted.slug,
      status: inserted.status,
      readingTime: inserted.readingTime,
      previewUrl: `/blog/preview/${inserted.uuid}`,
      editorUrl: `/admin/blogs/${inserted.uuid}`,
      audit: {
        score: audit.score,
        grade: audit.grade,
        passedChecks: audit.passedCount,
        totalChecks: audit.totalChecks,
        criticalIssues: audit.criticalIssues,
        recommendedImprovements: audit.recommendedImprovements,
      },
    })
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err)
    return formatAiError({
      code: 'CREATE_FAILED',
      issue: `Failed to create article: ${msg}`,
      resolution: 'Inspect payload fields and ensure valid types.',
    })
  }
}

export async function updateBlogForAi(
  identifier: { id?: number; uuid?: string; slug?: string },
  input: UpdateBlogAiInput,
  settings?: AiGatewaySetting
): Promise<AiResponse> {
  try {
    let condition
    if (identifier.uuid) condition = eq(blogPosts.uuid, identifier.uuid)
    else if (identifier.id) condition = eq(blogPosts.id, identifier.id)
    else if (identifier.slug) condition = eq(blogPosts.slug, identifier.slug)
    else {
      return formatAiError({
        code: 'MISSING_IDENTIFIER',
        issue: 'Provide an id, uuid, or slug to update an article.',
        resolution: 'Pass identifier like { uuid: "..." } or { id: 1 }.',
      })
    }

    const [existing] = await db.select().from(blogPosts).where(condition).limit(1)
    if (!existing) {
      return formatAiError({
        code: 'BLOG_NOT_FOUND',
        issue: 'Article to update was not found.',
        resolution: 'Call list_blogs() to verify existing articles.',
      })
    }

    const updates: Partial<typeof blogPosts.$inferInsert> = {
      updatedAt: new Date(),
    }

    if (input.title) updates.title = input.title.trim()
    if (input.inShortText) updates.inShortText = input.inShortText.trim()
    if (input.featuredImage !== undefined) updates.featuredImage = sanitizeMediaUrl(input.featuredImage)
    if (input.featuredImageAlt !== undefined) updates.featuredImageAlt = input.featuredImageAlt
    if (input.showFeaturedImageOnPage !== undefined) updates.showFeaturedImageOnPage = Boolean(input.showFeaturedImageOnPage)
    if (input.showPreTextOnPage !== undefined) updates.showPreTextOnPage = Boolean(input.showPreTextOnPage)
    if (input.showInShortOnPage !== undefined) updates.showInShortOnPage = Boolean(input.showInShortOnPage)
    if (input.metaTitle) updates.metaTitle = input.metaTitle.trim()
    if (input.metaDescription) updates.metaDescription = input.metaDescription.trim()
    if (input.tags) updates.tags = input.tags
    if (input.status) updates.status = input.status
    if (input.authorName !== undefined) updates.authorName = input.authorName.trim()
    if (input.authorRole !== undefined) updates.authorRole = input.authorRole.trim()
    if (input.authorBio !== undefined) updates.authorBio = input.authorBio.trim() || null
    if (input.authorUserId !== undefined) updates.authorUserId = input.authorUserId || null
    if (input.authorAvatarText !== undefined) updates.authorAvatarText = input.authorAvatarText.trim()
    if (input.authorAvatarImage !== undefined) updates.authorAvatarImage = input.authorAvatarImage.trim() || null

    if (input.categorySlug) {
      if (settings?.allowedCategorySlugs && settings.allowedCategorySlugs.length > 0) {
        if (!settings.allowedCategorySlugs.includes(input.categorySlug)) {
          return formatAiError({
            code: 'CATEGORY_NOT_ALLOWED',
            issue: `Category '${input.categorySlug}' is not in allowed categories whitelist.`,
            resolution: `Allowed: [${settings.allowedCategorySlugs.join(', ')}]`,
          })
        }
      }
      updates.categorySlug = input.categorySlug
    }

    if (input.contentMarkdown) {
      const shortcodeCheck = await validateEmbeddedShortcodes(input.contentMarkdown)
      if (!shortcodeCheck.valid) {
        return formatAiError({
          code: 'INVALID_SHORTCODE',
          issue: `Unknown shortcodes: ${shortcodeCheck.invalidSlugs?.join(', ')}`,
          resolution: 'Use an existing component slug.',
          details: { validAvailableSlugs: shortcodeCheck.availableSlugs },
        })
      }
      updates.contentMarkdown = input.contentMarkdown
      updates.readingTime = calculateReadingTime(input.contentMarkdown)
      updates.tocItems = extractTocItems(input.contentMarkdown)
    }

    if (input.faqs) {
      updates.faqs = input.faqs.map((f, i) => ({
        id: `faq-${Date.now()}-${i}`,
        question: f.question.trim(),
        answer: f.answer.trim(),
      }))
    }

    const [updated] = await db
      .update(blogPosts)
      .set(updates)
      .where(eq(blogPosts.id, existing.id))
      .returning()

    return formatAiSuccess('BLOG_UPDATED', `Article '${updated.title}' updated successfully.`, {
      id: updated.id,
      uuid: updated.uuid,
      slug: updated.slug,
      status: updated.status,
      previewUrl: `/blog/preview/${updated.uuid}`,
      editorUrl: `/admin/blogs/${updated.uuid}`,
    })
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err)
    return formatAiError({
      code: 'UPDATE_FAILED',
      issue: `Failed to update article: ${msg}`,
      resolution: 'Check input format.',
    })
  }
}

export async function deleteBlogForAi(identifier: {
  id?: number
  uuid?: string
  slug?: string
}): Promise<AiResponse> {
  try {
    let condition
    if (identifier.uuid) condition = eq(blogPosts.uuid, identifier.uuid)
    else if (identifier.id) condition = eq(blogPosts.id, identifier.id)
    else if (identifier.slug) condition = eq(blogPosts.slug, identifier.slug)
    else {
      return formatAiError({
        code: 'MISSING_IDENTIFIER',
        issue: 'Provide an id, uuid, or slug to delete an article.',
        resolution: 'Specify the article identifier.',
      })
    }

    const [existing] = await db.select().from(blogPosts).where(condition).limit(1)
    if (!existing) {
      return formatAiError({
        code: 'BLOG_NOT_FOUND',
        issue: 'Article to delete was not found.',
        resolution: 'Call list_blogs() to find the article.',
      })
    }

    await db.delete(blogPosts).where(eq(blogPosts.id, existing.id))

    return formatAiSuccess('BLOG_DELETED', `Article '${existing.title}' (${existing.slug}) was deleted successfully.`, {
      id: existing.id,
      slug: existing.slug,
      title: existing.title,
    })
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err)
    return formatAiError({
      code: 'DELETE_FAILED',
      issue: `Failed to delete article: ${msg}`,
      resolution: 'Check permissions or database locks.',
    })
  }
}

/**
 * Evaluates an existing article against the 13-point Studio Incubator design contract.
 */
export async function auditBlogForAi(identifier: BlogIdentifier): Promise<AiResponse> {
  try {
    const condition = resolveBlogCondition(identifier)
    if (!condition) {
      return formatAiError({
        code: 'MISSING_IDENTIFIER',
        issue: 'Provide an id, uuid, or slug to audit an article.',
        resolution: 'Specify an article identifier like { slug: "what-is-agentic-ai" } or "what-is-agentic-ai".',
      })
    }

    const [post] = await db.select().from(blogPosts).where(condition).limit(1)
    if (!post) {
      return formatAiError({
        code: 'BLOG_NOT_FOUND',
        issue: 'Article to audit was not found.',
        resolution: 'Call list_blogs() to find valid articles.',
      })
    }

    const report = auditBlogPost(post)

    return formatAiSuccess('BLOG_AUDITED', `Audit completed for '${post.title}' (Score: ${report.score}/100, Grade: ${report.grade}).`, {
      articleId: post.id,
      uuid: post.uuid,
      slug: post.slug,
      title: post.title,
      report,
    })
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err)
    return formatAiError({
      code: 'AUDIT_FAILED',
      issue: `Failed to audit article: ${msg}`,
      resolution: 'Check database connectivity.',
    })
  }
}

/**
 * Surgically updates or appends FAQs to an existing article without modifying the prose body.
 */
export async function updateBlogFaqsForAi(
  identifier: BlogIdentifier,
  faqs: Array<{ question: string; answer: string }>,
  mode: 'replace' | 'append' = 'replace'
): Promise<AiResponse> {
  try {
    const condition = resolveBlogCondition(identifier)
    if (!condition) {
      return formatAiError({
        code: 'MISSING_IDENTIFIER',
        issue: 'Provide an id, uuid, or slug to update FAQs.',
        resolution: 'Specify article identifier.',
      })
    }

    if (!Array.isArray(faqs) || faqs.length === 0) {
      return formatAiError({
        code: 'INVALID_FAQS',
        issue: 'Provide an array of at least 1 FAQ item ({ question, answer }).',
        resolution: 'Send { faqs: [{ question: "...", answer: "..." }] }.',
      })
    }

    const [post] = await db.select().from(blogPosts).where(condition).limit(1)
    if (!post) {
      return formatAiError({
        code: 'BLOG_NOT_FOUND',
        issue: 'Article was not found.',
        resolution: 'Verify article slug or ID.',
      })
    }

    const newFaqs: BlogPostFaqItem[] = faqs.map((f, i) => ({
      id: `faq-${Date.now()}-${i}`,
      question: f.question.trim(),
      answer: f.answer.trim(),
    }))

    const finalFaqs = mode === 'append'
      ? [...((post.faqs as BlogPostFaqItem[]) || []), ...newFaqs]
      : newFaqs

    const [updated] = await db
      .update(blogPosts)
      .set({
        faqs: finalFaqs,
        updatedAt: new Date(),
      })
      .where(eq(blogPosts.id, post.id))
      .returning()

    return formatAiSuccess('FAQS_UPDATED', `Updated ${finalFaqs.length} FAQs for '${updated.title}'.`, {
      articleId: updated.id,
      slug: updated.slug,
      faqCount: finalFaqs.length,
      faqs: finalFaqs,
    })
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err)
    return formatAiError({
      code: 'FAQS_UPDATE_FAILED',
      issue: `Failed to update FAQs: ${msg}`,
      resolution: 'Check parameters and format.',
    })
  }
}

/**
 * Surgically replaces or injects a specific section in the article body without rewriting the entire post.
 */
export async function regenerateSectionForAi(
  identifier: BlogIdentifier,
  sectionHeading: string,
  newSectionMarkdown: string
): Promise<AiResponse> {
  try {
    const condition = resolveBlogCondition(identifier)
    if (!condition) {
      return formatAiError({
        code: 'MISSING_IDENTIFIER',
        issue: 'Provide an id, uuid, or slug.',
        resolution: 'Specify article identifier.',
      })
    }

    const [post] = await db.select().from(blogPosts).where(condition).limit(1)
    if (!post) {
      return formatAiError({
        code: 'BLOG_NOT_FOUND',
        issue: 'Article was not found.',
        resolution: 'Verify article slug or ID.',
      })
    }

    const cleanHeading = sectionHeading.replace(/^#+\s*/, '').trim()
    const cleanSectionContent = newSectionMarkdown.replace(/<\s*\/?\s*p\b[^>]*>/gi, '').trim()

    // Validate any embedded shortcodes in the replacement section
    const check = await validateEmbeddedShortcodes(cleanSectionContent)
    if (!check.valid) {
      return formatAiError({
        code: 'INVALID_SHORTCODE',
        issue: `Unknown shortcodes in replacement: ${check.invalidSlugs?.join(', ')}`,
        resolution: 'Use valid component slugs.',
      })
    }

    const existingMarkdown = post.contentMarkdown || ''
    const escapedHeading = cleanHeading.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const sectionRegex = new RegExp(`(##\\s+${escapedHeading}[\\s\\S]*?)(?=\\n##\\s+|$)`, 'i')

    let updatedMarkdown: string
    if (sectionRegex.test(existingMarkdown)) {
      // Replace existing section
      const replacement = `## ${cleanHeading}\n\n${cleanSectionContent}`
      updatedMarkdown = existingMarkdown.replace(sectionRegex, replacement)
    } else {
      // Append as new section
      updatedMarkdown = `${existingMarkdown.trim()}\n\n## ${cleanHeading}\n\n${cleanSectionContent}`
    }

    const readingTime = calculateReadingTime(updatedMarkdown)
    const tocItems = extractTocItems(updatedMarkdown)

    const [updated] = await db
      .update(blogPosts)
      .set({
        contentMarkdown: updatedMarkdown,
        readingTime,
        tocItems,
        updatedAt: new Date(),
      })
      .where(eq(blogPosts.id, post.id))
      .returning()

    return formatAiSuccess('SECTION_UPDATED', `Surgically updated section '## ${cleanHeading}' in '${updated.title}'.`, {
      articleId: updated.id,
      slug: updated.slug,
      readingTime: updated.readingTime,
      previewUrl: `/blog/preview/${updated.uuid}`,
    })
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err)
    return formatAiError({
      code: 'SECTION_UPDATE_FAILED',
      issue: `Failed to update section: ${msg}`,
      resolution: 'Check heading name and content.',
    })
  }
}
