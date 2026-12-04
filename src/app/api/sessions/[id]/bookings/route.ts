import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/db'
import { readinessSessions, readinessBookings } from '@/db/schema'
import { eq, desc, asc } from 'drizzle-orm'
import { ensureDatabaseSchema } from '@/db/autoMigrate'
import { verifySessionApiAuth } from '@/lib/apiKeyAuth'

export const dynamic = 'force-dynamic'

const NO_CACHE_HEADERS = {
  'X-Robots-Tag': 'noindex, nofollow, noarchive',
  'Cache-Control': 'no-store, no-cache, must-revalidate',
}

/**
 * GET /api/sessions/[id]/bookings
 *
 * Returns attendee bookings for a specific Saturday Readiness Session ID.
 * Supports filtering by status, email, phone, search, limit, offset, and sort.
 */
export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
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

    const { id } = await context.params
    const sessionId = parseInt(id, 10)
    if (isNaN(sessionId) || sessionId <= 0) {
      return NextResponse.json(
        { success: false, error: 'Invalid session ID parameter.' },
        { status: 400, headers: NO_CACHE_HEADERS }
      )
    }

    const [session] = await db
      .select()
      .from(readinessSessions)
      .where(eq(readinessSessions.id, sessionId))
      .limit(1)

    if (!session) {
      return NextResponse.json(
        { success: false, error: `Saturday session #${sessionId} not found.` },
        { status: 404, headers: NO_CACHE_HEADERS }
      )
    }

    const searchParams = req.nextUrl.searchParams
    const statusParam = searchParams.get('status') || searchParams.get('bookingStatus')
    const searchParam = searchParams.get('search')?.trim().toLowerCase()
    const emailParam = searchParams.get('email')?.trim().toLowerCase()
    const phoneParam = searchParams.get('phone')?.trim()
    const sortParam = (searchParams.get('sort') || 'desc').toLowerCase()

    const limit = Math.min(Math.max(parseInt(searchParams.get('limit') || '50', 10) || 50, 1), 200)
    const offset = Math.max(parseInt(searchParams.get('offset') || '0', 10) || 0, 0)

    const rawBookings = await db
      .select()
      .from(readinessBookings)
      .where(eq(readinessBookings.sessionId, sessionId))
      .orderBy(sortParam === 'asc' ? asc(readinessBookings.createdAt) : desc(readinessBookings.createdAt))

    const filterStatuses =
      statusParam && statusParam !== 'all'
        ? new Set(
            statusParam
              .split(',')
              .map((v) => v.trim().toLowerCase())
              .filter(Boolean)
          )
        : null

    const filtered = rawBookings
      .map((b) => {
        const effectiveStatus =
          b.status === 'cancelled'
            ? 'cancelled'
            : b.attended
            ? 'attended'
            : 'registered'

        return {
          id: b.id,
          sessionId: b.sessionId,
          sessionLabel: session.label,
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
      .filter((b) => {
        if (filterStatuses && !filterStatuses.has(b.status)) return false
        if (emailParam && !b.email.toLowerCase().includes(emailParam)) return false
        if (phoneParam) {
          const cleanTarget = b.phone.replace(/\D/g, '')
          const cleanQuery = phoneParam.replace(/\D/g, '')
          if (!b.phone.includes(phoneParam) && (!cleanQuery || !cleanTarget.includes(cleanQuery))) {
            return false
          }
        }
        if (searchParam) {
          const haystack = `${b.name} ${b.email} ${b.phone} ${b.background || ''}`.toLowerCase()
          if (!haystack.includes(searchParam)) return false
        }
        return true
      })

    const total = filtered.length
    const paginated = filtered.slice(offset, offset + limit)

    return NextResponse.json(
      {
        success: true,
        session: {
          id: session.id,
          label: session.label,
          date: new Date(session.date).toISOString(),
          timeSlot: session.timeSlot,
          status: session.status,
          maxCapacity: session.maxCapacity,
        },
        count: paginated.length,
        total,
        limit,
        offset,
        bookings: paginated,
      },
      { headers: NO_CACHE_HEADERS }
    )
  } catch (err: unknown) {
    console.error('[GET /api/sessions/[id]/bookings] Error:', err)
    return NextResponse.json(
      { success: false, error: err instanceof Error ? err.message : 'Internal server error' },
      { status: 500, headers: NO_CACHE_HEADERS }
    )
  }
}
