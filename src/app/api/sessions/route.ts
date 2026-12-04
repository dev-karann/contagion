import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/db'
import { readinessSessions, readinessBookings } from '@/db/schema'
import { asc, desc } from 'drizzle-orm'
import { ensureDatabaseSchema } from '@/db/autoMigrate'
import { verifySessionApiAuth } from '@/lib/apiKeyAuth'

export const dynamic = 'force-dynamic'

const NO_CACHE_HEADERS = {
  'X-Robots-Tag': 'noindex, nofollow, noarchive',
  'Cache-Control': 'no-store, no-cache, must-revalidate',
}

/**
 * GET /api/sessions
 *
 * External Automation & Admin REST GET Endpoint returning Saturday Readiness Sessions
 * with nested bookings and flat bookings array.
 * Strictly GET-only (parity with /api/students and /api/forms/submissions).
 * Requires active Admin session OR API key with `sessions:read` scope.
 */
export async function GET(req: NextRequest) {
  try {
    const auth = await verifySessionApiAuth(req)
    if (!auth.authorized) {
      return NextResponse.json(
        {
          success: false,
          error: auth.error || 'Unauthorized: Valid API authorization key or admin session required.',
        },
        { status: 401, headers: NO_CACHE_HEADERS }
      )
    }

    await ensureDatabaseSchema()

    const searchParams = req.nextUrl.searchParams
    const sessionParam = searchParams.get('session') || searchParams.get('sessionId')
    const sessionStatusParam = searchParams.get('sessionStatus')
    const bookingStatusParam = searchParams.get('status') || searchParams.get('bookingStatus')
    const searchParam = searchParams.get('search')?.trim().toLowerCase()
    const emailParam = searchParams.get('email')?.trim().toLowerCase()
    const phoneParam = searchParams.get('phone')?.trim()
    const sinceParam = searchParams.get('since') || searchParams.get('from')
    const untilParam = searchParams.get('until') || searchParams.get('to')
    const sortParam = (searchParams.get('sort') || 'desc').toLowerCase()

    const limit = Math.min(Math.max(parseInt(searchParams.get('limit') || '50', 10) || 50, 1), 200)
    const offset = Math.max(parseInt(searchParams.get('offset') || '0', 10) || 0, 0)

    const sinceDate = sinceParam ? new Date(sinceParam) : null
    const untilDate = untilParam ? new Date(untilParam) : null
    const validSince = sinceDate && !isNaN(sinceDate.getTime()) ? sinceDate : null
    const validUntil = untilDate && !isNaN(untilDate.getTime()) ? untilDate : null

    // 1. Fetch all sessions ordered by date asc
    const allSessions = await db
      .select()
      .from(readinessSessions)
      .orderBy(asc(readinessSessions.date))

    // 2. Fetch all bookings ordered by createdAt
    const allBookings = await db
      .select()
      .from(readinessBookings)
      .orderBy(sortParam === 'asc' ? asc(readinessBookings.createdAt) : desc(readinessBookings.createdAt))

    const sessionMap = new Map(allSessions.map((s) => [s.id, s]))

    // Parse filters
    const filterSessionIds =
      sessionParam && sessionParam !== 'all'
        ? new Set(
            sessionParam
              .split(',')
              .map((v) => parseInt(v.trim(), 10))
              .filter((n) => !isNaN(n))
          )
        : null

    const filterSessionStatuses =
      sessionStatusParam && sessionStatusParam !== 'all'
        ? new Set(
            sessionStatusParam
              .split(',')
              .map((v) => v.trim().toLowerCase())
              .filter(Boolean)
          )
        : null

    const filterBookingStatuses =
      bookingStatusParam && bookingStatusParam !== 'all'
        ? new Set(
            bookingStatusParam
              .split(',')
              .map((v) => v.trim().toLowerCase())
              .filter(Boolean)
          )
        : null

    // Normalize bookings and apply filters
    const normalizedBookings = allBookings.map((b) => {
      const s = sessionMap.get(b.sessionId)
      const effectiveStatus =
        b.status === 'cancelled'
          ? 'cancelled'
          : b.attended
          ? 'attended'
          : 'registered'

      return {
        id: b.id,
        sessionId: b.sessionId,
        sessionLabel: s?.label || `Session #${b.sessionId}`,
        sessionDate: s?.date ? new Date(s.date).toISOString() : null,
        sessionTimeSlot: s?.timeSlot || null,
        name: b.name,
        email: b.email,
        phone: b.phone,
        background: b.background,
        status: effectiveStatus,
        attended: b.attended,
        passSent: b.passSent,
        convertedToStudent: b.convertedToStudent,
        cancellationReason: b.cancellationReason ?? null,
        cancelledAt: b.cancelledAt ? new Date(b.cancelledAt).toISOString() : null,
        createdAt: new Date(b.createdAt).toISOString(),
      }
    })

    const filteredBookings = normalizedBookings.filter((b) => {
      const s = sessionMap.get(b.sessionId)
      if (filterSessionIds && !filterSessionIds.has(b.sessionId)) return false
      if (filterSessionStatuses && (!s || !filterSessionStatuses.has(s.status.toLowerCase()))) return false
      if (filterBookingStatuses && !filterBookingStatuses.has(b.status)) return false
      if (emailParam && !b.email.toLowerCase().includes(emailParam)) return false
      if (phoneParam) {
        const cleanTarget = b.phone.replace(/\D/g, '')
        const cleanQuery = phoneParam.replace(/\D/g, '')
        if (!b.phone.includes(phoneParam) && (!cleanQuery || !cleanTarget.includes(cleanQuery))) {
          return false
        }
      }
      if (searchParam) {
        const haystack = `${b.name} ${b.email} ${b.phone} ${b.background || ''} ${b.sessionLabel}`.toLowerCase()
        if (!haystack.includes(searchParam)) return false
      }
      if (validSince && new Date(b.createdAt) < validSince) return false
      if (validUntil && new Date(b.createdAt) > validUntil) return false
      return true
    })

    const total = filteredBookings.length
    const paginatedBookings = filteredBookings.slice(offset, offset + limit)

    // Group active counts by session (from allBookings for accurate capacity reporting)
    const activeCountBySession: Record<number, number> = {}
    const attendedCountBySession: Record<number, number> = {}
    for (const b of allBookings) {
      if (b.status !== 'cancelled') {
        activeCountBySession[b.sessionId] = (activeCountBySession[b.sessionId] || 0) + 1
        if (b.attended) {
          attendedCountBySession[b.sessionId] = (attendedCountBySession[b.sessionId] || 0) + 1
        }
      }
    }

    // Group paginated bookings into sessions
    const bookingsBySession = new Map<number, typeof paginatedBookings>()
    for (const b of paginatedBookings) {
      const list = bookingsBySession.get(b.sessionId) || []
      list.push(b)
      bookingsBySession.set(b.sessionId, list)
    }

    const filteredSessions = allSessions
      .filter((s) => {
        if (filterSessionIds && !filterSessionIds.has(s.id)) return false
        if (filterSessionStatuses && !filterSessionStatuses.has(s.status.toLowerCase())) return false
        return true
      })
      .map((s) => {
        const activeCount = activeCountBySession[s.id] || 0
        const maxCap = s.maxCapacity || 16
        const nested = bookingsBySession.get(s.id) || []
        return {
          id: s.id,
          label: s.label,
          date: new Date(s.date).toISOString(),
          timeSlot: s.timeSlot,
          status: s.status,
          maxCapacity: maxCap,
          bookingsCount: activeCount,
          spotsRemaining: Math.max(0, maxCap - activeCount),
          attendedCount: attendedCountBySession[s.id] || 0,
          notes: s.notes,
          bookings: nested,
        }
      })

    // Summary stats
    const byStatus: Record<string, number> = { registered: 0, attended: 0, cancelled: 0 }
    for (const b of filteredBookings) {
      byStatus[b.status] = (byStatus[b.status] || 0) + 1
    }

    return NextResponse.json(
      {
        success: true,
        count: paginatedBookings.length,
        total,
        sessionsCount: filteredSessions.length,
        limit,
        offset,
        summary: {
          totalSessions: filteredSessions.length,
          openSessions: filteredSessions.filter((s) => s.status === 'open').length,
          fullSessions: filteredSessions.filter((s) => s.status === 'full').length,
          totalBookings: total,
          totalAttended: byStatus.attended || 0,
          totalCancelled: byStatus.cancelled || 0,
          byStatus,
        },
        sessions: filteredSessions,
      },
      { headers: NO_CACHE_HEADERS }
    )
  } catch (err: unknown) {
    console.error('[GET /api/sessions] Error:', err)
    return NextResponse.json(
      { success: false, error: err instanceof Error ? err.message : 'Internal server error' },
      { status: 500, headers: NO_CACHE_HEADERS }
    )
  }
}
