import test from 'node:test'
import assert from 'node:assert/strict'
import {
  normalizeEmailForBooking,
  normalizePhoneForBooking,
  findActiveDuplicateBooking,
  formatDuplicateBookingError,
  getTodayStartIst,
  isSessionDateInPast,
  type BookingParticipantRecord,
} from '../src/lib/sessions/bookingRules'

test('normalizeEmailForBooking trims and lowercases emails', () => {
  assert.equal(normalizeEmailForBooking('  Krrishnap00@Gmail.COM '), 'krrishnap00@gmail.com')
  assert.equal(normalizeEmailForBooking(null), '')
})

test('normalizePhoneForBooking normalizes formatting, +91, and leading 0 prefixes', () => {
  assert.equal(normalizePhoneForBooking('8390454625'), '8390454625')
  assert.equal(normalizePhoneForBooking('+91 83904 54625'), '8390454625')
  assert.equal(normalizePhoneForBooking('+91-83904-54625'), '8390454625')
  assert.equal(normalizePhoneForBooking('08390454625'), '8390454625')
  assert.equal(normalizePhoneForBooking('12345'), '')
})

test('findActiveDuplicateBooking blocks duplicate email or phone on active bookings', () => {
  const existing: BookingParticipantRecord[] = [
    {
      id: 12,
      email: 'krrishnap00@gmail.com',
      phone: '8390454625',
      status: 'registered',
    },
    {
      id: 13,
      email: 'cancelled@example.com',
      phone: '9999988888',
      status: 'cancelled',
    },
  ]

  // Same email + same phone (different casing/formatting)
  const bothMatch = findActiveDuplicateBooking(existing, {
    email: 'KRRISHNAP00@GMAIL.COM',
    phone: '+91 83904 54625',
  })
  assert.deepEqual(bothMatch, { existingBookingId: 12, matchedBy: 'email and phone' })

  // Same email only
  const emailOnly = findActiveDuplicateBooking(existing, {
    email: ' krrishnap00@gmail.com ',
    phone: '9876543210',
  })
  assert.deepEqual(emailOnly, { existingBookingId: 12, matchedBy: 'email' })

  // Same phone only
  const phoneOnly = findActiveDuplicateBooking(existing, {
    email: 'other@example.com',
    phone: '08390454625',
  })
  assert.deepEqual(phoneOnly, { existingBookingId: 12, matchedBy: 'phone' })

  // Cancelled booking does not block re-registration
  const rebookCancelled = findActiveDuplicateBooking(existing, {
    email: 'cancelled@example.com',
    phone: '9999988888',
  })
  assert.equal(rebookCancelled, null)

  // Completely different person succeeds
  const distinctPerson = findActiveDuplicateBooking(existing, {
    email: 'juijeet@gmail.com',
    phone: '9923694568',
  })
  assert.equal(distinctPerson, null)
})

test('findActiveDuplicateBooking respects excludeBookingId during move/reschedule', () => {
  const existing: BookingParticipantRecord[] = [
    {
      id: 12,
      email: 'krrishnap00@gmail.com',
      phone: '8390454625',
      status: 'registered',
    },
  ]

  assert.equal(
    findActiveDuplicateBooking(existing, {
      email: 'krrishnap00@gmail.com',
      phone: '8390454625',
      excludeBookingId: 12,
    }),
    null
  )
})

test('formatDuplicateBookingError formats clear messages for public and admin audiences', () => {
  const match = { existingBookingId: 12, matchedBy: 'email' as const }
  const publicMsg = formatDuplicateBookingError('Sat 5 Dec 2026', 'public', match)
  const adminMsg = formatDuplicateBookingError('Sat 5 Dec 2026', 'admin', match)

  assert.match(publicMsg, /Sat 5 Dec 2026/)
  assert.match(publicMsg, /already have an active booking/i)
  assert.match(adminMsg, /#12/)
  assert.match(adminMsg, /Sat 5 Dec 2026/)
})

test('getTodayStartIst and isSessionDateInPast filter past dates accurately in IST', () => {
  // Current time: Monday 30 Nov 2026 14:53 IST (= 09:23 UTC)
  const monAfternoonIst = new Date('2026-11-30T09:23:00.000Z')
  const todayStart = getTodayStartIst(monAfternoonIst)

  // Midnight 30 Nov 2026 IST is 2026-11-29T18:30:00.000Z
  assert.equal(todayStart.toISOString(), '2026-11-29T18:30:00.000Z')

  // Past session Sat 28 Nov 2026 -> strictly in the past
  assert.equal(isSessionDateInPast('2026-11-28T05:00:00.000Z', monAfternoonIst), true)

  // Same-day Saturday 5 Dec 2026 08:00 AM IST (= 02:30 UTC) vs Sat 5 Dec session (10:30 IST = 05:00Z)
  const satMorningIst = new Date('2026-12-05T02:30:00.000Z')
  assert.equal(isSessionDateInPast('2026-12-05T05:00:00.000Z', satMorningIst), false)
  assert.equal(isSessionDateInPast('2026-11-28T05:00:00.000Z', satMorningIst), true)
})
