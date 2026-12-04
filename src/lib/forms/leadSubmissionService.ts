import { db } from '@/db'
import { ensureDatabaseSchema } from '@/db/autoMigrate'
import { formConfigs, readinessBookings, readinessSessions } from '@/db/schema'
import { and, asc, eq, gte, ne } from 'drizzle-orm'
import {
  INITIAL_FORM_CONFIGS,
  type FormConfigItem,
} from '@/app/(admin)/admin/(dashboard)/leads/_components/types'
import {
  findActiveDuplicateBooking,
  formatDuplicateBookingError,
  getTodayStartIst,
  isSessionDateInPast,
} from '@/lib/sessions/bookingRules'
import { atomicCreateSessionBooking } from '@/lib/sessions/bookingValidation'

/**
 * Recursively strips out literal "$undefined", "undefined", or JS undefined, converting them to null.
 */
export function sanitizeFormPayload(data: Record<string, unknown>): Record<string, unknown> {
  const result: Record<string, unknown> = {}
  for (const [key, val] of Object.entries(data)) {
    if (val === undefined || val === '$undefined' || val === 'undefined') {
      result[key] = null
    } else if (
      typeof val === 'string' &&
      (val.trim() === '$undefined' || val.trim() === 'undefined')
    ) {
      result[key] = null
    } else if (typeof val === 'object' && val !== null && !Array.isArray(val)) {
      result[key] = sanitizeFormPayload(val as Record<string, unknown>)
    } else {
      result[key] = val
    }
  }
  return result
}

/**
 * Maps a database form_configs row into the structured FormConfigItem UI/service model.
 */
export function mapFormConfigRow(row: typeof formConfigs.$inferSelect): FormConfigItem {
  return {
    id: row.slug,
    slug: row.slug,
    name: row.name,
    route: row.route,
    description: row.description || '',
    badgeColor: row.badgeColor || 'bg-slate-100 text-slate-700 border-slate-200',
    dotColor: row.dotColor || 'bg-slate-500',
    status: (row.status as FormConfigItem['status']) || 'Live',
    submissionCount: 0,
    fields: (row.fields as unknown as FormConfigItem['fields']) || [],
    submitConfig: (row.submitConfig as unknown as FormConfigItem['submitConfig']) || undefined,
    clientTemplate: (row.clientTemplate as unknown as FormConfigItem['clientTemplate']) || {
      enabled: false,
      subject: '',
      body: '',
    },
    adminTemplate: (row.adminTemplate as unknown as FormConfigItem['adminTemplate']) || {
      enabled: false,
      subject: '',
      body: '',
    },
    notifications: (row.notifications as unknown as FormConfigItem['notifications']) || {
      enabled: false,
      emailNotificationsEnabled: false,
      adminRecipients: '',
      clientAutoReplyEnabled: false,
      webhookEnabled: false,
      webhookUrl: '',
      inAppAlertsEnabled: false,
    },
  }
}

/**
 * Fetches full unredacted form configuration internally on the server (including admin recipients & webhooks).
 * Public client-facing queries must use redacted actions instead.
 */
export async function getFormConfigInternal(slugOrId: string): Promise<FormConfigItem | null> {
  try {
    await ensureDatabaseSchema()
    const [row] = await db
      .select()
      .from(formConfigs)
      .where(eq(formConfigs.slug, slugOrId))
      .limit(1)

    if (row) {
      return mapFormConfigRow(row)
    }
  } catch (err) {
    console.error(`Error fetching form config for slug ${slugOrId}:`, err)
  }

  return INITIAL_FORM_CONFIGS.find((f) => f.slug === slugOrId || f.id === slugOrId) || null
}

/**
 * Validates selected/fallback Saturday Readiness Session availability and hydrates authoritative
 * session metadata onto `formData` before inserting lead records or dispatching notifications.
 */
export async function resolveReadinessSessionForLead(
  formData: Record<string, unknown>
): Promise<{ ok: true } | { ok: false; error: string }> {
  const requestedId = Number(formData.session_id)
  const [explicitSession] =
    requestedId && !isNaN(requestedId)
      ? await db
          .select()
          .from(readinessSessions)
          .where(eq(readinessSessions.id, requestedId))
          .limit(1)
      : [undefined]

  // If no explicit session ID specified, look up earliest open upcoming session
  const todayStart = getTodayStartIst()
  const targetSession =
    explicitSession ||
    (
      await db
        .select()
        .from(readinessSessions)
        .where(and(eq(readinessSessions.status, 'open'), gte(readinessSessions.date, todayStart)))
        .orderBy(asc(readinessSessions.date))
        .limit(1)
    )[0]

  if (!targetSession) {
    return {
      ok: false,
      error:
        'No upcoming Saturday Readiness Sessions are currently available for booking. Please WhatsApp our admissions desk.',
    }
  }

  if (targetSession.status === 'cancelled' || targetSession.status === 'completed') {
    return {
      ok: false,
      error: `The session on ${targetSession.label} is no longer open for registration. Please select an upcoming date.`,
    }
  }

  if (isSessionDateInPast(targetSession.date)) {
    return {
      ok: false,
      error: `The session on ${targetSession.label} has already passed. Please select an upcoming Saturday date.`,
    }
  }

  const currentBookings = await db
    .select({
      id: readinessBookings.id,
      email: readinessBookings.email,
      phone: readinessBookings.phone,
      status: readinessBookings.status,
    })
    .from(readinessBookings)
    .where(
      and(
        eq(readinessBookings.sessionId, targetSession.id),
        ne(readinessBookings.status, 'cancelled')
      )
    )

  const duplicate = findActiveDuplicateBooking(currentBookings, {
    email: String(formData.email || ''),
    phone: String(formData.phone || ''),
  })

  if (duplicate) {
    return {
      ok: false,
      error: formatDuplicateBookingError(targetSession.label, 'public', duplicate),
    }
  }

  if (targetSession.status === 'full' || currentBookings.length >= targetSession.maxCapacity) {
    if (targetSession.status !== 'full') {
      await db
        .update(readinessSessions)
        .set({ status: 'full' })
        .where(eq(readinessSessions.id, targetSession.id))
    }
    return {
      ok: false,
      error: `All spots for ${targetSession.label} are currently filled (${targetSession.maxCapacity}/${targetSession.maxCapacity} seats taken). Please select another upcoming Saturday date or contact our admissions desk.`,
    }
  }

  // Persist authoritative DB session context onto formData so leads, emails, webhooks & WhatsApp reflect exact date & time
  formData.session_id = String(targetSession.id)
  formData.session_label = targetSession.label
  formData.session_time = targetSession.timeSlot
  formData.session_date = new Date(targetSession.date).toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  return { ok: true }
}

/**
 * Atomically creates a Saturday readiness booking inside a row-locked transaction, enforcing
 * duplicate email/phone checks and capacity limits, then exposes booking metadata on formData.
 */
export async function registerReadinessBookingForLead(
  formData: Record<string, unknown>
): Promise<{ ok: true; bookingId: number } | { ok: false; error: string }> {
  try {
    const rawSessionId = Number(formData.session_id)
    if (!rawSessionId || isNaN(rawSessionId)) {
      return { ok: false, error: 'No open Saturday session ID available for booking.' }
    }
    const applicantName = String(formData.name || 'Anonymous Applicant')
    const applicantPhone = String(formData.phone || '')
    const applicantEmail = String(formData.email || '')
    const applicantBackground = String(formData.background || 'UX and UI designers')

    const bookingResult = await atomicCreateSessionBooking({
      sessionId: rawSessionId,
      name: applicantName,
      phone: applicantPhone,
      email: applicantEmail,
      background: applicantBackground,
      audience: 'public',
    })

    if (!bookingResult.ok) {
      return { ok: false, error: bookingResult.error }
    }

    formData.booking_id = String(bookingResult.bookingId)
    formData.pass_code = `STUDIO-PASS-${bookingResult.bookingId}`

    return { ok: true, bookingId: bookingResult.bookingId }
  } catch (bookingErr) {
    console.error('Failed to dual-write into readinessBookings:', bookingErr)
    return { ok: false, error: 'Failed to confirm Saturday session booking. Please try again.' }
  }
}
