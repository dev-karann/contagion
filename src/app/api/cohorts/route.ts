import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/db'
import { cohorts, students } from '@/db/schema'
import { and, asc, eq, inArray, isNull } from 'drizzle-orm'
import { ensureDatabaseSchema } from '@/db/autoMigrate'
import { verifyStudentApiAuth } from '@/lib/apiKeyAuth'
import {
  computeCohortMetricsMap,
  expandCohortStatuses,
  formatCohortDetails,
} from '@/lib/cohortApiHelpers'

export const dynamic = 'force-dynamic'

const NO_CACHE_HEADERS = {
  'X-Robots-Tag': 'noindex, nofollow, noarchive',
  'Cache-Control': 'no-store, no-cache, must-revalidate',
}

/**
 * External Automation & Admin REST Endpoint for Cohort Details & Live Seat Counts.
 * Requires active Admin session OR API key (same `students:read` scope or static webhook key).
 *
 * Query params:
 * - id: exact numeric cohort ID
 * - slug: exact or comma-separated cohort slugs (e.g. 'cohort-1')
 * - status: 'all' (default) | 'upcoming' (only 1 next cohort unless all=true) | 'upcoming_all' | 'inprogress' / 'ongoing' (in_session) | 'active' | 'open' | 'waitlist' | 'in_session' | 'completed' | 'draft'
 * - all: 'true' to return all upcoming cohorts instead of only the single next one
 */
export async function GET(req: NextRequest) {
  try {
    const auth = await verifyStudentApiAuth(req)
    if (!auth.authorized) {
      return NextResponse.json(
        {
          success: false,
          error: auth.error || 'Unauthorized: Admin authentication required.',
        },
        { status: 401, headers: NO_CACHE_HEADERS }
      )
    }

    await ensureDatabaseSchema()

    const url = new URL(req.url)
    const idParam = url.searchParams.get('id')?.trim() || ''
    const slugParam = url.searchParams.get('slug')?.trim() || 'all'
    const statusParam = (
      url.searchParams.get('status') ||
      url.searchParams.get('cohortStatus') ||
      'all'
    ).trim()
    const includeAll =
      url.searchParams.get('all') === 'true' || url.searchParams.get('allCohorts') === 'true'

    const conditions = []

    if (idParam) {
      if (!/^\d+$/.test(idParam)) {
        return NextResponse.json(
          { success: false, error: 'Invalid query parameter: id must be a positive integer.' },
          { status: 400, headers: NO_CACHE_HEADERS }
        )
      }
      conditions.push(eq(cohorts.id, parseInt(idParam, 10)))
    }

    if (slugParam && slugParam !== 'all') {
      const slugs = slugParam
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
      if (slugs.length === 1) {
        conditions.push(eq(cohorts.slug, slugs[0]))
      } else if (slugs.length > 1) {
        conditions.push(inArray(cohorts.slug, slugs))
      }
    }

    if (statusParam && statusParam !== 'all') {
      const targetStatuses = expandCohortStatuses(statusParam)
      if (!targetStatuses || targetStatuses.length === 0) {
        return NextResponse.json(
          {
            success: false,
            error: `Invalid status '${statusParam}'. Allowed: upcoming, upcoming_all, inprogress, ongoing, active, open, waitlist, in_session, completed, draft.`,
          },
          { status: 400, headers: NO_CACHE_HEADERS }
        )
      }
      conditions.push(inArray(cohorts.status, targetStatuses))
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined

    const [rawCohortRows, activeStudentRows] = await Promise.all([
      db.select().from(cohorts).where(whereClause).orderBy(asc(cohorts.startDate)),
      db
        .select({
          cohort: students.cohort,
          cohortSlug: students.cohortSlug,
          status: students.status,
          isVerified: students.isVerified,
          seatConfirmed: students.seatConfirmed,
          deletedAt: students.deletedAt,
        })
        .from(students)
        .where(isNull(students.deletedAt)),
    ])

    // Default upcoming to strictly 1 next upcoming cohort unless all=true or upcoming_all
    const cohortRows =
      statusParam.toLowerCase() === 'upcoming' && !includeAll
        ? rawCohortRows.slice(0, 1)
        : rawCohortRows

    const metricsMap = computeCohortMetricsMap(cohortRows, activeStudentRows)
    const cohortsPayload = cohortRows.map((c) =>
      formatCohortDetails(c, metricsMap.get(c.slug))
    )

    return NextResponse.json(
      {
        success: true,
        count: cohortsPayload.length,
        cohorts: cohortsPayload,
      },
      { headers: NO_CACHE_HEADERS }
    )
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err)
    console.error('[API Cohorts GET] Error:', err)
    return NextResponse.json(
      { success: false, error: errorMsg },
      { status: 500, headers: NO_CACHE_HEADERS }
    )
  }
}
