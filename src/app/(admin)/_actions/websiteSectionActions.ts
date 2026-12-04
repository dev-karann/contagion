'use server'

import { eq } from 'drizzle-orm'
import { db } from '@/db'
import {
  websiteSections,
  type WebsiteSectionLogoItem,
  type WebsiteSectionReviewItem,
  type WebsiteSectionPhotoItem,
} from '@/db/schema'
import { ensureDatabaseSchema } from '@/db/autoMigrate'
import { getAdminSession } from '@/lib/adminAuth'
import { revalidatePath } from 'next/cache'
import { DEFAULT_ROW_1_LOGOS, DEFAULT_ROW_2_LOGOS } from '@/components/shared/HiredBySection'
import { DEFAULT_ROW_1_PICS, DEFAULT_ROW_2_PICS } from '@/components/shared/StudioPhotosSection'

export type WebsiteSectionType = 'hired_by' | 'testimonials' | 'studio_photos'

export interface WebsiteSectionData {
  id: WebsiteSectionType
  label?: string
  title?: string
  subtitle?: string
  config?: Record<string, any>
  items: any[]
  updatedAt?: string
}

/**
 * Default initial fallback datasets for each section (internal helper)
 */
function getDefaultSectionData(id: WebsiteSectionType): WebsiteSectionData {
  if (id === 'hired_by') {
    const items: WebsiteSectionLogoItem[] = [
      ...DEFAULT_ROW_1_LOGOS.map((l, i) => ({
        id: `logo-r1-${i + 1}`,
        name: l.name,
        src: l.src,
        row: 1 as const,
        order: i,
        isActive: true,
      })),
      ...DEFAULT_ROW_2_LOGOS.map((l, i) => ({
        id: `logo-r2-${i + 1}`,
        name: l.name,
        src: l.src,
        row: 2 as const,
        order: i,
        isActive: true,
      })),
    ]
    return {
      id: 'hired_by',
      label: 'Where our students work',
      title: 'Our students have been hired by teams like these.',
      subtitle: 'Studio Incubator UI/UX alumni, since 2015. Past record is no guarantee of future prospects.',
      items,
      config: {},
      updatedAt: new Date().toISOString(),
    }
  }

  if (id === 'testimonials') {
    const defaultReviews = [
      {
        id: 'tanvi',
        quote: 'I completed my UI/UX course with Studio Incubator, and it was a great experience.',
        author: 'Tanvi',
        role: 'UI/UX alumni',
        source: 'Google',
        avatar: '/images/review-tanvi.webp',
        isFeatured: true,
      },
      {
        id: 'govind',
        quote:
          "I came to know about Studio incubator through Google and after getting feedback from alumni i decided to join them. I come from civil engineering background and didn't knew much about the UI/UX design . But after enrolling myself into the UI/UX design course i learned lot about it and was also able make my own portfolio Thanks to studio incubator mentors because of them I was able to crack into the industry and get a job",
        author: 'Govind',
        role: 'UI/UX alumni',
        source: 'Google',
        avatar: '/images/review-govind.webp',
        isFeatured: false,
      },
      {
        id: 'sharanya',
        quote:
          'I had a great experience with Studio Incubator. I took the course on UX/UI design and they explained design thinking with presentations, workshops and activities. It’s a very hands on learning experience with studio incubator and they encourage and facilitate students to stay engaged throughout the course. We also had technical classes on photoshop, illustrator, Adobe XD with assignments. There is one main project we work on, which is broken down into smaller assignments! They provide assistance right from the initial stages of the class to guiding while finalizing the portfolio! They also provide placements, which as a fresher, can be quite difficult on your own! Overall a great experience with studio Incubator’s UX/UI course! I’d suggest it to anyone interested in this field!',
        author: 'Sharanya',
        role: 'UI/UX alumni',
        source: 'Google',
        avatar: '/images/review-sharanya.webp',
        isFeatured: false,
      },
      {
        id: 'avanti',
        quote:
          'Studio Incubator was an amazing place to learn UI/UX from scratch to a project of your own. I cant wait to apply all the new learnings and skill sets that I acquired here in my professional life. The instructors have been really helpful and patient throughout the process. I thoroughly enjoyed the 3 months of training.',
        author: 'Avanti',
        role: 'UI/UX alumni',
        source: 'Google',
        avatar: '/images/review-avanti.webp',
        isFeatured: false,
      },
    ]

    const items: WebsiteSectionReviewItem[] = defaultReviews.map((r, i) => ({
      id: r.id,
      author: r.author,
      role: r.role,
      source: r.source || 'Google',
      quote: r.quote,
      avatar: r.avatar,
      isFeatured: r.isFeatured ?? i === 0,
      order: i,
      isActive: true,
    }))
    return {
      id: 'testimonials',
      label: 'In their words',
      title: 'Eleven years of learners.',
      subtitle: 'From our UI/UX and design alumni on Google, quoted exactly. AI programme stories follow after Cohort 1.',
      config: {
        googleReviewsUrl: 'https://www.google.com/maps/search/?api=1&query=Studio+Incubator+Shivajinagar+Pune+reviews',
        googleReviewsText: 'Read our Google reviews',
        googleReviewsCountText: '4.9 from 140+ reviews',
        moreReviewsUrl: '/student-stories',
      },
      items,
      updatedAt: new Date().toISOString(),
    }
  }

  // studio_photos
  const items: WebsiteSectionPhotoItem[] = [
    ...DEFAULT_ROW_1_PICS.map((p, i) => ({
      id: `photo-r1-${i + 1}`,
      title: p.title,
      alt: p.alt,
      src: p.src,
      row: 1 as const,
      order: i,
      isActive: true,
    })),
    ...DEFAULT_ROW_2_PICS.map((p, i) => ({
      id: `photo-r2-${i + 1}`,
      title: p.title,
      alt: p.alt,
      src: p.src,
      row: 2 as const,
      order: i,
      isActive: true,
    })),
  ]
  return {
    id: 'studio_photos',
    label: 'Inside the studio',
    title: 'See where the work happens. Our studio in Pune.',
    subtitle: 'Real desks, real walls, real critique. Come and see it for yourself at a free Saturday session.',
    config: {
      ctaText: 'free Saturday session',
      ctaUrl: '/book-a-session',
    },
    items,
    updatedAt: new Date().toISOString(),
  }
}

/**
 * Fetch a single website showcase section by ID.
 * Auto-seeds with initial defaults if not found in PostgreSQL.
 */
export async function getWebsiteSectionAction(id: WebsiteSectionType): Promise<WebsiteSectionData> {
  const fallback = getDefaultSectionData(id)
  if (process.env.NEXT_PHASE === 'phase-production-build') {
    return fallback
  }

  try {
    await ensureDatabaseSchema()
    const [row] = await db
      .select()
      .from(websiteSections)
      .where(eq(websiteSections.id, id))
      .limit(1)

    if (!row) {
      // Auto-seed into DB so admin and frontend immediately share the initial state
      try {
        await db
          .insert(websiteSections)
          .values({
            id,
            label: fallback.label,
            title: fallback.title,
            subtitle: fallback.subtitle,
            config: fallback.config || {},
            items: fallback.items || [],
            updatedAt: new Date(),
          })
          .onConflictDoNothing()
      } catch (insertErr) {
        console.warn(`[getWebsiteSectionAction] Auto-seed notice for ${id}:`, insertErr)
      }
      return fallback
    }

    return {
      id: row.id as WebsiteSectionType,
      label: row.label ?? fallback.label,
      title: row.title ?? fallback.title,
      subtitle: row.subtitle ?? fallback.subtitle,
      config: (row.config as Record<string, any>) ?? fallback.config,
      items: Array.isArray(row.items) && row.items.length > 0 ? row.items : fallback.items,
      updatedAt: row.updatedAt ? new Date(row.updatedAt).toISOString() : fallback.updatedAt,
    }
  } catch (err) {
    console.warn(`[getWebsiteSectionAction] Fallback used for ${id}:`, err)
    return fallback
  }
}

/**
 * Fetch all 3 website sections in one parallel query
 */
export async function getAllWebsiteSectionsAction(): Promise<{
  hiredBy: WebsiteSectionData
  testimonials: WebsiteSectionData
  studioPhotos: WebsiteSectionData
}> {
  const [hiredBy, testimonials, studioPhotos] = await Promise.all([
    getWebsiteSectionAction('hired_by'),
    getWebsiteSectionAction('testimonials'),
    getWebsiteSectionAction('studio_photos'),
  ])
  return { hiredBy, testimonials, studioPhotos }
}

/**
 * Save section data from the Admin Console
 */
export async function updateWebsiteSectionAction(
  id: WebsiteSectionType,
  data: Partial<WebsiteSectionData>
): Promise<{ success: boolean; message?: string; data?: WebsiteSectionData }> {
  try {
    const session = await getAdminSession()
    if (!session) {
      return { success: false, message: 'Unauthorized. Admin session required.' }
    }

    await ensureDatabaseSchema()

    const now = new Date()
    const existing = await getWebsiteSectionAction(id)
    const updatedPayload = {
      label: data.label !== undefined ? data.label : existing.label,
      title: data.title !== undefined ? data.title : existing.title,
      subtitle: data.subtitle !== undefined ? data.subtitle : existing.subtitle,
      config: data.config !== undefined ? data.config : existing.config,
      items: data.items !== undefined ? data.items : existing.items,
      updatedAt: now,
    }

    await db
      .insert(websiteSections)
      .values({
        id,
        ...updatedPayload,
      })
      .onConflictDoUpdate({
        target: websiteSections.id,
        set: updatedPayload,
      })

    // Revalidate all pages using these marketing sections
    try {
      revalidatePath('/', 'page')
      revalidatePath('/ai-programme')
      revalidatePath('/for-employers')
      revalidatePath('/ai-course-pune')
      revalidatePath('/admin/website-sections')
    } catch {
      // ignore in local or test env
    }

    return {
      success: true,
      message: 'Website section updated successfully.',
      data: {
        id,
        ...updatedPayload,
        updatedAt: now.toISOString(),
      },
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to update website section'
    return { success: false, message: msg }
  }
}
