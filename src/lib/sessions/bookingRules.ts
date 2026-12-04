export interface BookingParticipantRecord {
  id: number
  email: string | null
  phone: string | null
  status?: string | null
}

export interface DuplicateBookingMatch {
  existingBookingId: number
  matchedBy: 'email' | 'phone' | 'email and phone'
}

/**
 * Normalizes an email address for duplicate-booking comparisons.
 */
export function normalizeEmailForBooking(email?: string | null): string {
  return (email || '').trim().toLowerCase()
}

/**
 * Normalizes phone input into comparable core digits (strips +91 / leading 0 prefixes).
 * Returns empty string if too short to reliably identify a candidate.
 */
export function normalizePhoneForBooking(phone?: string | null): string {
  const digits = (phone || '').replace(/\D/g, '')
  if (!digits) return ''
  let normalized = digits
  if (digits.length === 12 && digits.startsWith('91')) {
    normalized = digits.slice(2)
  } else if (digits.length === 11 && digits.startsWith('0')) {
    normalized = digits.slice(1)
  } else if (digits.length > 10) {
    normalized = digits.slice(-10)
  }
  return normalized.length >= 7 ? normalized : ''
}

/**
 * Finds an active (non-cancelled) booking in the same session matching either email or phone.
 */
export function findActiveDuplicateBooking(
  existingRows: BookingParticipantRecord[],
  candidate: {
    email?: string | null
    phone?: string | null
    excludeBookingId?: number
  }
): DuplicateBookingMatch | null {
  const normEmail = normalizeEmailForBooking(candidate.email)
  const normPhone = normalizePhoneForBooking(candidate.phone)

  if (!normEmail && !normPhone) {
    return null
  }

  for (const row of existingRows) {
    if (candidate.excludeBookingId !== undefined && row.id === candidate.excludeBookingId) {
      continue
    }
    if (row.status === 'cancelled') {
      continue
    }

    const rowEmail = normalizeEmailForBooking(row.email)
    const rowPhone = normalizePhoneForBooking(row.phone)

    const emailMatch = Boolean(normEmail && rowEmail && rowEmail === normEmail)
    const phoneMatch = Boolean(normPhone && rowPhone && rowPhone === normPhone)

    if (emailMatch || phoneMatch) {
      return {
        existingBookingId: row.id,
        matchedBy:
          emailMatch && phoneMatch ? 'email and phone' : emailMatch ? 'email' : 'phone',
      }
    }
  }

  return null
}

/**
 * Builds consistent user- or admin-facing duplicate booking messages.
 */
export function formatDuplicateBookingError(
  sessionLabel: string,
  audience: 'public' | 'admin',
  match: DuplicateBookingMatch
): string {
  if (audience === 'admin') {
    return `Candidate already has an active booking (#${match.existingBookingId}) for ${sessionLabel} matching the same ${match.matchedBy}.`
  }
  return `You already have an active booking for ${sessionLabel} with this ${match.matchedBy}. Please check your email for your Campus Pass or contact our admissions desk if you need to reschedule.`
}

const IST_OFFSET_MS = 330 * 60 * 1000

/**
 * Returns the UTC timestamp corresponding to 00:00:00 IST of the given instant's calendar day.
 * Ensures consistent past-session cutoffs whether the server runs in UTC or IST.
 */
export function getTodayStartIst(now: Date = new Date()): Date {
  const istWall = new Date(now.getTime() + IST_OFFSET_MS)
  istWall.setUTCHours(0, 0, 0, 0)
  return new Date(istWall.getTime() - IST_OFFSET_MS)
}

/**
 * Returns true if the readiness session date falls strictly before today (00:00 IST).
 */
export function isSessionDateInPast(sessionDate: Date | string, now: Date = new Date()): boolean {
  const dt = sessionDate instanceof Date ? sessionDate : new Date(sessionDate)
  if (isNaN(dt.getTime())) return false
  return dt.getTime() < getTodayStartIst(now).getTime()
}
