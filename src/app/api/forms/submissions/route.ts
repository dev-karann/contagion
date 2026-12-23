import { NextRequest, NextResponse } from 'next/server'
const toTitleCase = (s: string) => s.replace(/\w\S*/g, (t) => t.charAt(0).toUpperCase() + t.slice(1).toLowerCase())
import { db } from '@/db'
import { formSubmissions } from '@/db/schema'
import { and, asc, desc, eq, gte, ilike, inArray, lte, or, sql } from 'drizzle-orm'
import { ensureDatabaseSchema } from '@/db/autoMigrate'
import { verifyFormSubmissionsApiAuth } from '@/lib/apiKeyAuth'
import { getFormConfigsAction } from '@/app/(admin)/admin/_actions/leadActions'

export const dynamic = 'force-dynamic'

const NO_CACHE_HEADERS = {
  'X-Robots-Tag': 'noindex, nofollow, noarchive',
  'Cache-Control': 'no-store, no-cache, must-revalidate',
}

/**
 * GET /api/forms/submissions
 *
 * External Automation & Admin REST GET Endpoint returning form submissions / leads.
 * Strictly GET-only (parity with /api/students and /api/students/requests).
 * Requires active Admin session OR API key (via x-api-key, x-webhook-secret, Bearer, or ?key=).
 *
 * Query params:
 * - form / formName / slug: 'all' (default) | 'contact' | 'session_booking' | 'create_account' | 'programme_guide' | comma-separated list
 * - status: 'all' (default) | 'new' | 'contacted' | 'converted' | 'closed' | 'archived' | comma-separated list
 * - search: case-insensitive search across name, email, phone, message, topic, or formName
 * - email: direct match on email
 * - phone: direct match on phone number
 * - since / from: ISO date string for range filtering (createdAt >= since)
 * - until / to: ISO date string for range filtering (createdAt <= until)
 * - limit: max records to return (default 50, min 1, max 200)
 * - offset: pagination offset (default 0)
 * - sort: 'desc' (default) | 'asc' by createdAt
 */
export async function GET(req: NextRequest) {
  try {
    const auth = await verifyFormSubmissionsApiAuth(req)
    if (!auth.authorized) {
      return NextResponse.json(
        { success: false, error: auth.error || 'Unauthorized: Valid API authorization key or admin session required.' },
        { status: 401, headers: NO_CACHE_HEADERS }
      )
    }

    await ensureDatabaseSchema()

    const searchParams = req.nextUrl.searchParams
    const formParam = searchParams.get('form') || searchParams.get('formName') || searchParams.get('slug')
    const statusParam = searchParams.get('status')
    const searchParam = searchParams.get('search')?.trim()
    const emailParam = searchParams.get('email')?.trim()
    const phoneParam = searchParams.get('phone')?.trim()
    const sinceParam = searchParams.get('since') || searchParams.get('from')
    const untilParam = searchParams.get('until') || searchParams.get('to')
    const sortParam = (searchParams.get('sort') || 'desc').toLowerCase()

    const limit = Math.min(Math.max(parseInt(searchParams.get('limit') || '50', 10) || 50, 1), 200)
    const offset = Math.max(parseInt(searchParams.get('offset') || '0', 10) || 0, 0)

    // Load form configs for title & route resolution
    const configs = await getFormConfigsAction().catch(() => [])
    const configMap = new Map<string, { name: string; route: string; badgeColor?: string; dotColor?: string }>()
    for (const c of configs) {
      configMap.set(c.slug, {
        name: c.name,
        route: c.route,
        badgeColor: c.badgeColor,
        dotColor: c.dotColor,
      })
    }

    const conditions = []

    // 1. Form name filter
    if (formParam && formParam !== 'all') {
      const formSlugs = formParam
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
      if (formSlugs.length === 1) {
        conditions.push(eq(formSubmissions.formName, formSlugs[0]))
      } else if (formSlugs.length > 1) {
        conditions.push(inArray(formSubmissions.formName, formSlugs))
      }
    }

    // 2. Status filter
    if (statusParam && statusParam !== 'all') {
      const statuses = statusParam
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
      if (statuses.length === 1) {
        conditions.push(eq(formSubmissions.status, statuses[0]))
      } else if (statuses.length > 1) {
        conditions.push(inArray(formSubmissions.status, statuses))
      }
    }

    // 3. Date range filters
    if (sinceParam) {
      const sinceDate = new Date(sinceParam)
      if (!isNaN(sinceDate.getTime())) {
        conditions.push(gte(formSubmissions.createdAt, sinceDate))
      }
    }
    if (untilParam) {
      const untilDate = new Date(untilParam)
      if (!isNaN(untilDate.getTime())) {
        conditions.push(lte(formSubmissions.createdAt, untilDate))
      }
    }

    // 4. Exact email filter inside jsonb
    if (emailParam) {
      conditions.push(
        sql`lower(${formSubmissions.data}->>'email') = ${emailParam.toLowerCase()}`
      )
    }

    // 5. Phone filter inside jsonb
    if (phoneParam) {
      conditions.push(
        or(
          sql`${formSubmissions.data}->>'phone' = ${phoneParam}`,
          sql`${formSubmissions.data}->>'mobile' = ${phoneParam}`,
          sql`${formSubmissions.data}->>'whatsapp' = ${phoneParam}`
        )
      )
    }

    // 6. Generic search across formName and JSONB fields
    if (searchParam) {
      const searchPattern = `%${searchParam}%`
      conditions.push(
        or(
          ilike(formSubmissions.formName, searchPattern),
          sql`${formSubmissions.data}::text ILIKE ${searchPattern}`
        )
      )
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined

    // Total count matching current filters
    const [{ totalCount }] = await db
      .select({ totalCount: sql<number>`count(*)::int` })
      .from(formSubmissions)
      .where(whereClause)

    // Paginated rows
    const rows = await db
      .select()
      .from(formSubmissions)
      .where(whereClause)
      .orderBy(sortParam === 'asc' ? asc(formSubmissions.createdAt) : desc(formSubmissions.createdAt))
      .limit(limit)
      .offset(offset)

    // Global summary across all submissions for analytics & dashboards
    const summaryRows = await db
      .select({
        formName: formSubmissions.formName,
        status: formSubmissions.status,
        count: sql<number>`count(*)::int`,
      })
      .from(formSubmissions)
      .groupBy(formSubmissions.formName, formSubmissions.status)

    const summaryByForm: Record<string, number> = {}
    const summaryByStatus: Record<string, number> = {}
    let allSubmissionsTotal = 0

    for (const s of summaryRows) {
      summaryByForm[s.formName] = (summaryByForm[s.formName] || 0) + s.count
      summaryByStatus[s.status] = (summaryByStatus[s.status] || 0) + s.count
      allSubmissionsTotal += s.count
    }

    // Format individual submissions with resolved metadata
    const formattedSubmissions = rows.map((row) => {
      const rawData = (row.data as Record<string, unknown>) || {}
      const fName = String(rawData.firstName || rawData.first_name || '').trim()
      const lName = String(rawData.lastName || rawData.last_name || '').trim()
      const combinedName = [fName, lName].filter(Boolean).join(' ')
      const resolvedName = String(rawData.name || combinedName || '').trim()
      const resolvedEmail = String(rawData.email || '').trim()
      const resolvedPhone = String(rawData.phone || rawData.mobile || rawData.whatsapp || '').trim()

      const cfg = configMap.get(row.formName)
      const formTitle = cfg?.name || toTitleCase(row.formName.replace(/_/g, ' '))
      const formRoute = cfg?.route || null

      return {
        id: row.id,
        formName: row.formName,
        formTitle,
        formRoute,
        status: row.status,
        name: resolvedName || null,
        email: resolvedEmail || null,
        phone: resolvedPhone || null,
        data: {
          ...rawData,
          ...(resolvedName && !rawData.name ? { name: resolvedName } : {}),
        },
        createdAt: row.createdAt,
      }
    })

    // Group submissions by formName for nesting
    const submissionsByForm = new Map<string, typeof formattedSubmissions>()
    for (const sub of formattedSubmissions) {
      const bucket = submissionsByForm.get(sub.formName)
      if (!bucket) {
        submissionsByForm.set(sub.formName, [sub])
      } else {
        bucket.push(sub)
      }
    }

    // Build configured forms with their submissions nested inside
    const formsWithNested = configs.map((c) => ({
      slug: c.slug,
      name: c.name,
      route: c.route,
      status: c.status,
      submissionsCount: summaryByForm[c.slug] || 0,
      submissions: submissionsByForm.get(c.slug) || [],
    }))

    // Filter forms if a specific form or comma-separated forms were requested
    let targetForms = formsWithNested
    if (formParam && formParam !== 'all') {
      const requestedSlugs = formParam
        .split(',')
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean)
      targetForms = formsWithNested.filter((f) => requestedSlugs.includes(f.slug.toLowerCase()))

      // If a requested form slug is not in configs table, synthesize a clean representation
      for (const reqSlug of requestedSlugs) {
        if (!targetForms.some((f) => f.slug.toLowerCase() === reqSlug)) {
          targetForms.push({
            slug: reqSlug,
            name: toTitleCase(reqSlug.replace(/_/g, ' ')),
            route: `/${reqSlug}`,
            status: 'Live',
            submissionsCount: summaryByForm[reqSlug] || 0,
            submissions: submissionsByForm.get(reqSlug) || [],
          })
        }
      }
    }

    return NextResponse.json(
      {
        success: true,
        count: formattedSubmissions.length,
        total: totalCount,
        formsCount: targetForms.length,
        limit,
        offset,
        summary: {
          totalSubmissions: allSubmissionsTotal,
          byForm: summaryByForm,
          byStatus: summaryByStatus,
        },
        forms: targetForms,
        submissions: formattedSubmissions,
      },
      { headers: NO_CACHE_HEADERS }
    )
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err)
    console.error('[API Forms Submissions GET] Error:', err)
    return NextResponse.json(
      { success: false, error: errorMsg },
      { status: 500, headers: NO_CACHE_HEADERS }
    )
  }
}


