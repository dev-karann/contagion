import { and, eq, ne } from 'drizzle-orm'
import { db } from '@/db'
import { readinessBookings, readinessSessions, students } from '@/db/schema'
import {
  findActiveDuplicateBooking,
  formatDuplicateBookingError,
  isSessionDateInPast,
  normalizeEmailForBooking,
} from './bookingRules'

export interface AtomicCreateBookingParams {
  sessionId: number
  name: string
  phone: string
  email: string
  background?: string | null
  audience: 'public' | 'admin'
}

export type AtomicCreateBookingResult =
  | {
      ok: true
      bookingId: number
      session: typeof readinessSessions.$inferSelect
    }
  | {
      ok: false
      error: string
      duplicate?: boolean
      full?: boolean
    }

/**
 * Atomically validates session status, active duplicate email/phone bookings, and remaining seats
 * inside a row-locked transaction before creating a Saturday readiness booking.
 */
export async function atomicCreateSessionBooking(
  params: AtomicCreateBookingParams
): Promise<AtomicCreateBookingResult> {
  const result = await db.transaction<AtomicCreateBookingResult>(async (tx) => {
    const [session] = await tx
      .select()
      .from(readinessSessions)
      .where(eq(readinessSessions.id, params.sessionId))
      .for('update')
      .limit(1)

    if (!session) {
      return {
        ok: false,
        error: 'The selected Saturday Readiness Session could not be found.',
      }
    }

    if (session.status === 'cancelled' || session.status === 'completed') {
      return {
        ok: false,
        error: `The session on ${session.label} is no longer open for registration. Please select an upcoming date.`,
      }
    }

    if (params.audience === 'public' && isSessionDateInPast(session.date)) {
      return {
        ok: false,
        error: `The session on ${session.label} has already passed. Please select an upcoming Saturday date.`,
      }
    }

    const activeBookings = await tx
      .select({
        id: readinessBookings.id,
        email: readinessBookings.email,
        phone: readinessBookings.phone,
        status: readinessBookings.status,
      })
      .from(readinessBookings)
      .where(
        and(
          eq(readinessBookings.sessionId, params.sessionId),
          ne(readinessBookings.status, 'cancelled')
        )
      )

    const duplicate = findActiveDuplicateBooking(activeBookings, {
      email: params.email,
      phone: params.phone,
    })

    if (duplicate) {
      return {
        ok: false,
        duplicate: true,
        error: formatDuplicateBookingError(session.label, params.audience, duplicate),
      }
    }

    if (session.status === 'full' || activeBookings.length >= session.maxCapacity) {
      if (session.status !== 'full') {
        await tx
          .update(readinessSessions)
          .set({ status: 'full' })
          .where(eq(readinessSessions.id, params.sessionId))
      }
      return {
        ok: false,
        full: true,
        error: `All spots for ${session.label} are currently filled (${session.maxCapacity}/${session.maxCapacity} seats taken). Please select another upcoming Saturday date or contact our admissions desk.`,
      }
    }

    const [inserted] = await tx
      .insert(readinessBookings)
      .values({
        sessionId: params.sessionId,
        name: params.name.trim(),
        phone: params.phone.trim(),
        email: params.email.trim(),
        background: params.background ?? null,
        attended: false,
        convertedToStudent: false,
        passSent: false,
        status: 'registered',
      })
      .returning({ id: readinessBookings.id })

    if (!inserted?.id) {
      return {
        ok: false,
        error: 'Failed to create readiness session booking record.',
      }
    }

    if (activeBookings.length + 1 >= session.maxCapacity && session.status === 'open') {
      await tx
        .update(readinessSessions)
        .set({ status: 'full' })
        .where(eq(readinessSessions.id, params.sessionId))
    }

    return {
      ok: true,
      bookingId: inserted.id,
      session,
    }
  })

  if (result.ok) {
    const cleanEmail = normalizeEmailForBooking(params.email)
    if (cleanEmail) {
      try {
        const [matchedStudent] = await db
          .select({
            id: students.id,
            checklistDiscoveryBooked: students.checklistDiscoveryBooked,
          })
          .from(students)
          .where(eq(students.email, cleanEmail))
          .limit(1)

        if (matchedStudent && !matchedStudent.checklistDiscoveryBooked) {
          await db
            .update(students)
            .set({
              checklistDiscoveryBooked: true,
              updatedAt: new Date(),
            })
            .where(eq(students.id, matchedStudent.id))
        }
      } catch (syncErr) {
        console.error('Failed to sync readiness booking to applicant profile:', syncErr)
      }
    }
  }

  return result
}
