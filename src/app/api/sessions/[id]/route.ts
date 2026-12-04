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
 * GET /api/sessions/[id]
 *
 * Returns a single Saturday Readiness Session by ID with its nested bookings.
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

    const sortParam = (req.nextUrl.searchParams.get('sort') || 'desc').toLowerCase()
    const rawBookings = await db
      .select()
      .from(readinessBookings)
      .where(eq(readinessBookings.sessionId, sessionId))
      .orderBy(sortParam === 'asc' ? asc(readinessBookings.createdAt) : desc(readinessBookings.createdAt))

    const bookings = rawBookings.map((b) => {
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

    const activeCount = bookings.filter((b) => b.status !== 'cancelled').length
    const attendedCount = bookings.filter((b) => b.status === 'attended').length
    const maxCap = session.maxCapacity || 16

    return NextResponse.json(
      {
        success: true,
        session: {
          id: session.id,
          label: session.label,
          date: new Date(session.date).toISOString(),
          timeSlot: session.timeSlot,
          status: session.status,
          maxCapacity: maxCap,
          bookingsCount: activeCount,
          spotsRemaining: Math.max(0, maxCap - activeCount),
          attendedCount,
          notes: session.notes,
          bookings,
        },
      },
      { headers: NO_CACHE_HEADERS }
    )
  } catch (err: unknown) {
    console.error('[GET /api/sessions/[id]] Error:', err)
    return NextResponse.json(
      { success: false, error: err instanceof Error ? err.message : 'Internal server error' },
      { status: 500, headers: NO_CACHE_HEADERS }
    )
  }
}
