import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/db'
import {
  students,
  cohorts,
  studentAssessments,
  studentActivities,
} from '@/db/schema'
import { and, asc, desc, eq, gte, ilike, inArray, isNull, ne, notInArray, or, sql } from 'drizzle-orm'
import { ensureDatabaseSchema } from '@/db/autoMigrate'
import { verifyStudentApiAuth } from '@/lib/apiKeyAuth'
import { computeNetPayableFee } from '@/lib/cohortFinance'
import {
  computeCohortMetricsMap,
  DYNAMIC_COHORT_KEYWORDS,
  expandCohortStatuses,
  formatCohortDetails,
} from '@/lib/cohortApiHelpers'
import { computeStudentJourneyPosition } from '@/app/(admin)/admin/(dashboard)/students/[id]/_components/journeyPosition'
import type {
  StudentDetail,
  StudentAssessmentSubmission,
} from '@/app/(admin)/admin/(dashboard)/students/[id]/_components/types'

export const dynamic = 'force-dynamic'

const NO_CACHE_HEADERS = {
  'X-Robots-Tag': 'noindex, nofollow, noarchive',
  'Cache-Control': 'no-store, no-cache, must-revalidate',
}

function parseBooleanParam(value: string | null): boolean | null {
  if (value === null || value === '') return null
  if (value === 'true' || value === '1') return true
  if (value === 'false' || value === '0') return false
  return null
}

function groupByKey<T, K extends string | number>(
  items: T[],
  getKey: (item: T) => K,
  limitPerKey?: number
): Map<K, T[]> {
  const map = new Map<K, T[]>()
  for (const item of items) {
    const key = getKey(item)
    const bucket = map.get(key)
    if (!bucket) {
      map.set(key, [item])
    } else if (!limitPerKey || bucket.length < limitPerKey) {
      bucket.push(item)
    }
  }
  return map
}

function formatAssessment(a: typeof studentAssessments.$inferSelect) {
  return {
    id: a.id,
    attemptId: a.attemptId,
    status: a.status,
    routeTrack: a.routeTrack,
    routeLevel: a.routeLevel,
    isSenior: a.isSenior,
    pickedQuestions: a.pickedQuestions,
    answers: a.answers,
    videoPublicUrl: a.videoPublicUrl,
    videoStorageKey: a.videoStorageKey,
    videoSeconds: a.videoSeconds,
    videoFilesize: a.videoFilesize,
    videoMimeType: a.videoMimeType,
    autoScoreScenarios: a.autoScoreScenarios,
    autoScoreSpotProblem: a.autoScoreSpotProblem,
    totalAutoScore: a.totalAutoScore,
    scoringDetails: a.scoringDetails ?? null,
    facultyRatings: {
      problemSolving: a.ratingProblemSolving,
      communication: a.ratingCommunication,
      aiFluency: a.ratingAiFluency,
      commitment: a.ratingCommitment,
      notes: a.facultyEvaluationNotes,
      evaluatedBy: a.evaluatedBy,
      evaluatedAt: a.evaluatedAt,
    },
    startedAt: a.startedAt,
    submittedAt: a.submittedAt,
    minutesSpent: a.minutesSpent,
    createdAt: a.createdAt,
  }
}

/**
 * External Automation & Admin REST Endpoint returning Cohorts with their Students nested inside.
 * Requires active Admin session OR API key (via x-api-key, x-webhook-secret, Bearer, or ?key=).
 *
 * Query params:
 * - cohort: 'all' (default) | 'upcoming' (returns ONLY 1 next upcoming cohort unless all=true) | 'upcoming_all' | 'inprogress' / 'ongoing' / 'in_session' (started) | 'active' (inprogress + next upcoming, or all live with all=true) | slug(s) e.g. 'cohort-1'
 * - cohortStatus: 'all' (default) | 'upcoming' | 'upcoming_all' | 'inprogress' | 'ongoing' | 'active' | 'open' | 'waitlist' | 'in_session' | 'completed' | 'draft'
 * - all: 'true' (or allCohorts=true) to get all upcoming cohorts instead of only 1
 * - status: 'all' (default) | 'pending_verification' | 'verified' | 'submitted' | 'under_review' | 'selected' | 'on_hold' | 'not_selected' | 'enrolled' | 'alumni' | 'ongoing' | 'inprogress' | 'active' | comma-separated list
 * - id / uuid / email / search: single-candidate or substring lookup
 * - isVerified / isSuspended / depositPaid / seatConfirmed / assessmentSubmitted: 'true' | 'false'
 * - includeDeleted: 'true' | 'false' (default 'false')
 * - updatedSince: ISO-8601 timestamp (students updatedAt >= updatedSince)
 * - limit: max student records (default 50, max 200)
 * - offset: student pagination offset (default 0)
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
    const uuidParam = url.searchParams.get('uuid')?.trim() || ''
    const emailParam = url.searchParams.get('email')?.trim() || ''
    const status = url.searchParams.get('status')?.trim() || 'all'
    const cohort = url.searchParams.get('cohort')?.trim() || 'all'
    const cohortStatusParam = url.searchParams.get('cohortStatus')?.trim() || 'all'
    const includeAllCohorts =
      url.searchParams.get('all') === 'true' || url.searchParams.get('allCohorts') === 'true'
    const search = url.searchParams.get('search')?.trim() || ''
    const updatedSinceParam = url.searchParams.get('updatedSince')?.trim() || ''

    const isVerifiedFilter = parseBooleanParam(url.searchParams.get('isVerified'))
    const isSuspendedFilter = parseBooleanParam(url.searchParams.get('isSuspended'))
    const depositPaidFilter = parseBooleanParam(url.searchParams.get('depositPaid'))
    const seatConfirmedFilter = parseBooleanParam(url.searchParams.get('seatConfirmed'))
    const assessmentSubmittedFilter = parseBooleanParam(url.searchParams.get('assessmentSubmitted'))
    const includeDeleted = url.searchParams.get('includeDeleted') === 'true'

    const limit = Math.min(200, Math.max(1, Number(url.searchParams.get('limit') || 50) || 50))
    const offset = Math.max(0, Number(url.searchParams.get('offset') || 0) || 0)

    const conditions = []

    if (idParam) {
      if (!/^\d+$/.test(idParam)) {
        return NextResponse.json(
          { success: false, error: 'Invalid query parameter: id must be a positive integer.' },
          { status: 400, headers: NO_CACHE_HEADERS }
        )
      }
      conditions.push(eq(students.id, parseInt(idParam, 10)))
    }

    if (uuidParam) {
      conditions.push(eq(students.uuid, uuidParam))
    }

    if (emailParam) {
      conditions.push(eq(sql`lower(${students.email})`, emailParam.toLowerCase()))
    }

    if (status && status !== 'all') {
      const normalizedStatus = status.toLowerCase()
      if (
        normalizedStatus === 'ongoing' ||
        normalizedStatus === 'inprogress' ||
        normalizedStatus === 'in_progress'
      ) {
        conditions.push(
          and(
            eq(students.isSuspended, false),
            ne(students.status, 'alumni'),
            ne(students.status, 'not_selected'),
            ne(students.status, 'rejected'),
            or(eq(students.status, 'enrolled'), eq(students.seatConfirmed, true))
          )
        )
      } else if (normalizedStatus === 'active') {
        conditions.push(
          and(
            eq(students.isSuspended, false),
            notInArray(students.status, ['not_selected', 'rejected', 'alumni'])
          )
        )
      } else {
        const statusList = status
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
        if (statusList.length === 1) {
          conditions.push(eq(students.status, statusList[0]))
        } else if (statusList.length > 1) {
          conditions.push(inArray(students.status, statusList))
        }
      }
    }

    // Resolve cohorts based on lifecycle filters
    const cohortLower = cohort.toLowerCase()
    const isDynamicCohortKeyword = DYNAMIC_COHORT_KEYWORDS.has(cohortLower)
    const effectiveCohortStatusRaw =
      cohortStatusParam !== 'all'
        ? cohortStatusParam
        : isDynamicCohortKeyword
          ? cohortLower
          : null

    let matchedCohortRecords: Array<typeof cohorts.$inferSelect> = []
    let resolvedCohortSlugs: string[] | null = null

    if (effectiveCohortStatusRaw) {
      const targetCohortStatuses = expandCohortStatuses(effectiveCohortStatusRaw)
      if (!targetCohortStatuses) {
        return NextResponse.json(
          {
            success: false,
            error: `Invalid cohortStatus '${effectiveCohortStatusRaw}'. Allowed: upcoming, upcoming_all, inprogress, ongoing, active, open, waitlist, in_session, completed, draft.`,
          },
          { status: 400, headers: NO_CACHE_HEADERS }
        )
      }

      const rawMatched = await db
        .select()
        .from(cohorts)
        .where(inArray(cohorts.status, targetCohortStatuses))
        .orderBy(asc(cohorts.startDate))

      const effLower = effectiveCohortStatusRaw.toLowerCase()
      if (effLower === 'upcoming' && !includeAllCohorts) {
        // Strictly return ONLY the next upcoming cohort unless all=true / upcoming_all
        matchedCohortRecords = rawMatched.slice(0, 1)
      } else if (effLower === 'active' && !includeAllCohorts) {
        // Active: all currently running (in_session) + the single next upcoming cohort
        const running = rawMatched.filter((c) => c.status === 'in_session')
        const nextUpcoming = rawMatched.find((c) => c.status === 'open' || c.status === 'waitlist')
        matchedCohortRecords = nextUpcoming ? [...running, nextUpcoming] : running
      } else {
        matchedCohortRecords = rawMatched
      }

      resolvedCohortSlugs = matchedCohortRecords.map((c) => c.slug)
    }

    const explicitCohortSlugs =
      cohort && cohort !== 'all' && !isDynamicCohortKeyword
        ? cohort
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        : null

    if (resolvedCohortSlugs && explicitCohortSlugs) {
      const explicitSet = new Set(explicitCohortSlugs)
      matchedCohortRecords = matchedCohortRecords.filter((c) => explicitSet.has(c.slug))
      resolvedCohortSlugs = matchedCohortRecords.map((c) => c.slug)
    } else if (!resolvedCohortSlugs && explicitCohortSlugs) {
      resolvedCohortSlugs = explicitCohortSlugs
      matchedCohortRecords = await db
        .select()
        .from(cohorts)
        .where(inArray(cohorts.slug, explicitCohortSlugs))
        .orderBy(asc(cohorts.startDate))
    }

    if (resolvedCohortSlugs) {
      if (resolvedCohortSlugs.length === 0) {
        return NextResponse.json(
          {
            success: true,
            count: 0,
            cohortsCount: 0,
            totalCount: 0,
            cohorts: [],
          },
          { headers: NO_CACHE_HEADERS }
        )
      }
      conditions.push(
        or(
          inArray(students.cohortSlug, resolvedCohortSlugs),
          inArray(students.cohort, resolvedCohortSlugs)
        )
      )
    }

    if (isVerifiedFilter !== null) {
      conditions.push(eq(students.isVerified, isVerifiedFilter))
    }

    if (isSuspendedFilter !== null) {
      conditions.push(eq(students.isSuspended, isSuspendedFilter))
    }

    if (depositPaidFilter !== null) {
      conditions.push(eq(students.depositPaid, depositPaidFilter))
    }

    if (seatConfirmedFilter !== null) {
      conditions.push(eq(students.seatConfirmed, seatConfirmedFilter))
    }

    if (assessmentSubmittedFilter !== null) {
      conditions.push(eq(students.assessmentSubmitted, assessmentSubmittedFilter))
    }

    if (!includeDeleted) {
      conditions.push(isNull(students.deletedAt))
    }

    if (search) {
      const pattern = `%${search}%`
      conditions.push(
        or(
          ilike(students.name, pattern),
          ilike(students.email, pattern),
          ilike(students.phone, pattern)
        )
      )
    }

    if (updatedSinceParam) {
      const sinceDate = new Date(updatedSinceParam)
      if (isNaN(sinceDate.getTime())) {
        return NextResponse.json(
          { success: false, error: 'Invalid query parameter: updatedSince must be a valid ISO date.' },
          { status: 400, headers: NO_CACHE_HEADERS }
        )
      }
      conditions.push(gte(students.updatedAt, sinceDate))
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined

    const [[countRow], rows] = await Promise.all([
      db
        .select({ total: sql<number>`count(*)::int` })
        .from(students)
        .where(whereClause),
      db
        .select()
        .from(students)
        .where(whereClause)
        .orderBy(desc(students.createdAt))
        .limit(limit)
        .offset(offset),
    ])

    const totalCount = countRow?.total ?? rows.length
    const isTargetedStudentLookup = Boolean(idParam || uuidParam || emailParam || search)

    // Ensure all cohorts needed for grouping + live seat metrics are loaded
    if (matchedCohortRecords.length === 0 && rows.length > 0) {
      const cohortSlugsFromRows = Array.from(
        new Set(rows.map((r) => r.cohortSlug || r.cohort || 'cohort-1'))
      )
      matchedCohortRecords = await db
        .select()
        .from(cohorts)
        .where(inArray(cohorts.slug, cohortSlugsFromRows))
        .orderBy(asc(cohorts.startDate))
    } else if (!effectiveCohortStatusRaw && !explicitCohortSlugs && !isTargetedStudentLookup) {
      // cohort=all & no search: include all cohorts so empty cohorts also show cleanly
      matchedCohortRecords = await db
        .select()
        .from(cohorts)
        .orderBy(asc(cohorts.startDate))
    }

    const cohortsBySlug = new Map(matchedCohortRecords.map((c) => [c.slug, c]))
    const metricSlugs = Array.from(cohortsBySlug.keys())

    // Batch-fetch student relations + cohort-wide active student counts for live seat metrics
    let assessmentsByStudent = new Map<number, Array<typeof studentAssessments.$inferSelect>>()
    let activitiesByStudent = new Map<number, Array<typeof studentActivities.$inferSelect>>()
    let activeStudentsForMetrics: Array<
      Pick<
        typeof students.$inferSelect,
        'cohort' | 'cohortSlug' | 'status' | 'isVerified' | 'seatConfirmed' | 'deletedAt'
      >
    > = []

    const studentIds = rows.map((r) => r.id)

    const [
      allAssessments,
      allActivities,
      metricsStudents,
    ] = await Promise.all([
      studentIds.length > 0
        ? db
            .select()
            .from(studentAssessments)
            .where(inArray(studentAssessments.studentId, studentIds))
            .orderBy(desc(studentAssessments.submittedAt))
        : Promise.resolve([]),
      studentIds.length > 0
        ? db
            .select()
            .from(studentActivities)
            .where(inArray(studentActivities.studentId, studentIds))
            .orderBy(desc(studentActivities.createdAt))
        : Promise.resolve([]),
      metricSlugs.length > 0
        ? db
            .select({
              cohort: students.cohort,
              cohortSlug: students.cohortSlug,
              status: students.status,
              isVerified: students.isVerified,
              seatConfirmed: students.seatConfirmed,
              deletedAt: students.deletedAt,
            })
            .from(students)
            .where(
              and(
                isNull(students.deletedAt),
                or(
                  inArray(students.cohortSlug, metricSlugs),
                  inArray(students.cohort, metricSlugs)
                )
              )
            )
        : Promise.resolve([]),
    ])

    assessmentsByStudent = groupByKey(allAssessments, (a) => a.studentId)
    activitiesByStudent = groupByKey(allActivities, (act) => act.studentId, 20)
    activeStudentsForMetrics = metricsStudents

    const metricsMap = computeCohortMetricsMap(matchedCohortRecords, activeStudentsForMetrics)

    const baseUrl = (
      process.env.NEXT_PUBLIC_SERVER_URL ||
      process.env.NEXT_PUBLIC_APP_URL ||
      process.env.APP_URL ||
      'https://www.studioincubator.com'
    ).replace(/\/$/, '')

    // Format and group each student under its cohort
    const studentsByCohortSlug = new Map<string, Array<Record<string, unknown>>>()

    for (const row of rows) {
      const {
        passwordHash: _passwordHash,
        avatar: _avatar,
        utmSource: _utmSource,
        utmMedium: _utmMedium,
        utmCampaign: _utmCampaign,
        utmTerm: _utmTerm,
        utmContent: _utmContent,
        gclid: _gclid,
        gbraid: _gbraid,
        wbraid: _wbraid,
        adgroup: _adgroup,
        keyword: _keyword,
        firstTouchAttribution: _firstTouchAttribution,
        lastTouchAttribution: _lastTouchAttribution,
        checklistHardware: _checklistHardware,
        checklistTools: _checklistTools,
        checklistAttendance: _checklistAttendance,
        checklistIntegrity: _checklistIntegrity,
        checklistDiscoveryBooked: _checklistDiscoveryBooked,
        checklistSubmittedAt: _checklistSubmittedAt,
        deletedAt: _deletedAt,
        ...coreStudent
      } = row

      const studentAssessmentsList = assessmentsByStudent.get(row.id) || []
      const formattedAssessments = studentAssessmentsList.map(formatAssessment)
      const latestRawAssessment = studentAssessmentsList[0] || null
      const latestFormattedAssessment = formattedAssessments[0] || null
      const previousAttempts = formattedAssessments.slice(1).map((a) => ({
        id: a.id,
        attemptId: a.attemptId,
        status: a.status,
        routeTrack: a.routeTrack,
        routeLevel: a.routeLevel,
        totalAutoScore: a.totalAutoScore,
        videoPublicUrl: a.videoPublicUrl,
        submittedAt: a.submittedAt,
        minutesSpent: a.minutesSpent,
      }))

      const cohortKey = row.cohortSlug || row.cohort || 'cohort-1'
      const cohortRecord = cohortsBySlug.get(cohortKey) || null

      const normalizedNetPayableFee =
        row.netPayableFee && row.netPayableFee !== 168000 && (row.hasUiuxAddon || row.netPayableFee !== 148000)
          ? row.netPayableFee
          : computeNetPayableFee({
              credits: row.creditsEarned,
              scholarshipAmount: row.scholarshipAmount ?? 0,
              additionalDiscount: row.additionalDiscount ?? 0,
              hasUiuxAddon: Boolean(row.hasUiuxAddon),
              uiuxAddonFee: row.uiuxAddonFee ?? cohortRecord?.uiuxAddonFee ?? 20000,
              launchOfferFee: cohortRecord?.launchOfferFee,
            })

      const { badgeVariant: _badgeVariant, ...journeyPosition } = computeStudentJourneyPosition(
        row as unknown as StudentDetail,
        latestRawAssessment as unknown as StudentAssessmentSubmission | null,
        null
      )

      // Strip internal webhook/password blobs from eventData
      const recentActivities = (activitiesByStudent.get(row.id) || []).map((act) => ({
        id: act.id,
        eventType: act.eventType,
        title: act.title,
        message: act.message,
        createdAt: act.createdAt,
      }))

      const formattedStudent = {
        ...coreStudent,
        checklist: {
          hardware: Boolean(row.checklistHardware ?? row.checklist?.hardware),
          tools: Boolean(row.checklistTools ?? row.checklist?.tools),
          attendance: Boolean(row.checklistAttendance ?? row.checklist?.attendance),
          integrity: Boolean(row.checklistIntegrity ?? row.checklist?.integrity),
          discoveryBooked: Boolean(row.checklistDiscoveryBooked),
          submittedAt: row.checklistSubmittedAt,
        },
        netPayableFee: normalizedNetPayableFee,
        dossierUrl: `${baseUrl}/admin/students/${row.id}`,
        journeyPosition,
        assessmentsCount: formattedAssessments.length,
        latestAssessment: latestFormattedAssessment,
        ...(previousAttempts.length > 0 ? { previousAttempts } : {}),
        activitiesCount: recentActivities.length,
        recentActivities,
        ...(row.deletedAt ? { deletedAt: row.deletedAt } : {}),
      }

      const bucket = studentsByCohortSlug.get(cohortKey)
      if (bucket) {
        bucket.push(formattedStudent)
      } else {
        studentsByCohortSlug.set(cohortKey, [formattedStudent])
      }
    }

    // Build unified cohorts array with students nested inside each cohort
    const groupedCohorts: Array<Record<string, unknown>> = []
    const handledSlugs = new Set<string>()

    for (const c of matchedCohortRecords) {
      handledSlugs.add(c.slug)
      const cohortStudents = studentsByCohortSlug.get(c.slug) || []
      if (isTargetedStudentLookup && cohortStudents.length === 0) continue

      groupedCohorts.push({
        ...formatCohortDetails(c, metricsMap.get(c.slug)),
        studentsCount: cohortStudents.length,
        students: cohortStudents,
      })
    }

    // Include any fallback cohort slug found on students without a cohorts table row
    for (const [slug, cohortStudents] of studentsByCohortSlug.entries()) {
      if (handledSlugs.has(slug)) continue
      groupedCohorts.push({
        id: null,
        slug,
        name: slug,
        status: 'unknown',
        studentsCount: cohortStudents.length,
        students: cohortStudents,
      })
    }

    return NextResponse.json(
      {
        success: true,
        count: rows.length,
        cohortsCount: groupedCohorts.length,
        totalCount,
        cohorts: groupedCohorts,
      },
      { headers: NO_CACHE_HEADERS }
    )
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err)
    console.error('[API Students GET] Error:', err)
    return NextResponse.json(
      { success: false, error: errorMsg },
      { status: 500, headers: NO_CACHE_HEADERS }
    )
  }
}
