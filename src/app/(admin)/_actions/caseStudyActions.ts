'use server'

import crypto from 'node:crypto'
import { revalidatePath } from 'next/cache'
import { asc, eq, inArray, isNull } from 'drizzle-orm'
import { db } from '@/db'
import {
  caseStudies,
  caseStudyCategories,
  caseStudyCategoryMap,
} from '@/db/schema'
import { ensureDatabaseSchema } from '@/db/autoMigrate'
import { getAdminSession } from '@/lib/adminAuth'
import { scanFilesystemRoutes } from '@/lib/seo/routeScanner'
import {
  attachCategoriesToCaseStudies,
  formatTitleFromSlug,
  getCaseStudyCategoriesWithCounts,
  slugifyCaseStudyToken,
  type CaseStudyCategorySummary,
  type CaseStudyWithCategories,
} from '@/lib/case-studies/queries'

const VALID_STATUSES = ['draft', 'published', 'archived'] as const
const VALID_WORK_TYPES = ['commissioned', 'concept'] as const

type CaseStudyStatus = (typeof VALID_STATUSES)[number]
type CaseStudyWorkType = (typeof VALID_WORK_TYPES)[number]

function revalidateCaseStudyPaths(slug?: string) {
  revalidatePath('/admin/case-studies')
  revalidatePath('/case-study')
  revalidatePath('/case-study-sitemap.xml')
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

    if (existing.existsInFs) {
      return {
        success: false,
        error:
          'Cannot delete a record whose hardcoded page still exists on disk. Set it to Draft or Archived instead.',
      }
    }

    await db.delete(caseStudies).where(eq(caseStudies.id, id))
    revalidateCaseStudyPaths(existing.slug)
    return { success: true }
  } catch (error) {
    console.error('[deleteCaseStudyRecordAction] Failed:', error)
    return { success: false, error: 'Failed to delete case study record.' }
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
