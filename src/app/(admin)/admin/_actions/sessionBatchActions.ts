'use server'

import { revalidatePath } from 'next/cache'
import { eq, and, ne, inArray } from 'drizzle-orm'
import { db } from '@/db'
import { readinessSessions, readinessBookings } from '@/db/schema'
import { ensureDatabaseSchema } from '@/db/autoMigrate'
import { sendOutboundEmail } from '@/lib/email/emailDispatcher'
import { fetchInternalCampusSettings } from '@/lib/settings/campusSettingsService'
import { getAdminSession } from '@/lib/adminAuth'
import type { SessionActionResult } from './sessionActions'

/**
 * Helper: Recalculate open/full status for a list of session IDs after bookings change.
 */
async function syncSessionsCapacityStatus(sessionIds: number[]) {
  const uniqueIds = Array.from(new Set(sessionIds.filter((id) => Number.isFinite(id) && id > 0)))
  for (const sessionId of uniqueIds) {
    const [session] = await db
      .select()
      .from(readinessSessions)
      .where(eq(readinessSessions.id, sessionId))
      .limit(1)

    if (!session || session.status === 'cancelled' || session.status === 'completed') {
      continue
    }

    const activeBookings = await db
      .select({ id: readinessBookings.id })
      .from(readinessBookings)
      .where(
        and(
          eq(readinessBookings.sessionId, sessionId),
          ne(readinessBookings.status, 'cancelled')
        )
      )

    if (activeBookings.length >= session.maxCapacity && session.status === 'open') {
      await db
        .update(readinessSessions)
        .set({ status: 'full' })
        .where(eq(readinessSessions.id, sessionId))
    } else if (activeBookings.length < session.maxCapacity && session.status === 'full') {
      await db
        .update(readinessSessions)
        .set({ status: 'open' })
        .where(eq(readinessSessions.id, sessionId))
    }
  }
}

/**
 * Batch mark multiple Saturday readiness bookings as attended or registered (no-show).
 */
export async function batchUpdateBookingAttendanceAction(
  bookingIds: number[],
  attended: boolean
): Promise<SessionActionResult & { updatedCount?: number }> {
  try {
    const session = await getAdminSession()
    if (!session) return { success: false, error: 'Unauthorized: Admin authentication required.' }
    await ensureDatabaseSchema()
    if (!bookingIds || bookingIds.length === 0) {
      return { success: false, error: 'No bookings selected' }
    }

    const updated = await db
      .update(readinessBookings)
      .set({ attended })
      .where(
        and(
          inArray(readinessBookings.id, bookingIds),
          ne(readinessBookings.status, 'cancelled')
        )
      )
      .returning({ id: readinessBookings.id })

    revalidatePath('/admin/readiness-sessions')
    revalidatePath('/admin')
    return { success: true, updatedCount: updated.length }
  } catch (err: unknown) {
    console.error('Error in batchUpdateBookingAttendanceAction:', err)
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Failed to update attendance in batch',
    }
  }
}

/**
 * Batch move / reschedule multiple bookings to another upcoming Saturday session date.
 */
export async function batchMoveBookingsToSessionAction(
  bookingIds: number[],
  targetSessionId: number,
  sendNotice: boolean = true
): Promise<SessionActionResult & { movedCount?: number; newSessionLabel?: string }> {
  try {
    const session = await getAdminSession()
    if (!session) return { success: false, error: 'Unauthorized: Admin authentication required.' }
    await ensureDatabaseSchema()
    if (!bookingIds || bookingIds.length === 0) {
      return { success: false, error: 'No bookings selected' }
    }

    const [targetSession] = await db
      .select()
      .from(readinessSessions)
      .where(eq(readinessSessions.id, targetSessionId))
      .limit(1)

    if (!targetSession) {
      return { success: false, error: 'Target session date not found' }
    }

    if (targetSession.status === 'cancelled') {
      return { success: false, error: 'Cannot move candidates to a cancelled/skipped session' }
    }

    const selectedBookings = await db
      .select()
      .from(readinessBookings)
      .where(inArray(readinessBookings.id, bookingIds))

    if (selectedBookings.length === 0) {
      return { success: false, error: 'Selected bookings were not found' }
    }

    const bookingsToMove = selectedBookings.filter((b) => b.sessionId !== targetSessionId)
    if (bookingsToMove.length === 0) {
      return { success: false, error: 'All selected candidates are already in this session date' }
    }

    const currentTargetBookings = await db
      .select({ id: readinessBookings.id })
      .from(readinessBookings)
      .where(
        and(
          eq(readinessBookings.sessionId, targetSessionId),
          ne(readinessBookings.status, 'cancelled')
        )
      )

    const remainingCapacity = Math.max(0, targetSession.maxCapacity - currentTargetBookings.length)
    if (bookingsToMove.length > remainingCapacity) {
      return {
        success: false,
        error: `Target session (${targetSession.label}) only has ${remainingCapacity} seat${remainingCapacity === 1 ? '' : 's'} remaining, but ${bookingsToMove.length} bookings need to move.`,
      }
    }

    const affectedSessionIds = [targetSessionId, ...bookingsToMove.map((b) => b.sessionId)]
    const moveIds = bookingsToMove.map((b) => b.id)

    await db
      .update(readinessBookings)
      .set({
        sessionId: targetSessionId,
        status: 'registered',
        cancellationReason: null,
        cancelledAt: null,
      })
      .where(inArray(readinessBookings.id, moveIds))

    await syncSessionsCapacityStatus(affectedSessionIds)

    if (sendNotice) {
      const settings = await fetchInternalCampusSettings().catch(() => null)
      const studioName = settings?.instituteLegalName || 'Studio Incubator'
      const campusVenue =
        settings?.campusLocation ||
        '101, Anushree Apartment, Ghole Road, opposite MJM Hospital Lane, above Hotel Namaskar, Shivajinagar, Pune 411005'
      const whatsappPhone = settings?.whatsappPhone || '+91 70305 08822'
      const deskPhone = settings?.deskPhone || '+91 70305 08811'
      const mapsLink =
        settings?.googleMapsUrl ||
        'https://www.google.com/maps/search/?api=1&query=Studio+Incubator+Ghole+Road+Shivajinagar+Pune'

      for (const booking of bookingsToMove) {
        if (!booking.email) continue
        try {
          const firstName = booking.name.split(' ')[0] || booking.name
          await sendOutboundEmail({
            to: booking.email,
            subject: `Rescheduled: Your Saturday Readiness Session is now on ${targetSession.label} — ${studioName}`,
            html: `<!doctype html><html><body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; color: #132855;">
<div style="background: #132855; color: #fffc6a; padding: 8px 16px; border-radius: 8px; font-weight: bold; display: inline-block; margin-bottom: 20px; font-size: 13px; letter-spacing: 0.5px;">${studioName.toUpperCase()} · RESCHEDULE NOTICE</div>
<h2>Hi ${firstName},</h2>
<p>Your Saturday In-Person Readiness Session spot has been rescheduled to an upcoming date:</p>

<div style="background: #fbf7d9; border: 1px solid #e8deb0; border-radius: 14px; padding: 20px; margin: 20px 0; color: #3d3a00;">
  <p style="margin: 0; font-size: 11px; text-transform: uppercase; font-weight: bold; letter-spacing: 1px;">New Session Date & Time</p>
  <h3 style="margin: 6px 0 10px; font-size: 18px; color: #132855;">${targetSession.label} · ${targetSession.timeSlot}</h3>
  <p style="margin: 0; font-size: 13px;"><strong>Venue:</strong> ${campusVenue}</p>
  <p style="margin: 6px 0 0; font-size: 13px;"><strong>Pass Code:</strong> <span style="font-family: monospace; background: #fffc6a; padding: 2px 6px; border-radius: 4px; font-weight: bold;">STUDIO-PASS-${booking.id}</span></p>
</div>

<p>If this new date does not suit your schedule, simply reply to this email or WhatsApp us at <strong>${whatsappPhone}</strong> to pick any alternative Saturday date.</p>

<p><a href="${mapsLink}" style="display: inline-block; background: #132855; color: #fffc6a; padding: 12px 24px; border-radius: 999px; text-decoration: none; font-weight: bold; font-size: 13px;">View Campus on Google Maps →</a></p>

<p style="font-size: 12px; color: #7f8699; margin-top: 32px;">${studioName} · Shivajinagar, Pune · Tel: ${deskPhone}</p>
</body></html>`,
            text: `Hi ${firstName}, your Saturday Readiness Session has been moved to ${targetSession.label} (${targetSession.timeSlot}) at ${campusVenue}. Questions? WhatsApp ${whatsappPhone}.`,
          })
        } catch (emailErr) {
          console.error('Failed to dispatch batch reschedule notice email:', booking.email, emailErr)
        }
      }
    }

    revalidatePath('/admin/readiness-sessions')
    revalidatePath('/book-a-session')
    return {
      success: true,
      movedCount: bookingsToMove.length,
      newSessionLabel: targetSession.label,
    }
  } catch (err: unknown) {
    console.error('Error in batchMoveBookingsToSessionAction:', err)
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Failed to move bookings in batch',
    }
  }
}

/**
 * Batch reject / cancel multiple bookings with a shared reason and optional email notice.
 */
export async function batchRejectBookingsAction(
  bookingIds: number[],
  reason: string,
  sendNotice: boolean = true
): Promise<SessionActionResult & { rejectedCount?: number }> {
  try {
    const session = await getAdminSession()
    if (!session) return { success: false, error: 'Unauthorized: Admin authentication required.' }
    await ensureDatabaseSchema()
    if (!bookingIds || bookingIds.length === 0) {
      return { success: false, error: 'No bookings selected' }
    }

    const activeBookings = await db
      .select()
      .from(readinessBookings)
      .where(
        and(
          inArray(readinessBookings.id, bookingIds),
          ne(readinessBookings.status, 'cancelled')
        )
      )

    if (activeBookings.length === 0) {
      return { success: false, error: 'No active bookings found in selection' }
    }

    const activeIds = activeBookings.map((b) => b.id)
    const affectedSessionIds = activeBookings.map((b) => b.sessionId)
    const cleanReason = reason.trim() || 'Session capacity reached'

    await db
      .update(readinessBookings)
      .set({
        status: 'cancelled',
        cancellationReason: cleanReason,
        cancelledAt: new Date(),
      })
      .where(inArray(readinessBookings.id, activeIds))

    await syncSessionsCapacityStatus(affectedSessionIds)

    if (sendNotice) {
      const settings = await fetchInternalCampusSettings().catch(() => null)
      const studioName = settings?.instituteLegalName || 'Studio Incubator'
      const whatsappPhone = settings?.whatsappPhone || '+91 70305 08822'
      const allSessions = await db.select().from(readinessSessions)
      const sessionMap = new Map(allSessions.map((s) => [s.id, s.label]))

      for (const booking of activeBookings) {
        if (!booking.email) continue
        try {
          const firstName = booking.name.split(' ')[0] || booking.name
          const sessionDateStr = sessionMap.get(booking.sessionId) || 'Saturday Readiness Session'

          await sendOutboundEmail({
            to: booking.email,
            subject: `Update regarding your ${sessionDateStr} booking — ${studioName}`,
            html: `<!doctype html><html><body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; color: #132855;">
<h2>Hi ${firstName},</h2>
<p>Thank you for your interest in the upcoming <strong>${sessionDateStr}</strong> at ${studioName}.</p>

<p>Due to high registration volume and strict studio workstation limits (16 attendees per batch), we are unable to accommodate your booking for this specific date.</p>

<div style="background: #f4f4f4; border-left: 4px solid #132855; padding: 14px 18px; margin: 20px 0; font-size: 13px;">
  <p style="margin: 0; font-weight: bold; color: #132855;">Reason / Note:</p>
  <p style="margin: 4px 0 0; color: #4d5670;">${cleanReason}</p>
</div>

<p><strong>Would you like to attend on another upcoming Saturday?</strong></p>
<p>We host sessions every Saturday. Simply reply to this email or send a quick WhatsApp message to our admissions desk at <strong>${whatsappPhone}</strong>, and our coordinator will gladly reserve a spot for you in an upcoming batch.</p>

<p style="font-size: 12px; color: #7f8699; margin-top: 32px;">${studioName} · Admissions & Academic Operations · Shivajinagar, Pune</p>
</body></html>`,
            text: `Hi ${firstName}, regarding your booking for ${sessionDateStr}: due to batch capacity limits, we could not confirm your spot for this date (${cleanReason}). To pick another Saturday, WhatsApp us at ${whatsappPhone}.`,
          })
        } catch (emailErr) {
          console.error('Failed to dispatch batch rejection notice email:', booking.email, emailErr)
        }
      }
    }

    revalidatePath('/admin/readiness-sessions')
    revalidatePath('/book-a-session')
    return { success: true, rejectedCount: activeBookings.length }
  } catch (err: unknown) {
    console.error('Error in batchRejectBookingsAction:', err)
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Failed to reject bookings in batch',
    }
  }
}

/**
 * Batch permanently delete multiple booking entries and recalculate affected session capacities.
 */
export async function batchDeleteBookingsAction(
  bookingIds: number[]
): Promise<SessionActionResult & { deletedCount?: number }> {
  try {
    const session = await getAdminSession()
    if (!session) return { success: false, error: 'Unauthorized: Admin authentication required.' }
    await ensureDatabaseSchema()
    if (!bookingIds || bookingIds.length === 0) {
      return { success: false, error: 'No bookings selected' }
    }

    const existing = await db
      .select({ id: readinessBookings.id, sessionId: readinessBookings.sessionId })
      .from(readinessBookings)
      .where(inArray(readinessBookings.id, bookingIds))

    if (existing.length === 0) {
      return { success: false, error: 'Selected booking entries were not found' }
    }

    const affectedSessionIds = existing.map((b) => b.sessionId)
    await db.delete(readinessBookings).where(inArray(readinessBookings.id, bookingIds))

    await syncSessionsCapacityStatus(affectedSessionIds)

    revalidatePath('/admin/readiness-sessions')
    revalidatePath('/book-a-session')
    revalidatePath('/admin')
    return { success: true, deletedCount: existing.length }
  } catch (err: unknown) {
    console.error('Error in batchDeleteBookingsAction:', err)
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Failed to delete bookings in batch',
    }
  }
}
