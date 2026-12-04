'use server'

import { revalidatePath } from 'next/cache'
import { eq, and, ne, gt, gte, asc } from 'drizzle-orm'
import { getTodayStartIst } from '@/lib/sessions/bookingRules'
import { db } from '@/db'
import { readinessSessions, readinessBookings } from '@/db/schema'
import { ensureDatabaseSchema } from '@/db/autoMigrate'
import { sendOutboundEmail } from '@/lib/email/emailDispatcher'
import { sendCampusPassInternal } from '@/lib/sessions/campusPassService'
import { fetchInternalCampusSettings } from '@/lib/settings/campusSettingsService'
import { getAdminSession } from '@/lib/adminAuth'
import { atomicCreateSessionBooking } from '@/lib/sessions/bookingValidation'
import {
  findActiveDuplicateBooking,
  formatDuplicateBookingError,
} from '@/lib/sessions/bookingRules'

export type SessionStatus = 'open' | 'full' | 'completed' | 'cancelled'

export interface SessionActionResult {
  success: boolean
  error?: string
  id?: number
}

export async function toggleSessionStatusAction(
  sessionId: number,
  targetStatus?: SessionStatus
): Promise<SessionActionResult> {
  try {
    const session = await getAdminSession()
    if (!session) return { success: false, error: 'Unauthorized: Admin authentication required.' }

    const [current] = await db
      .select({ status: readinessSessions.status })
      .from(readinessSessions)
      .where(eq(readinessSessions.id, sessionId))
      .limit(1)

    if (!current) {
      return { success: false, error: 'Session not found' }
    }

    const nextStatus: SessionStatus =
      targetStatus ?? (current.status === 'open' ? 'full' : 'open')

    await db
      .update(readinessSessions)
      .set({ status: nextStatus })
      .where(eq(readinessSessions.id, sessionId))

    revalidatePath('/admin/readiness-sessions')
    return { success: true, id: sessionId }
  } catch (err: unknown) {
    console.error('Error in toggleSessionStatusAction:', err)
    return { success: false, error: err instanceof Error ? err.message : 'Failed to toggle status' }
  }
}

export async function skipSessionDateAction(
  sessionId: number,
  moveAttendeesToNext: boolean = true
): Promise<SessionActionResult & { movedCount?: number; nextSessionLabel?: string }> {
  try {
    const session = await getAdminSession()
    if (!session) return { success: false, error: 'Unauthorized: Admin authentication required.' }

    await ensureDatabaseSchema()
    const [current] = await db
      .select()
      .from(readinessSessions)
      .where(eq(readinessSessions.id, sessionId))
      .limit(1)

    if (!current) {
      return { success: false, error: 'Session not found' }
    }

    let movedCount = 0
    let nextSessionLabel: string | undefined

    if (moveAttendeesToNext) {
      // Find the next available open upcoming session
      const upcomingOpen = await db
        .select()
        .from(readinessSessions)
        .where(
          and(
            ne(readinessSessions.id, sessionId),
            eq(readinessSessions.status, 'open'),
            gt(readinessSessions.date, current.date)
          )
        )
        .orderBy(asc(readinessSessions.date))
        .limit(1)

      const targetNext =
        upcomingOpen[0] ||
        (
          await db
            .select()
            .from(readinessSessions)
            .where(
              and(
                ne(readinessSessions.id, sessionId),
                eq(readinessSessions.status, 'open'),
                gte(readinessSessions.date, getTodayStartIst())
              )
            )
            .orderBy(asc(readinessSessions.date))
            .limit(1)
        )[0]

      if (targetNext) {
        nextSessionLabel = targetNext.label
        const attendees = await db
          .select()
          .from(readinessBookings)
          .where(eq(readinessBookings.sessionId, sessionId))

        if (attendees.length > 0) {
          await db
            .update(readinessBookings)
            .set({ sessionId: targetNext.id })
            .where(eq(readinessBookings.sessionId, sessionId))

          movedCount = attendees.length

          const settings = await fetchInternalCampusSettings().catch(() => null)
          const studioName = settings?.instituteLegalName || 'Studio Incubator'
          const campusVenue = settings?.campusLocation || '101, Anushree Apartment, Ghole Road, opposite MJM Hospital Lane, above Hotel Namaskar, Shivajinagar, Pune 411005'
          const whatsappPhone = settings?.whatsappPhone || '+91 70305 08822'

          // Send courtesy email to attendees about rescheduled batch
          for (const attendee of attendees) {
            try {
              const firstName = attendee.name.split(' ')[0] || attendee.name
              await sendOutboundEmail({
                to: attendee.email,
                subject: `Rescheduled: Your Saturday Readiness Session is now on ${targetNext.label} — ${studioName}`,
                html: `<!doctype html><html><body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; color: #132855;">
<h2>Hi ${firstName},</h2>
<p>Due to studio schedule changes, the session on <strong>${current.label}</strong> has been rescheduled.</p>
<div style="background: #fbf7d9; padding: 18px; border-radius: 14px; margin: 20px 0; color: #3d3a00;">
  <p style="margin: 0; font-size: 15px; font-weight: bold;">Your spot has been automatically moved to:</p>
  <p style="margin: 6px 0 0; font-size: 16px;"><strong>${targetNext.label}</strong> · ${targetNext.timeSlot}</p>
</div>
<p><strong>Venue:</strong> ${campusVenue}</p>
<p>If this new date does not work for you, simply reply to this email or WhatsApp our desk at ${whatsappPhone} to choose any alternative date.</p>
</body></html>`,
                text: `Hi ${firstName}, your Saturday Readiness Session has been automatically rescheduled to ${targetNext.label} at ${targetNext.timeSlot}. Venue: ${campusVenue}. Questions? WhatsApp ${whatsappPhone}.`,
              })
            } catch (err) {
              console.error('Failed to dispatch reschedule notice to attendee:', attendee.email, err)
            }
          }
        }
      }
    }

    // Update session status to cancelled (skipped)
    await db
      .update(readinessSessions)
      .set({ status: 'cancelled' })
      .where(eq(readinessSessions.id, sessionId))

    revalidatePath('/admin/readiness-sessions')
    return { success: true, id: sessionId, movedCount, nextSessionLabel }
  } catch (err: unknown) {
    console.error('Error in skipSessionDateAction:', err)
    return { success: false, error: err instanceof Error ? err.message : 'Failed to skip session' }
  }
}

export async function restoreSessionDateAction(sessionId: number): Promise<SessionActionResult> {
  return toggleSessionStatusAction(sessionId, 'open')
}

export async function createReadinessSessionAction(formData: FormData): Promise<SessionActionResult> {
  try {
    const session = await getAdminSession()
    if (!session) return { success: false, error: 'Unauthorized: Admin authentication required.' }

    const dateRaw = String(formData.get('date') || '').trim()
    const labelRaw = String(formData.get('label') || '').trim()
    const timeSlot = String(formData.get('timeSlot') || '10:30 AM – 12:30 PM').trim()
    const maxCapacity = parseInt(String(formData.get('maxCapacity') || '16'), 10) || 16
    const status = (formData.get('status') as SessionStatus) || 'open'
    const notes = String(formData.get('notes') || '').trim() || null

    if (!dateRaw) {
      return { success: false, error: 'Session date is required' }
    }

    const date = new Date(dateRaw)
    if (isNaN(date.getTime())) {
      return { success: false, error: 'Invalid date value provided' }
    }

    // Auto-generate label if not specified, e.g. "Sat 19 Dec 2026"
    const label =
      labelRaw ||
      date.toLocaleDateString('en-GB', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })

    const [inserted] = await db
      .insert(readinessSessions)
      .values({
        date,
        label,
        timeSlot,
        maxCapacity,
        status,
        notes,
      })
      .returning({ id: readinessSessions.id })

    revalidatePath('/admin/readiness-sessions')
    return { success: true, id: inserted?.id }
  } catch (err: unknown) {
    console.error('Error in createReadinessSessionAction:', err)
    return { success: false, error: err instanceof Error ? err.message : 'Failed to add session' }
  }
}

export async function updateReadinessSessionAction(
  sessionId: number,
  data: {
    date?: string
    label?: string
    timeSlot?: string
    maxCapacity?: number
    notes?: string | null
  }
): Promise<SessionActionResult> {
  try {
    const session = await getAdminSession()
    if (!session) return { success: false, error: 'Unauthorized: Admin authentication required.' }

    const [current] = await db
      .select()
      .from(readinessSessions)
      .where(eq(readinessSessions.id, sessionId))
      .limit(1)

    if (!current) {
      return { success: false, error: 'Session not found' }
    }

    const updates: Record<string, unknown> = {}

    if (data.date !== undefined) {
      const parsed = new Date(data.date)
      if (isNaN(parsed.getTime())) {
        return { success: false, error: 'Invalid date value' }
      }
      updates.date = parsed

      // Auto-regenerate label from new date if label is not explicitly provided
      if (!data.label) {
        updates.label = parsed.toLocaleDateString('en-GB', {
          weekday: 'short',
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        })
      }
    }

    if (data.label !== undefined) {
      updates.label = data.label.trim()
    }
    if (data.timeSlot !== undefined) {
      updates.timeSlot = data.timeSlot.trim()
    }
    if (data.maxCapacity !== undefined && data.maxCapacity > 0) {
      updates.maxCapacity = data.maxCapacity
    }
    if (data.notes !== undefined) {
      updates.notes = data.notes?.trim() || null
    }

    if (Object.keys(updates).length === 0) {
      return { success: true, id: sessionId }
    }

    await db
      .update(readinessSessions)
      .set(updates)
      .where(eq(readinessSessions.id, sessionId))

    revalidatePath('/admin/readiness-sessions')
    revalidatePath('/book-a-session')
    return { success: true, id: sessionId }
  } catch (err: unknown) {
    console.error('Error in updateReadinessSessionAction:', err)
    return { success: false, error: err instanceof Error ? err.message : 'Failed to update session' }
  }
}

export async function updateBookingAttendanceAction(
  bookingId: number,
  attended: boolean
): Promise<SessionActionResult> {
  try {
    const session = await getAdminSession()
    if (!session) return { success: false, error: 'Unauthorized: Admin authentication required.' }

    await db
      .update(readinessBookings)
      .set({ attended })
      .where(eq(readinessBookings.id, bookingId))

    revalidatePath('/admin/readiness-sessions')
    return { success: true, id: bookingId }
  } catch (err: unknown) {
    console.error('Error in updateBookingAttendanceAction:', err)
    return { success: false, error: err instanceof Error ? err.message : 'Failed to update attendance' }
  }
}

export async function sendCampusPassAction(bookingId: number): Promise<SessionActionResult> {
  const session = await getAdminSession()
  if (!session) return { success: false, error: 'Unauthorized: Admin authentication required.' }
  return sendCampusPassInternal(bookingId)
}

export async function createBookingAction(formData: FormData): Promise<SessionActionResult> {
  try {
    const adminSession = await getAdminSession()
    if (!adminSession) return { success: false, error: 'Unauthorized: Admin authentication required.' }
    await ensureDatabaseSchema()
    const sessionId = parseInt(String(formData.get('sessionId') || ''), 10)
    const name = String(formData.get('name') || '').trim()
    const phone = String(formData.get('phone') || '').trim()
    const email = String(formData.get('email') || '').trim()
    const background = String(formData.get('background') || '').trim() || null
    const sendEmail = formData.get('sendEmail') !== 'false'

    if (!sessionId || isNaN(sessionId)) {
      return { success: false, error: 'Please select a session date' }
    }

    if (!name || !phone || !email) {
      return { success: false, error: 'Name, phone, and email are required' }
    }

    const bookingResult = await atomicCreateSessionBooking({
      sessionId,
      name,
      phone,
      email,
      background,
      audience: 'admin',
    })

    if (!bookingResult.ok) {
      return { success: false, error: bookingResult.error }
    }

    // Automatically send confirmation campus pass email to the candidate, same as public booking form
    if (sendEmail) {
      try {
        await sendCampusPassInternal(bookingResult.bookingId)
      } catch (emailErr) {
        console.error('Failed to dispatch campus pass email on manual registration:', emailErr)
      }
    }

    revalidatePath('/admin/readiness-sessions')
    revalidatePath('/book-a-session')
    return { success: true, id: bookingResult.bookingId }
  } catch (err: unknown) {
    console.error('Error in createBookingAction:', err)
    return { success: false, error: err instanceof Error ? err.message : 'Failed to create booking' }
  }
}

/**
 * Automate auto-archive for past sessions: updates any past session date to 'completed'
 */
export async function autoArchivePastSessionsAction(): Promise<{
  success: boolean
  archivedCount: number
  error?: string
}> {
  try {
    const session = await getAdminSession()
    if (!session) return { success: false, archivedCount: 0, error: 'Unauthorized: Admin authentication required.' }
    await ensureDatabaseSchema()
    const now = new Date()
    const allSessions = await db.select().from(readinessSessions)
    let archived = 0

    for (const s of allSessions) {
      if (new Date(s.date) < now && s.status === 'open') {
        await db
          .update(readinessSessions)
          .set({ status: 'completed' })
          .where(eq(readinessSessions.id, s.id))
        archived++
      }
    }

    revalidatePath('/admin/readiness-sessions')
    return { success: true, archivedCount: archived }
  } catch (err: unknown) {
    return {
      success: false,
      archivedCount: 0,
      error: err instanceof Error ? err.message : 'Failed to archive past sessions',
    }
  }
}

/**
 * Automate auto-sync attendance to candidate applicant gates:
 * If an attendee who attended is in the students table, automatically passes Gate 5 (Readiness / In-Person Visit)
 */
export async function autoSyncAttendanceToGatesAction(): Promise<{
  success: boolean
  syncedCount: number
  error?: string
}> {
  try {
    const session = await getAdminSession()
    if (!session) return { success: false, syncedCount: 0, error: 'Unauthorized: Admin authentication required.' }
    await ensureDatabaseSchema()
    const { students } = await import('@/db/schema')
    const attendedBookings = await db
      .select()
      .from(readinessBookings)
      .where(eq(readinessBookings.attended, true))

    let count = 0
    for (const b of attendedBookings) {
      if (!b.email) continue
      const [student] = await db
        .select()
        .from(students)
        .where(eq(students.email, b.email.toLowerCase().trim()))
        .limit(1)

      if (student && !student.gatesProgress?.gate5_readiness) {
        const nextGates = {
          ...(student.gatesProgress || {}),
          gate5_readiness: true,
        }
        await db
          .update(students)
          .set({ gatesProgress: nextGates })
          .where(eq(students.id, student.id))
        count++
      }
    }

    revalidatePath('/admin/readiness-sessions')
    revalidatePath('/admin/students')
    return { success: true, syncedCount: count }
  } catch (err: unknown) {
    return {
      success: false,
      syncedCount: 0,
      error: err instanceof Error ? err.message : 'Failed to sync gates',
    }
  }
}

/**
 * Permanently delete a Saturday readiness session booking entry.
 * Recalculates session capacity and restores 'open' status if previously marked 'full'.
 */
export async function deleteBookingEntryAction(bookingId: number): Promise<SessionActionResult> {
  try {
    const adminSession = await getAdminSession()
    if (!adminSession) return { success: false, error: 'Unauthorized: Admin authentication required.' }
    await ensureDatabaseSchema()

    const [existing] = await db
      .select({
        id: readinessBookings.id,
        sessionId: readinessBookings.sessionId,
        name: readinessBookings.name,
        email: readinessBookings.email,
      })
      .from(readinessBookings)
      .where(eq(readinessBookings.id, bookingId))
      .limit(1)

    if (!existing) {
      return { success: false, error: 'Booking entry not found or already removed' }
    }

    await db
      .delete(readinessBookings)
      .where(eq(readinessBookings.id, bookingId))

    // Reopen session if it was marked 'full' and now has available capacity
    if (existing.sessionId) {
      const [session] = await db
        .select()
        .from(readinessSessions)
        .where(eq(readinessSessions.id, existing.sessionId))
        .limit(1)

      if (session && session.status === 'full') {
        const remainingBookings = await db
          .select({ id: readinessBookings.id })
          .from(readinessBookings)
          .where(eq(readinessBookings.sessionId, existing.sessionId))

        if (remainingBookings.length < session.maxCapacity) {
          await db
            .update(readinessSessions)
            .set({ status: 'open' })
            .where(eq(readinessSessions.id, existing.sessionId))
        }
      }
    }

    revalidatePath('/admin/readiness-sessions')
    revalidatePath('/book-a-session')
    revalidatePath('/admin')

    return { success: true, id: bookingId }
  } catch (err: unknown) {
    console.error('Error in deleteBookingEntryAction:', err)
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Failed to delete booking entry',
    }
  }
}

/**
 * Move / Reschedule a candidate's booking to another upcoming Saturday session date.
 * Automatically updates capacities for both source and target sessions,
 * and sends an automated reschedule confirmation email notice to the candidate.
 */
export async function moveBookingToSessionAction(
  bookingId: number,
  targetSessionId: number,
  sendNotice: boolean = true
): Promise<SessionActionResult & { oldSessionLabel?: string; newSessionLabel?: string }> {
  try {
    const session = await getAdminSession()
    if (!session) return { success: false, error: 'Unauthorized: Admin authentication required.' }
    await ensureDatabaseSchema()

    const moveResult = await db.transaction(async (tx) => {
      const [booking] = await tx
        .select()
        .from(readinessBookings)
        .where(eq(readinessBookings.id, bookingId))
        .for('update')
        .limit(1)

      if (!booking) {
        return { ok: false as const, error: 'Booking record not found' }
      }

      if (booking.sessionId === targetSessionId) {
        return { ok: false as const, error: 'Candidate is already registered for this session date' }
      }

      const [targetSession] = await tx
        .select()
        .from(readinessSessions)
        .where(eq(readinessSessions.id, targetSessionId))
        .for('update')
        .limit(1)

      if (!targetSession) {
        return { ok: false as const, error: 'Target session date not found' }
      }

      if (targetSession.status === 'cancelled' || targetSession.status === 'completed') {
        return {
          ok: false as const,
          error: 'Cannot move candidate to a cancelled or completed session',
        }
      }

      // Check active duplicate and target session capacity atomically
      const targetBookings = await tx
        .select({
          id: readinessBookings.id,
          email: readinessBookings.email,
          phone: readinessBookings.phone,
          status: readinessBookings.status,
        })
        .from(readinessBookings)
        .where(
          and(
            eq(readinessBookings.sessionId, targetSessionId),
            ne(readinessBookings.status, 'cancelled')
          )
        )

      const duplicate = findActiveDuplicateBooking(targetBookings, {
        email: booking.email,
        phone: booking.phone,
        excludeBookingId: bookingId,
      })

      if (duplicate) {
        return {
          ok: false as const,
          error: formatDuplicateBookingError(targetSession.label, 'admin', duplicate),
        }
      }

      if (targetBookings.length >= targetSession.maxCapacity) {
        return {
          ok: false as const,
          error: `Target session (${targetSession.label}) is full (${targetSession.maxCapacity}/${targetSession.maxCapacity} seats taken). Please choose another date or increase capacity.`,
        }
      }

      const [oldSession] = await tx
        .select()
        .from(readinessSessions)
        .where(eq(readinessSessions.id, booking.sessionId))
        .limit(1)

      // Move booking to target session
      await tx
        .update(readinessBookings)
        .set({
          sessionId: targetSessionId,
          status: 'registered',
          cancellationReason: null,
          cancelledAt: null,
        })
        .where(eq(readinessBookings.id, bookingId))

      // 1. Re-evaluate old session capacity (reopen if it was marked 'full')
      if (oldSession && oldSession.status === 'full') {
        const remainingOld = await tx
          .select({ id: readinessBookings.id })
          .from(readinessBookings)
          .where(
            and(
              eq(readinessBookings.sessionId, oldSession.id),
              ne(readinessBookings.status, 'cancelled')
            )
          )
        if (remainingOld.length < oldSession.maxCapacity) {
          await tx
            .update(readinessSessions)
            .set({ status: 'open' })
            .where(eq(readinessSessions.id, oldSession.id))
        }
      }

      // 2. Re-evaluate target session capacity (mark 'full' if reached)
      if (targetBookings.length + 1 >= targetSession.maxCapacity && targetSession.status === 'open') {
        await tx
          .update(readinessSessions)
          .set({ status: 'full' })
          .where(eq(readinessSessions.id, targetSessionId))
      }

      return { ok: true as const, booking, targetSession, oldSession }
    })

    if (!moveResult.ok) {
      return { success: false, error: moveResult.error }
    }

    const { booking, targetSession, oldSession } = moveResult

    // 3. Optional courtesy email notice dispatch
    if (sendNotice && booking.email) {
      try {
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
        console.error('Failed to dispatch reschedule notice email:', emailErr)
      }
    }

    revalidatePath('/admin/readiness-sessions')
    revalidatePath('/book-a-session')
    return {
      success: true,
      id: bookingId,
      oldSessionLabel: oldSession?.label,
      newSessionLabel: targetSession.label,
    }
  } catch (err: unknown) {
    console.error('Error in moveBookingToSessionAction:', err)
    return { success: false, error: err instanceof Error ? err.message : 'Failed to move booking' }
  }
}

/**
 * Reject or Cancel a Saturday readiness session booking.
 * Marks the booking status as 'cancelled' with a cancellation reason,
 * frees up the slot in the session, and optionally sends an explanatory email.
 */
export async function rejectBookingAction(
  bookingId: number,
  reason: string,
  sendNotice: boolean = true
): Promise<SessionActionResult> {
  try {
    const adminSession = await getAdminSession()
    if (!adminSession) return { success: false, error: 'Unauthorized: Admin authentication required.' }
    await ensureDatabaseSchema()

    const [booking] = await db
      .select()
      .from(readinessBookings)
      .where(eq(readinessBookings.id, bookingId))
      .limit(1)

    if (!booking) {
      return { success: false, error: 'Booking record not found' }
    }

    const [session] = await db
      .select()
      .from(readinessSessions)
      .where(eq(readinessSessions.id, booking.sessionId))
      .limit(1)

    await db
      .update(readinessBookings)
      .set({
        status: 'cancelled',
        cancellationReason: reason.trim() || 'Session capacity reached',
        cancelledAt: new Date(),
      })
      .where(eq(readinessBookings.id, bookingId))

    // Reopen session if it was marked 'full'
    if (session && session.status === 'full') {
      const remainingActive = await db
        .select({ id: readinessBookings.id })
        .from(readinessBookings)
        .where(
          and(
            eq(readinessBookings.sessionId, session.id),
            ne(readinessBookings.status, 'cancelled')
          )
        )

      if (remainingActive.length < session.maxCapacity) {
        await db
          .update(readinessSessions)
          .set({ status: 'open' })
          .where(eq(readinessSessions.id, session.id))
      }
    }

    // Optional email notice to candidate
    if (sendNotice && booking.email) {
      try {
        const settings = await fetchInternalCampusSettings().catch(() => null)
        const studioName = settings?.instituteLegalName || 'Studio Incubator'
        const whatsappPhone = settings?.whatsappPhone || '+91 70305 08822'
        const firstName = booking.name.split(' ')[0] || booking.name
        const sessionDateStr = session?.label || 'Saturday Readiness Session'

        await sendOutboundEmail({
          to: booking.email,
          subject: `Update regarding your ${sessionDateStr} booking — ${studioName}`,
          html: `<!doctype html><html><body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; color: #132855;">
<h2>Hi ${firstName},</h2>
<p>Thank you for your interest in the upcoming <strong>${sessionDateStr}</strong> at ${studioName}.</p>

<p>Due to high registration volume and strict studio workstation limits (16 attendees per batch), we are unable to accommodate your booking for this specific date.</p>

<div style="background: #f4f4f4; border-left: 4px solid #132855; padding: 14px 18px; margin: 20px 0; font-size: 13px;">
  <p style="margin: 0; font-weight: bold; color: #132855;">Reason / Note:</p>
  <p style="margin: 4px 0 0; color: #4d5670;">${reason.trim() || 'Batch capacity limit reached'}</p>
</div>

<p><strong>Would you like to attend on another upcoming Saturday?</strong></p>
<p>We host sessions every Saturday. Simply reply to this email or send a quick WhatsApp message to our admissions desk at <strong>${whatsappPhone}</strong>, and our coordinator will gladly reserve a spot for you in an upcoming batch.</p>

<p style="font-size: 12px; color: #7f8699; margin-top: 32px;">${studioName} · Admissions & Academic Operations · Shivajinagar, Pune</p>
</body></html>`,
          text: `Hi ${firstName}, regarding your booking for ${sessionDateStr}: due to batch capacity limits, we could not confirm your spot for this date (${reason}). To pick another Saturday, WhatsApp us at ${whatsappPhone}.`,
        })
      } catch (emailErr) {
        console.error('Failed to dispatch rejection notice email:', emailErr)
      }
    }

    revalidatePath('/admin/readiness-sessions')
    revalidatePath('/book-a-session')
    return { success: true, id: bookingId }
  } catch (err: unknown) {
    console.error('Error in rejectBookingAction:', err)
    return { success: false, error: err instanceof Error ? err.message : 'Failed to reject booking' }
  }
}
