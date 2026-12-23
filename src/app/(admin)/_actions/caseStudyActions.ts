'use server'

import crypto from 'node:crypto'
import { db } from '@/db'
import {
  caseStudies,
  type CaseStudy,
  type CaseStudyBlock,
  type CaseStudyMetric,
} from '@/db/schema'
import { ensureDatabaseSchema } from '@/db/autoMigrate'
import { getAdminSession } from '@/lib/adminAuth'
import { desc, eq } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'

export interface CaseStudyInput {
  title: string
  slug: string
  status?: 'draft' | 'published' | 'archived'
  featured?: boolean
  clientName?: string | null
  industry?: string | null
  summary?: string | null
  coverImage?: string | null
  coverImageAlt?: string | null
  metrics?: CaseStudyMetric[]
  renderMode?: 'blocks' | 'custom_component'
  componentKey?: string | null
  blocks?: CaseStudyBlock[]
  seoTitle?: string | null
  seoDescription?: string | null
  ogImage?: string | null
}

function sanitizeSlug(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-\s]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
}

export async function listCaseStudiesAction(): Promise<{
  success: boolean
  data?: CaseStudy[]
  error?: string
}> {
  try {
    await ensureDatabaseSchema()
    const rows = await db
      .select()
      .from(caseStudies)
      .orderBy(desc(caseStudies.updatedAt), desc(caseStudies.id))
    return { success: true, data: rows }
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Failed to list case studies',
    }
  }
}

export async function getCaseStudyByIdAction(id: number): Promise<{
  success: boolean
  data?: CaseStudy | null
  error?: string
}> {
  try {
    await ensureDatabaseSchema()
    const [row] = await db.select().from(caseStudies).where(eq(caseStudies.id, id)).limit(1)
    return { success: true, data: row ?? null }
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Failed to fetch case study',
    }
  }
}

export async function createCaseStudyAction(input: CaseStudyInput): Promise<{
  success: boolean
  data?: CaseStudy
  error?: string
}> {
  try {
    const session = await getAdminSession()
    if (!session) {
      return { success: false, error: 'Unauthorized' }
    }

    await ensureDatabaseSchema()

    const title = input.title?.trim()
    if (!title) {
      return { success: false, error: 'Title is required' }
    }

    const slug = sanitizeSlug(input.slug || title)
    if (!slug) {
      return { success: false, error: 'Valid slug is required' }
    }

    const status = input.status || 'draft'
    const now = new Date()

    const [created] = await db
      .insert(caseStudies)
      .values({
        uuid: crypto.randomUUID(),
        slug,
        title,
        status,
        featured: Boolean(input.featured),
        clientName: input.clientName?.trim() || null,
        industry: input.industry?.trim() || null,
        summary: input.summary?.trim() || null,
        coverImage: input.coverImage?.trim() || null,
        coverImageAlt: input.coverImageAlt?.trim() || null,
        metrics: Array.isArray(input.metrics) ? input.metrics : [],
        renderMode: input.renderMode === 'custom_component' ? 'custom_component' : 'blocks',
        componentKey: input.componentKey?.trim() || null,
        blocks: Array.isArray(input.blocks) ? input.blocks : [],
        seoTitle: input.seoTitle?.trim() || null,
        seoDescription: input.seoDescription?.trim() || null,
        ogImage: input.ogImage?.trim() || null,
        publishedAt: status === 'published' ? now : null,
        createdAt: now,
        updatedAt: now,
      })
      .returning()

    revalidatePath('/admin/case-studies')
    revalidatePath(`/case-study/${created.slug}`)
    revalidatePath('/work')

    return { success: true, data: created }
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Failed to create case study',
    }
  }
}

export async function updateCaseStudyAction(
  id: number,
  input: CaseStudyInput
): Promise<{
  success: boolean
  data?: CaseStudy
  error?: string
}> {
  try {
    const session = await getAdminSession()
    if (!session) {
      return { success: false, error: 'Unauthorized' }
    }

    await ensureDatabaseSchema()

    const [existing] = await db.select().from(caseStudies).where(eq(caseStudies.id, id)).limit(1)
    if (!existing) {
      return { success: false, error: 'Case study not found' }
    }

    const title = input.title?.trim()
    if (!title) {
      return { success: false, error: 'Title is required' }
    }

    const slug = sanitizeSlug(input.slug || title)
    if (!slug) {
      return { success: false, error: 'Valid slug is required' }
    }

    const status = input.status || existing.status
    const now = new Date()
    const publishedAt =
      status === 'published' && !existing.publishedAt ? now : existing.publishedAt

    const [updated] = await db
      .update(caseStudies)
      .set({
        slug,
        title,
        status,
        featured: Boolean(input.featured),
        clientName: input.clientName?.trim() || null,
        industry: input.industry?.trim() || null,
        summary: input.summary?.trim() || null,
        coverImage: input.coverImage?.trim() || null,
        coverImageAlt: input.coverImageAlt?.trim() || null,
        metrics: Array.isArray(input.metrics) ? input.metrics : existing.metrics,
        renderMode: input.renderMode === 'custom_component' ? 'custom_component' : 'blocks',
        componentKey: input.componentKey?.trim() || null,
        blocks: Array.isArray(input.blocks) ? input.blocks : existing.blocks,
        seoTitle: input.seoTitle?.trim() || null,
        seoDescription: input.seoDescription?.trim() || null,
        ogImage: input.ogImage?.trim() || null,
        publishedAt,
        updatedAt: now,
      })
      .where(eq(caseStudies.id, id))
      .returning()

    revalidatePath('/admin/case-studies')
    revalidatePath(`/case-study/${existing.slug}`)
    revalidatePath(`/case-study/${updated.slug}`)
    revalidatePath('/work')

    return { success: true, data: updated }
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Failed to update case study',
    }
  }
}

export async function deleteCaseStudyAction(id: number): Promise<{
  success: boolean
  error?: string
}> {
  try {
    const session = await getAdminSession()
    if (!session) {
      return { success: false, error: 'Unauthorized' }
    }

    await ensureDatabaseSchema()

    const [existing] = await db.select().from(caseStudies).where(eq(caseStudies.id, id)).limit(1)
    if (!existing) {
      return { success: false, error: 'Case study not found' }
    }

    await db.delete(caseStudies).where(eq(caseStudies.id, id))

    revalidatePath('/admin/case-studies')
    revalidatePath(`/case-study/${existing.slug}`)
    revalidatePath('/work')

    return { success: true }
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Failed to delete case study',
    }
  }
}
