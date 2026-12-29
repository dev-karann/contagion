'use server'

import crypto from 'node:crypto'
import { revalidatePath } from 'next/cache'
import { and, asc, desc, eq, inArray, isNull, ne, or } from 'drizzle-orm'
import { db } from '@/db'
import {
  caseStudies,
  caseStudyCategories,
  caseStudyCategoryMap,
  caseStudyRevisions,
  pageMetadata,
  type CaseStudyRevision,
  type CaseStudySectionInstance,
} from '@/db/schema'
import { ensureDatabaseSchema } from '@/db/autoMigrate'
import { getAdminSession } from '@/lib/adminAuth'
import { instantiatePresetSections } from '@/components/case-study/sections/presets'
import { compileCustomHtmlSections } from '@/lib/case-studies/compileCustomHtmlCss'
import {
  attachCategoriesToCaseStudies,
  formatTitleFromSlug,
  getCaseStudyCategoriesWithCounts,
  slugifyCaseStudyToken,
  type CaseStudyCategorySummary,
  type CaseStudyWithCategories,
} from '@/lib/case-studies/queries'
import { scanFilesystemRoutes } from '@/lib/seo/routeScanner'

const VALID_STATUSES = ['draft', 'published', 'archived'] as const
const VALID_WORK_TYPES = ['commissioned', 'concept'] as const

type CaseStudyStatus = (typeof VALID_STATUSES)[number]
type CaseStudyWorkType = (typeof VALID_WORK_TYPES)[number]

function revalidateCaseStudyPaths(slug?: string) {
  revalidatePath('/admin/case-studies')
  revalidatePath('/admin/seo/pages')
  revalidatePath('/case-study')
  revalidatePath('/case-study-sitemap.xml')
  revalidatePath('/sitemap.xml')
  revalidatePath('/sitemap')
  if (slug) {
    revalidatePath(`/case-study/${slug}`)
  }
}

export interface SyncCaseStudiesResult {
  success: boolean
  added: number
  missing: number
  totalScanned: number
  error?: string
}

/**
 * Syncs hardcoded routes discovered under src/app/(frontend)/case-study/<slug>/page.tsx
 * into custom_case_studies without overwriting any admin-edited metadata.
 */
export async function syncCaseStudyRoutesAction(options?: {
  requireSession?: boolean
}): Promise<SyncCaseStudiesResult> {
  try {
    if (options?.requireSession !== false) {
      const session = await getAdminSession()
      if (!session) {
        return {
          success: false,
          added: 0,
          missing: 0,
          totalScanned: 0,
          error: 'Unauthorized: Admin authentication required.',
        }
      }
    }

    await ensureDatabaseSchema()

    const discovered = scanFilesystemRoutes().filter((r) => r.category === 'case_study')
    const now = new Date()

    const existingRows = await db
      .select()
      .from(caseStudies)
      .where(isNull(caseStudies.deletedAt))

    const existingBySlug = new Map(existingRows.map((row) => [row.slug, row]))
    const discoveredSlugs = new Set<string>()

    let added = 0
    for (const route of discovered) {
      const slug = route.routePath.replace(/^\/case-study\//, '').replace(/\/+$/, '')
      if (!slug || slug.includes('/')) continue
      discoveredSlugs.add(slug)

      const existing = existingBySlug.get(slug)
      if (!existing) {
        await db
          .insert(caseStudies)
          .values({
            uuid: crypto.randomUUID(),
            slug,
            routePath: `/case-study/${slug}`,
            title: route.pageName || formatTitleFromSlug(slug),
            status: 'draft',
            workType: 'commissioned',
            isFeatured: false,
            displayOrder: existingRows.length + added + 1,
            deliverables: [],
            existsInFs: true,
            lastSyncedAt: now,
          })
          .onConflictDoNothing({ target: caseStudies.slug })
        added += 1
      } else {
        await db
          .update(caseStudies)
          .set({
            routePath: `/case-study/${slug}`,
            existsInFs: true,
            lastSyncedAt: now,
          })
          .where(eq(caseStudies.id, existing.id))
      }
    }

    let missing = 0
    for (const row of existingRows) {
      if (!discoveredSlugs.has(row.slug)) {
        missing += 1
        if (row.existsInFs) {
          await db
            .update(caseStudies)
            .set({ existsInFs: false, lastSyncedAt: now })
            .where(eq(caseStudies.id, row.id))
        }
      }
    }

    if (options?.requireSession !== false) {
      revalidateCaseStudyPaths()
    }

    return {
      success: true,
      added,
      missing,
      totalScanned: discoveredSlugs.size,
    }
  } catch (error) {
    console.error('[syncCaseStudyRoutesAction] Failed:', error)
    return {
      success: false,
      added: 0,
      missing: 0,
      totalScanned: 0,
      error: error instanceof Error ? error.message : 'Failed to sync case study routes',
    }
  }
}

export async function getCaseStudiesAdminAction(): Promise<{
  success: boolean
  data: CaseStudyWithCategories[]
  error?: string
}> {
  try {
    const session = await getAdminSession()
    if (!session) {
      return { success: false, data: [], error: 'Unauthorized: Admin authentication required.' }
    }
    await ensureDatabaseSchema()
    const rows = await db
      .select()
      .from(caseStudies)
      .where(isNull(caseStudies.deletedAt))
      .orderBy(asc(caseStudies.displayOrder), asc(caseStudies.id))

    const enriched = await attachCategoriesToCaseStudies(rows)
    return { success: true, data: enriched }
  } catch (error) {
    console.error('[getCaseStudiesAdminAction] Failed:', error)
    return {
      success: false,
      data: [],
      error: error instanceof Error ? error.message : 'Failed to load case studies',
    }
  }
}

export async function getCaseStudyCategoriesAdminAction(): Promise<{
  success: boolean
  data: CaseStudyCategorySummary[]
  error?: string
}> {
  try {
    const data = await getCaseStudyCategoriesWithCounts({ publishedOnly: false })
    return { success: true, data }
  } catch (error) {
    console.error('[getCaseStudyCategoriesAdminAction] Failed:', error)
    return {
      success: false,
      data: [],
      error: error instanceof Error ? error.message : 'Failed to load case study categories',
    }
  }
}

export interface SaveCaseStudyInput {
  id: number
  title: string
  clientName?: string | null
  excerpt?: string | null
  primaryCategorySlug?: string | null
  categorySlugs: string[]
  coverImage?: string | null
  coverImageAlt?: string | null
  hoverImage?: string | null
  workType: CaseStudyWorkType
  year?: string | null
  deliverables?: string[]
  status: CaseStudyStatus
  isFeatured: boolean
  displayOrder: number
}

export async function saveCaseStudyAction(
  input: SaveCaseStudyInput
): Promise<{ success: boolean; data?: CaseStudyWithCategories; error?: string }> {
  try {
    const session = await getAdminSession()
    if (!session) {
      return { success: false, error: 'Unauthorized: Admin authentication required.' }
    }

    await ensureDatabaseSchema()

    const title = input.title?.trim()
    if (!title) {
      return { success: false, error: 'Case study title is required.' }
    }

    const status: CaseStudyStatus = VALID_STATUSES.includes(input.status)
      ? input.status
      : 'draft'
    const workType: CaseStudyWorkType = VALID_WORK_TYPES.includes(input.workType)
      ? input.workType
      : 'commissioned'

    const uniqueCategorySlugs = Array.from(
      new Set((input.categorySlugs || []).map((s) => s.trim()).filter(Boolean))
    )
    const primarySlug = input.primaryCategorySlug?.trim() || null
    if (primarySlug && !uniqueCategorySlugs.includes(primarySlug)) {
      uniqueCategorySlugs.push(primarySlug)
    }

    const cleanDeliverables = Array.from(
      new Set((input.deliverables || []).map((d) => d.trim()).filter(Boolean))
    )

    const [updated] = await db
      .update(caseStudies)
      .set({
        title,
        clientName: input.clientName?.trim() || null,
        excerpt: input.excerpt?.trim() || null,
        primaryCategorySlug: primarySlug || uniqueCategorySlugs[0] || null,
        coverImage: input.coverImage?.trim() || null,
        coverImageAlt: input.coverImageAlt?.trim() || null,
        hoverImage: input.hoverImage?.trim() || null,
        workType,
        year: input.year?.trim() || null,
        deliverables: cleanDeliverables,
        status,
        isFeatured: Boolean(input.isFeatured),
        displayOrder: Number.isFinite(input.displayOrder) ? Math.max(0, Math.round(input.displayOrder)) : 0,
        updatedAt: new Date(),
      })
      .where(eq(caseStudies.id, input.id))
      .returning()

    if (!updated) {
      return { success: false, error: 'Case study record not found.' }
    }

    // Replace category mappings inside a transaction
    await db.transaction(async (tx) => {
      await tx
        .delete(caseStudyCategoryMap)
        .where(eq(caseStudyCategoryMap.caseStudyId, updated.id))

      if (uniqueCategorySlugs.length > 0) {
        const matchedCategories = await tx
          .select({ id: caseStudyCategories.id })
          .from(caseStudyCategories)
          .where(inArray(caseStudyCategories.slug, uniqueCategorySlugs))

        if (matchedCategories.length > 0) {
          await tx.insert(caseStudyCategoryMap).values(
            matchedCategories.map((cat) => ({
              caseStudyId: updated.id,
              categoryId: cat.id,
            }))
          )
        }
      }
    })

    const [enriched] = await attachCategoriesToCaseStudies([updated])
    revalidateCaseStudyPaths(updated.slug)
    return { success: true, data: enriched }
  } catch (error) {
    console.error('[saveCaseStudyAction] Failed:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to save case study',
    }
  }
}

export async function toggleCaseStudyStatusAction(
  id: number,
  status: CaseStudyStatus
): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await getAdminSession()
    if (!session) {
      return { success: false, error: 'Unauthorized: Admin authentication required.' }
    }
    if (!VALID_STATUSES.includes(status)) {
      return { success: false, error: 'Invalid status value.' }
    }

    await ensureDatabaseSchema()
    const [updated] = await db
      .update(caseStudies)
      .set({ status, updatedAt: new Date() })
      .where(eq(caseStudies.id, id))
      .returning({ slug: caseStudies.slug })

    if (!updated) {
      return { success: false, error: 'Case study not found.' }
    }

    revalidateCaseStudyPaths(updated.slug)
    return { success: true }
  } catch (error) {
    console.error('[toggleCaseStudyStatusAction] Failed:', error)
    return { success: false, error: 'Failed to update status.' }
  }
}

export async function toggleCaseStudyFeaturedAction(
  id: number,
  isFeatured: boolean
): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await getAdminSession()
    if (!session) {
      return { success: false, error: 'Unauthorized: Admin authentication required.' }
    }

    await ensureDatabaseSchema()
    const [updated] = await db
      .update(caseStudies)
      .set({ isFeatured: Boolean(isFeatured), updatedAt: new Date() })
      .where(eq(caseStudies.id, id))
      .returning({ slug: caseStudies.slug })

    if (!updated) {
      return { success: false, error: 'Case study not found.' }
    }

    revalidateCaseStudyPaths(updated.slug)
    return { success: true }
  } catch (error) {
    console.error('[toggleCaseStudyFeaturedAction] Failed:', error)
    return { success: false, error: 'Failed to update featured flag.' }
  }
}

export async function checkCaseStudySlugAction(
  slug: string,
  excludeId?: number
): Promise<{ available: boolean; normalizedSlug: string }> {
  const session = await getAdminSession()
  if (!session) {
    return { available: false, normalizedSlug: '' }
  }
  const normalizedSlug = slugifyCaseStudyToken(slug)
  if (!normalizedSlug) {
    return { available: false, normalizedSlug: '' }
  }
  await ensureDatabaseSchema()
  const conditions = [eq(caseStudies.slug, normalizedSlug), isNull(caseStudies.deletedAt)]
  if (excludeId) {
    conditions.push(ne(caseStudies.id, excludeId))
  }
  const [existing] = await db
    .select({ id: caseStudies.id })
    .from(caseStudies)
    .where(and(...conditions))
    .limit(1)

  return { available: !existing, normalizedSlug }
}

export async function createCaseStudyAction(input: {
  title: string
  slug?: string
  clientName?: string
  workType?: CaseStudyWorkType
  primaryCategorySlug?: string
  presetId?: string
}): Promise<{ success: boolean; data?: CaseStudyWithCategories; error?: string }> {
  try {
    const session = await getAdminSession()
    if (!session) {
      return { success: false, error: 'Unauthorized: Admin authentication required.' }
    }

    const title = input.title?.trim()
    if (!title) {
      return { success: false, error: 'Title is required.' }
    }

    const slug = slugifyCaseStudyToken(input.slug?.trim() || title)
    if (!slug) {
      return { success: false, error: 'A valid URL slug is required.' }
    }

    await ensureDatabaseSchema()

    const [existing] = await db
      .select({ id: caseStudies.id })
      .from(caseStudies)
      .where(eq(caseStudies.slug, slug))
      .limit(1)

    if (existing) {
      return { success: false, error: `A case study with slug "${slug}" already exists.` }
    }

    const workType: CaseStudyWorkType = input.workType === 'concept' ? 'concept' : 'commissioned'
    const sections = instantiatePresetSections(input.presetId || 'full-starter', {
      title,
      clientName: input.clientName?.trim(),
    })

    const [inserted] = await db
      .insert(caseStudies)
      .values({
        uuid: crypto.randomUUID(),
        slug,
        routePath: `/case-study/${slug}`,
        title,
        clientName: input.clientName?.trim() || null,
        primaryCategorySlug: input.primaryCategorySlug?.trim() || null,
        workType,
        sections,
        status: 'draft',
        isFeatured: false,
        displayOrder: 0,
        existsInFs: true,
        lastSyncedAt: new Date(),
      })
      .returning()

    if (input.primaryCategorySlug?.trim()) {
      const [cat] = await db
        .select({ id: caseStudyCategories.id })
        .from(caseStudyCategories)
        .where(eq(caseStudyCategories.slug, input.primaryCategorySlug.trim()))
        .limit(1)
      if (cat) {
        await db
          .insert(caseStudyCategoryMap)
          .values({ caseStudyId: inserted.id, categoryId: cat.id })
          .onConflictDoNothing()
      }
    }

    const [enriched] = await attachCategoriesToCaseStudies([inserted])
    revalidateCaseStudyPaths(slug)
    return { success: true, data: enriched }
  } catch (error) {
    console.error('[createCaseStudyAction] Failed:', error)
    return { success: false, error: 'Failed to create case study.' }
  }
}

export async function duplicateCaseStudyAction(
  id: number
): Promise<{ success: boolean; data?: CaseStudyWithCategories; error?: string }> {
  try {
    const session = await getAdminSession()
    if (!session) {
      return { success: false, error: 'Unauthorized: Admin authentication required.' }
    }

    await ensureDatabaseSchema()
    const [source] = await db
      .select()
      .from(caseStudies)
      .where(and(eq(caseStudies.id, id), isNull(caseStudies.deletedAt)))
      .limit(1)

    if (!source) {
      return { success: false, error: 'Case study not found.' }
    }

    let candidateSlug = `${source.slug}-copy`
    let suffix = 2
    while (true) {
      const [clash] = await db
        .select({ id: caseStudies.id })
        .from(caseStudies)
        .where(eq(caseStudies.slug, candidateSlug))
        .limit(1)
      if (!clash) break
      candidateSlug = `${source.slug}-copy-${suffix}`
      suffix++
    }

    const [inserted] = await db
      .insert(caseStudies)
      .values({
        uuid: crypto.randomUUID(),
        slug: candidateSlug,
        routePath: `/case-study/${candidateSlug}`,
        title: `${source.title} (Copy)`,
        clientName: source.clientName,
        excerpt: source.excerpt,
        primaryCategorySlug: source.primaryCategorySlug,
        coverImage: source.coverImage,
        coverImageAlt: source.coverImageAlt,
        hoverImage: source.hoverImage,
        workType: source.workType,
        year: source.year,
        deliverables: source.deliverables,
        sections: source.sections || [],
        metaTitle: source.metaTitle,
        metaDescription: source.metaDescription,
        ogImage: source.ogImage,
        status: 'draft',
        isFeatured: false,
        displayOrder: source.displayOrder,
        existsInFs: true,
        lastSyncedAt: new Date(),
      })
      .returning()

    const existingMaps = await db
      .select({ categoryId: caseStudyCategoryMap.categoryId })
      .from(caseStudyCategoryMap)
      .where(eq(caseStudyCategoryMap.caseStudyId, source.id))

    if (existingMaps.length > 0) {
      await db.insert(caseStudyCategoryMap).values(
        existingMaps.map((m) => ({
          caseStudyId: inserted.id,
          categoryId: m.categoryId,
        }))
      )
    }

    const [enriched] = await attachCategoriesToCaseStudies([inserted])
    revalidateCaseStudyPaths(candidateSlug)
    return { success: true, data: enriched }
  } catch (error) {
    console.error('[duplicateCaseStudyAction] Failed:', error)
    return { success: false, error: 'Failed to duplicate case study.' }
  }
}

export async function saveCaseStudyFullAction(input: {
  id: number
  title: string
  slug: string
  clientName?: string | null
  excerpt?: string | null
  primaryCategorySlug?: string | null
  categorySlugs: string[]
  coverImage?: string | null
  coverImageAlt?: string | null
  hoverImage?: string | null
  workType: CaseStudyWorkType
  year?: string | null
  deliverables: string[]
  sections: CaseStudySectionInstance[]
  metaTitle?: string | null
  metaDescription?: string | null
  ogImage?: string | null
  canonicalUrl?: string | null
  keywords?: string | null
  status: CaseStudyStatus
  isFeatured: boolean
  displayOrder: number
}): Promise<{ success: boolean; data?: CaseStudyWithCategories; error?: string }> {
  try {
    const session = await getAdminSession()
    if (!session) {
      return { success: false, error: 'Unauthorized: Admin authentication required.' }
    }

    const title = input.title?.trim()
    const slug = slugifyCaseStudyToken(input.slug?.trim() || '')
    if (!title || !slug) {
      return { success: false, error: 'Title and slug are required.' }
    }

    await ensureDatabaseSchema()

    const [clash] = await db
      .select({ id: caseStudies.id })
      .from(caseStudies)
      .where(and(eq(caseStudies.slug, slug), ne(caseStudies.id, input.id)))
      .limit(1)

    if (clash) {
      return { success: false, error: `Slug "${slug}" is already used by another case study.` }
    }

    const status: CaseStudyStatus = VALID_STATUSES.includes(input.status) ? input.status : 'draft'
    const workType: CaseStudyWorkType =
      VALID_WORK_TYPES.includes(input.workType) ? input.workType : 'commissioned'

    const [existingRow] = await db
      .select({ publishedAt: caseStudies.publishedAt, slug: caseStudies.slug })
      .from(caseStudies)
      .where(eq(caseStudies.id, input.id))
      .limit(1)

    const previousSlug = existingRow?.slug
    const publishedAt =
      status === 'published' ? existingRow?.publishedAt || new Date() : existingRow?.publishedAt || null

    const routePath = `/case-study/${slug}`
    const compiledSections = await compileCustomHtmlSections(
      Array.isArray(input.sections) ? input.sections : []
    )

    const [updated] = await db
      .update(caseStudies)
      .set({
        title,
        slug,
        routePath,
        clientName: input.clientName?.trim() || null,
        excerpt: input.excerpt?.trim() || null,
        primaryCategorySlug: input.primaryCategorySlug?.trim() || null,
        coverImage: input.coverImage?.trim() || null,
        coverImageAlt: input.coverImageAlt?.trim() || null,
        hoverImage: input.hoverImage?.trim() || null,
        workType,
        year: input.year?.trim() || null,
        deliverables: Array.isArray(input.deliverables) ? input.deliverables : [],
        sections: compiledSections,
        metaTitle: input.metaTitle?.trim() || null,
        metaDescription: input.metaDescription?.trim() || null,
        ogImage: input.ogImage?.trim() || null,
        canonicalUrl: input.canonicalUrl?.trim() || null,
        publishedAt,
        status,
        isFeatured: Boolean(input.isFeatured),
        displayOrder: Number.isFinite(input.displayOrder) ? Math.trunc(input.displayOrder) : 0,
        updatedAt: new Date(),
      })
      .where(eq(caseStudies.id, input.id))
      .returning()

    if (!updated) {
      return { success: false, error: 'Case study not found.' }
    }

    // Sync category mappings
    await db.delete(caseStudyCategoryMap).where(eq(caseStudyCategoryMap.caseStudyId, input.id))
    const cleanSlugs = Array.from(new Set(input.categorySlugs.map((s) => s.trim()).filter(Boolean)))
    if (cleanSlugs.length > 0) {
      const catRows = await db
        .select({ id: caseStudyCategories.id })
        .from(caseStudyCategories)
        .where(inArray(caseStudyCategories.slug, cleanSlugs))
      if (catRows.length > 0) {
        await db.insert(caseStudyCategoryMap).values(
          catRows.map((c) => ({ caseStudyId: input.id, categoryId: c.id }))
        )
      }
    }

    // Bidirectional SEO upsert to custom_page_metadata
    try {
      const prevRoute = previousSlug ? `/case-study/${previousSlug}` : routePath
      const [existingMeta] = await db
        .select({ id: pageMetadata.id })
        .from(pageMetadata)
        .where(or(eq(pageMetadata.routePath, routePath), eq(pageMetadata.routePath, prevRoute)))
        .limit(1)

      const seoPayload = {
        routePath,
        pageName: title,
        category: 'case_study' as const,
        metaTitle: input.metaTitle?.trim() || null,
        metaDescription: input.metaDescription?.trim() || null,
        ...(input.keywords !== undefined ? { keywords: input.keywords?.trim() || null } : {}),
        ogTitle: input.metaTitle?.trim() || title,
        ogDescription: input.metaDescription?.trim() || input.excerpt?.trim() || null,
        ogImage: input.ogImage?.trim() || input.coverImage?.trim() || null,
        canonicalUrl: input.canonicalUrl?.trim() || null,
        robotsIndex: status === 'published',
        sitemapIncluded: status === 'published',
        isCustomized: true,
        updatedAt: new Date(),
      }

      if (existingMeta) {
        await db.update(pageMetadata).set(seoPayload).where(eq(pageMetadata.id, existingMeta.id))
      } else {
        await db.insert(pageMetadata).values({
          ...seoPayload,
          sitemapCategory: 'Case Studies',
          ogType: 'article',
          sitemapChangefreq: 'monthly',
          sitemapPriority: '0.8',
        })
      }
    } catch (seoSyncErr) {
      console.warn('[CaseStudy] Could not sync to pageMetadata:', seoSyncErr)
    }

    // Record revision snapshot & prune beyond latest 30
    try {
      await db.insert(caseStudyRevisions).values({
        caseStudyId: input.id,
        title,
        slug,
        status,
        sections: compiledSections,
        metaSnapshot: {
          clientName: input.clientName?.trim() || '',
          year: input.year?.trim() || '',
          workType,
          excerpt: input.excerpt?.trim() || '',
          coverImage: input.coverImage?.trim() || '',
          coverImageAlt: input.coverImageAlt?.trim() || '',
          hoverImage: input.hoverImage?.trim() || '',
          deliverables: Array.isArray(input.deliverables) ? input.deliverables : [],
          categorySlugs: cleanSlugs,
          primaryCategorySlug: input.primaryCategorySlug?.trim() || '',
          metaTitle: input.metaTitle?.trim() || '',
          metaDescription: input.metaDescription?.trim() || '',
          ogImage: input.ogImage?.trim() || '',
          canonicalUrl: input.canonicalUrl?.trim() || '',
          keywords: input.keywords?.trim() || '',
        },
        changeSummary: status === 'published' ? 'Published / Updated' : 'Saved Draft',
        authorName: session.name || 'Admin',
        authorEmail: session.email || null,
      })

      const allRevs = await db
        .select({ id: caseStudyRevisions.id })
        .from(caseStudyRevisions)
        .where(eq(caseStudyRevisions.caseStudyId, input.id))
        .orderBy(desc(caseStudyRevisions.createdAt), desc(caseStudyRevisions.id))

      if (allRevs.length > 30) {
        const toDelete = allRevs.slice(30).map((r) => r.id)
        await db.delete(caseStudyRevisions).where(inArray(caseStudyRevisions.id, toDelete))
      }
    } catch (revErr) {
      console.warn('[CaseStudy] Could not save revision snapshot:', revErr)
    }

    // Record revision snapshot & prune beyond latest 30
    try {
      await db.insert(caseStudyRevisions).values({
        caseStudyId: input.id,
        title,
        slug,
        status,
        sections: compiledSections,
        metaSnapshot: {
          clientName: input.clientName?.trim() || '',
          year: input.year?.trim() || '',
          workType,
          excerpt: input.excerpt?.trim() || '',
          coverImage: input.coverImage?.trim() || '',
          coverImageAlt: input.coverImageAlt?.trim() || '',
          hoverImage: input.hoverImage?.trim() || '',
          deliverables: Array.isArray(input.deliverables) ? input.deliverables : [],
          categorySlugs: cleanSlugs,
          primaryCategorySlug: input.primaryCategorySlug?.trim() || '',
          metaTitle: input.metaTitle?.trim() || '',
          metaDescription: input.metaDescription?.trim() || '',
          ogImage: input.ogImage?.trim() || '',
          canonicalUrl: input.canonicalUrl?.trim() || '',
          keywords: input.keywords?.trim() || '',
        },
        changeSummary: status === 'published' ? 'Published / Updated' : 'Saved Draft',
        authorName: session.name || 'Admin',
        authorEmail: session.email || null,
      })

      const allRevs = await db
        .select({ id: caseStudyRevisions.id })
        .from(caseStudyRevisions)
        .where(eq(caseStudyRevisions.caseStudyId, input.id))
        .orderBy(desc(caseStudyRevisions.createdAt), desc(caseStudyRevisions.id))

      if (allRevs.length > 30) {
        const toDelete = allRevs.slice(30).map((r) => r.id)
        await db.delete(caseStudyRevisions).where(inArray(caseStudyRevisions.id, toDelete))
      }
    } catch (revErr) {
      console.warn('[CaseStudy] Could not save revision snapshot:', revErr)
    }

    const [enriched] = await attachCategoriesToCaseStudies([updated])
    revalidateCaseStudyPaths(slug)
    revalidatePath(`/admin/case-studies/${input.id}`)
    return { success: true, data: enriched }
  } catch (error) {
    console.error('[saveCaseStudyFullAction] Failed:', error)
    return { success: false, error: 'Failed to save case study.' }
  }
}

export async function getCaseStudyRevisionsAction(
  caseStudyId: number
): Promise<{ success: boolean; data: CaseStudyRevision[]; error?: string }> {
  try {
    const session = await getAdminSession()
    if (!session) {
      return { success: false, data: [], error: 'Unauthorized: Admin authentication required.' }
    }
    await ensureDatabaseSchema()
    const rows = await db
      .select()
      .from(caseStudyRevisions)
      .where(eq(caseStudyRevisions.caseStudyId, caseStudyId))
      .orderBy(desc(caseStudyRevisions.createdAt), desc(caseStudyRevisions.id))
      .limit(30)

    return { success: true, data: rows }
  } catch (error) {
    console.error('[getCaseStudyRevisionsAction] Failed:', error)
    return { success: false, data: [], error: 'Failed to load revisions.' }
  }
}

export async function deleteCaseStudyRecordAction(
  id: number
): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await getAdminSession()
    if (!session) {
      return { success: false, error: 'Unauthorized: Admin authentication required.' }
    }

    await ensureDatabaseSchema()
    const [existing] = await db
      .select()
      .from(caseStudies)
      .where(eq(caseStudies.id, id))
      .limit(1)

    if (!existing) {
      return { success: false, error: 'Case study record not found.' }
    }

    await db
      .update(caseStudies)
      .set({ deletedAt: new Date(), status: 'archived', updatedAt: new Date() })
      .where(eq(caseStudies.id, id))

    revalidateCaseStudyPaths(existing.slug)
    return { success: true }
  } catch (error) {
    console.error('[deleteCaseStudyRecordAction] Failed:', error)
    return { success: false, error: 'Failed to delete case study.' }
  }
}

export async function saveCaseStudyCategoryAction(input: {
  id?: number
  name: string
  slug?: string
  description?: string | null
  displayOrder?: number
}): Promise<{ success: boolean; data?: CaseStudyCategorySummary; error?: string }> {
  try {
    const session = await getAdminSession()
    if (!session) {
      return { success: false, error: 'Unauthorized: Admin authentication required.' }
    }

    await ensureDatabaseSchema()

    const name = input.name?.trim()
    if (!name) {
      return { success: false, error: 'Category name is required.' }
    }

    const cleanSlug = slugifyCaseStudyToken(input.slug || name)
    if (!cleanSlug) {
      return { success: false, error: 'A valid category slug is required.' }
    }

    const displayOrder =
      typeof input.displayOrder === 'number' && Number.isFinite(input.displayOrder)
        ? Math.max(0, Math.round(input.displayOrder))
        : 0

    if (input.id) {
      const [updated] = await db
        .update(caseStudyCategories)
        .set({
          name,
          slug: cleanSlug,
          description: input.description?.trim() || null,
          displayOrder,
          updatedAt: new Date(),
        })
        .where(eq(caseStudyCategories.id, input.id))
        .returning()

      if (!updated) {
        return { success: false, error: 'Category not found.' }
      }

      revalidateCaseStudyPaths()
      return {
        success: true,
        data: {
          id: updated.id,
          slug: updated.slug,
          name: updated.name,
          description: updated.description,
          displayOrder: updated.displayOrder,
          caseStudyCount: 0,
        },
      }
    }

    const [created] = await db
      .insert(caseStudyCategories)
      .values({
        name,
        slug: cleanSlug,
        description: input.description?.trim() || null,
        displayOrder,
      })
      .returning()

    revalidateCaseStudyPaths()
    return {
      success: true,
      data: {
        id: created.id,
        slug: created.slug,
        name: created.name,
        description: created.description,
        displayOrder: created.displayOrder,
        caseStudyCount: 0,
      },
    }
  } catch (error) {
    const pgCode =
      error && typeof error === 'object' && 'code' in error
        ? String((error as { code?: string }).code)
        : ''
    if (pgCode === '23505') {
      return { success: false, error: 'A category with that slug already exists.' }
    }
    console.error('[saveCaseStudyCategoryAction] Failed:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to save category',
    }
  }
}

export async function deleteCaseStudyCategoryAction(
  id: number
): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await getAdminSession()
    if (!session) {
      return { success: false, error: 'Unauthorized: Admin authentication required.' }
    }

    await ensureDatabaseSchema()
    const [existing] = await db
      .select()
      .from(caseStudyCategories)
      .where(eq(caseStudyCategories.id, id))
      .limit(1)

    if (!existing) {
      return { success: false, error: 'Category not found.' }
    }

    await db.transaction(async (tx) => {
      await tx
        .update(caseStudies)
        .set({ primaryCategorySlug: null, updatedAt: new Date() })
        .where(eq(caseStudies.primaryCategorySlug, existing.slug))

      await tx.delete(caseStudyCategories).where(eq(caseStudyCategories.id, id))
    })

    revalidateCaseStudyPaths()
    return { success: true }
  } catch (error) {
    console.error('[deleteCaseStudyCategoryAction] Failed:', error)
    return { success: false, error: 'Failed to delete category.' }
  }
}
