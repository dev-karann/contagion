import { asc, eq, isNull, and, inArray } from 'drizzle-orm'
import { db } from '@/db'
import {
  caseStudies,
  caseStudyCategories,
  caseStudyCategoryMap,
  type CaseStudy,
  type CaseStudyCategory,
} from '@/db/schema'
import { ensureDatabaseSchema } from '@/db/autoMigrate'

export interface CaseStudyCategorySummary {
  id: number
  slug: string
  name: string
  description: string | null
  displayOrder: number
  caseStudyCount: number
}

export interface CaseStudyWithCategories extends CaseStudy {
  categories: Array<{ id: number; slug: string; name: string }>
  categorySlugs: string[]
}

export function slugifyCaseStudyToken(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
}

export function formatTitleFromSlug(slug: string): string {
  return slug
    .split('-')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

export async function attachCategoriesToCaseStudies(
  rows: CaseStudy[]
): Promise<CaseStudyWithCategories[]> {
  if (rows.length === 0) return []

  const ids = rows.map((r) => r.id)
  const mappings = await db
    .select({
      caseStudyId: caseStudyCategoryMap.caseStudyId,
      categoryId: caseStudyCategories.id,
      slug: caseStudyCategories.slug,
      name: caseStudyCategories.name,
      displayOrder: caseStudyCategories.displayOrder,
    })
    .from(caseStudyCategoryMap)
    .innerJoin(
      caseStudyCategories,
      and(
        eq(caseStudyCategoryMap.categoryId, caseStudyCategories.id),
        isNull(caseStudyCategories.deletedAt)
      )
    )
    .where(inArray(caseStudyCategoryMap.caseStudyId, ids))
    .orderBy(asc(caseStudyCategories.displayOrder), asc(caseStudyCategories.id))

  const byCaseStudyId = new Map<number, Array<{ id: number; slug: string; name: string }>>()
  for (const row of mappings) {
    const existing = byCaseStudyId.get(row.caseStudyId) ?? []
    existing.push({ id: row.categoryId, slug: row.slug, name: row.name })
    byCaseStudyId.set(row.caseStudyId, existing)
  }

  return rows.map((row) => {
    const categories = byCaseStudyId.get(row.id) ?? []
    return {
      ...row,
      categories,
      categorySlugs: categories.map((c) => c.slug),
    }
  })
}

export async function getPublishedCaseStudies(options?: {
  categorySlug?: string
  featuredOnly?: boolean
  limit?: number
}): Promise<CaseStudyWithCategories[]> {
  await ensureDatabaseSchema()

  const conditions = [
    eq(caseStudies.status, 'published'),
    isNull(caseStudies.deletedAt),
  ]

  if (options?.featuredOnly) {
    conditions.push(eq(caseStudies.isFeatured, true))
  }

  const rows = await db
    .select()
    .from(caseStudies)
    .where(and(...conditions))
    .orderBy(asc(caseStudies.displayOrder), asc(caseStudies.id))

  let enriched = await attachCategoriesToCaseStudies(rows)

  if (options?.categorySlug) {
    enriched = enriched.filter(
      (item) =>
        item.categorySlugs.includes(options.categorySlug!) ||
        item.primaryCategorySlug === options.categorySlug
    )
  }

  if (options?.limit && options.limit > 0) {
    enriched = enriched.slice(0, options.limit)
  }

  return enriched
}

export async function getPublishedCaseStudyBySlug(
  slug: string
): Promise<CaseStudyWithCategories | null> {
  await ensureDatabaseSchema()

  const [row] = await db
    .select()
    .from(caseStudies)
    .where(
      and(
        eq(caseStudies.slug, slug),
        eq(caseStudies.status, 'published'),
        isNull(caseStudies.deletedAt)
      )
    )
    .limit(1)

  if (!row) return null
  const [enriched] = await attachCategoriesToCaseStudies([row])
  return enriched ?? null
}

export async function getCaseStudyById(
  id: number
): Promise<CaseStudyWithCategories | null> {
  await ensureDatabaseSchema()

  const [row] = await db
    .select()
    .from(caseStudies)
    .where(and(eq(caseStudies.id, id), isNull(caseStudies.deletedAt)))
    .limit(1)

  if (!row) return null
  const [enriched] = await attachCategoriesToCaseStudies([row])
  return enriched ?? null
}

export async function getCaseStudyByUuid(
  uuid: string
): Promise<CaseStudyWithCategories | null> {
  await ensureDatabaseSchema()

  const [row] = await db
    .select()
    .from(caseStudies)
    .where(and(eq(caseStudies.uuid, uuid), isNull(caseStudies.deletedAt)))
    .limit(1)

  if (!row) return null
  const [enriched] = await attachCategoriesToCaseStudies([row])
  return enriched ?? null
}

export async function getCaseStudyBySlug(
  slug: string
): Promise<CaseStudyWithCategories | null> {
  await ensureDatabaseSchema()

  const [row] = await db
    .select()
    .from(caseStudies)
    .where(and(eq(caseStudies.slug, slug), isNull(caseStudies.deletedAt)))
    .limit(1)

  if (!row) return null
  const [enriched] = await attachCategoriesToCaseStudies([row])
  return enriched ?? null
}

export async function getCaseStudyCategoriesWithCounts(options?: {
  publishedOnly?: boolean
}): Promise<CaseStudyCategorySummary[]> {
  await ensureDatabaseSchema()

  const categories: CaseStudyCategory[] = await db
    .select()
    .from(caseStudyCategories)
    .where(isNull(caseStudyCategories.deletedAt))
    .orderBy(asc(caseStudyCategories.displayOrder), asc(caseStudyCategories.id))

  const mappingRows = await db
    .select({
      categoryId: caseStudyCategoryMap.categoryId,
      status: caseStudies.status,
      existsInFs: caseStudies.existsInFs,
      deletedAt: caseStudies.deletedAt,
    })
    .from(caseStudyCategoryMap)
    .innerJoin(caseStudies, eq(caseStudyCategoryMap.caseStudyId, caseStudies.id))

  const counts = new Map<number, number>()
  for (const row of mappingRows) {
    if (row.deletedAt) continue
    if (options?.publishedOnly && row.status !== 'published') {
      continue
    }
    counts.set(row.categoryId, (counts.get(row.categoryId) ?? 0) + 1)
  }

  return categories.map((cat) => ({
    id: cat.id,
    slug: cat.slug,
    name: cat.name,
    description: cat.description,
    displayOrder: cat.displayOrder,
    caseStudyCount: counts.get(cat.id) ?? 0,
  }))
}
