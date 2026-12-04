import React from 'react'
import { asc, desc, eq, sql } from 'drizzle-orm'
import { db } from '@/db'
import { readinessSessions, readinessBookings } from '@/db/schema'
import SessionStatsBar from './_components/SessionStatsBar'
import ReadinessManagerClient from './_components/ReadinessManagerClient'
import { SessionWithCount } from './_components/SessionCard'
import { BookingWithSession } from './_components/AttendeeRosterTable'
import { SessionsApiDocsModal } from './_components/SessionsApiDocsModal'
import { SessionStatus } from '@/app/(admin)/admin/_actions/sessionActions'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Readiness Sessions Manager | Studio Incubator Operations',
  description: 'Manage Saturday in-person readiness sessions, capacity, campus passes, and candidate roster at Shivajinagar campus.',
}

export default async function ReadinessSessionsPage() {
  // 1. Fetch all readiness sessions
  let rawSessions: Array<{
    id: number
    date: Date
    timeSlot: string
    label: string
    maxCapacity: number
    status: SessionStatus
    notes: string | null
    createdAt: Date
  }> = []

  try {
    rawSessions = await db.select().from(readinessSessions).orderBy(asc(readinessSessions.date))
  } catch (err) {
    console.error('Failed to query readiness sessions:', err)
  }

  // 2. Fetch all bookings
  let rawBookings: Array<{
    id: number
    sessionId: number
    name: string
    phone: string
    email: string
    background: string | null
    attended: boolean
    convertedToStudent: boolean
    passSent: boolean
    status?: string | null
    cancellationReason?: string | null
    cancelledAt?: Date | null
    createdAt: Date
  }> = []

  try {
    rawBookings = await db
      .select()
      .from(readinessBookings)
      .orderBy(desc(readinessBookings.createdAt))
  } catch (err) {
    console.error('Failed to query readiness bookings:', err)
  }

  // Map session labels for easy lookup
  const sessionMap = new Map<number, { label: string; date: Date }>()
  rawSessions.forEach((s) => {
    sessionMap.set(s.id, { label: s.label, date: s.date })
  })

  // Group bookings count by session id (exclude cancelled bookings from capacity occupancy)
  const bookingsCountBySession: Record<number, number> = {}
  const attendedCountBySession: Record<number, number> = {}

  rawBookings.forEach((b) => {
    if (b.status !== 'cancelled') {
      bookingsCountBySession[b.sessionId] = (bookingsCountBySession[b.sessionId] || 0) + 1
      if (b.attended) {
        attendedCountBySession[b.sessionId] = (attendedCountBySession[b.sessionId] || 0) + 1
      }
    }
  })

  // Format sessions with counts
  const sessionList: SessionWithCount[] = rawSessions.map((s) => ({
    id: s.id,
    date: s.date,
    timeSlot: s.timeSlot,
    label: s.label,
    maxCapacity: s.maxCapacity,
    status: s.status,
    notes: s.notes,
    bookingsCount: bookingsCountBySession[s.id] || 0,
    attendedCount: attendedCountBySession[s.id] || 0,
  }))

  // Format bookings with session labels
  const bookingList: BookingWithSession[] = rawBookings.map((b) => {
    const sInfo = sessionMap.get(b.sessionId)
    return {
      id: b.id,
      sessionId: b.sessionId,
      name: b.name,
      phone: b.phone,
      email: b.email,
      background: b.background,
      attended: b.attended,
      convertedToStudent: b.convertedToStudent,
      passSent: b.passSent,
      status: b.status || (b.attended ? 'attended' : 'registered'),
      cancellationReason: b.cancellationReason,
      cancelledAt: b.cancelledAt,
      createdAt: b.createdAt,
      sessionLabel: sInfo?.label || `Session #${b.sessionId}`,
      sessionDate: sInfo?.date || new Date(),
    }
  })

  // Compute stats (exclude skipped/cancelled and past/completed sessions from active runs & capacity)
  const activeSessions = sessionList.filter(
    (s) => s.status !== 'cancelled' && s.status !== 'completed'
  )
  const activeSessionIds = new Set(activeSessions.map((s) => s.id))
  const activeBookingsList = bookingList.filter(
    (b) => b.status !== 'cancelled' && activeSessionIds.has(b.sessionId)
  )

  const totalSessions = activeSessions.length
  const totalBookings = activeBookingsList.length
  const totalAttended = activeBookingsList.filter((b) => b.attended).length
  const totalPassesSent = activeBookingsList.filter((b) => b.passSent).length
  const totalCapacity = activeSessions.reduce((acc, s) => acc + s.maxCapacity, 0)
  const availableSeats = activeSessions.reduce((acc, s) => {
    if (s.status !== 'open') return acc
    return acc + Math.max(0, s.maxCapacity - s.bookingsCount)
  }, 0)

  return (
    <div className="space-y-6 font-sans">
      {/* Minimal Studio Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-1">
        <div>
          <h1 className="text-2xl font-semibold text-[var(--ink)] tracking-tight">
            Saturday Readiness Sessions
          </h1>
          <p className="text-xs sm:text-sm text-[var(--fg-2)] mt-0.5 max-w-2xl">
            Manage Saturday workshops, campus passes, and in-person attendance rosters.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <SessionsApiDocsModal
            sessions={sessionList.map((s) => ({
              id: s.id,
              label: s.label,
              status: s.status,
            }))}
          />
        </div>
      </div>

      {/* Summary Metrics */}
      <SessionStatsBar
        totalSessions={totalSessions}
        totalBookings={totalBookings}
        totalAttended={totalAttended}
        totalPassesSent={totalPassesSent}
        totalCapacity={totalCapacity}
        availableSeats={availableSeats}
      />

      {/* Client Interface: Session Cards & Attendee Roster Table */}
      <ReadinessManagerClient
        sessions={sessionList}
        bookings={bookingList}
      />
    </div>
  )
}
