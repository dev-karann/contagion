'use client'

import React, { useState, useMemo, useTransition } from 'react'
import {
  Plus,
  Calendar,
  Clock,
  MapPin,
  Sparkles,
  History,
  Ban,
  CalendarDays,
  CheckCircle2,
  AlertCircle,
  X,
} from 'lucide-react'
import SessionCard, { SessionWithCount } from './SessionCard'
import AttendeeRosterTable, { BookingWithSession } from './AttendeeRosterTable'
import AddSessionModal from './AddSessionModal'
import SessionAutomationSettings from './SessionAutomationSettings'
import SessionConfirmModal, { SessionConfirmConfig } from './SessionConfirmModal'
import EditSessionModal from './EditSessionModal'
import {
  skipSessionDateAction,
  toggleSessionStatusAction,
  restoreSessionDateAction,
} from '@/app/(admin)/admin/_actions/sessionActions'

interface ReadinessManagerClientProps {
  sessions: SessionWithCount[]
  bookings: BookingWithSession[]
}

export type SessionDateTab = 'upcoming' | 'past' | 'skipped' | 'all'

export default function ReadinessManagerClient({
  sessions,
  bookings,
}: ReadinessManagerClientProps) {
  const [selectedSessionId, setSelectedSessionId] = useState<number | null>(null)
  const [isAddSessionOpen, setIsAddSessionOpen] = useState(false)
  const [editingSession, setEditingSession] = useState<SessionWithCount | null>(null)
  const [dateTab, setDateTab] = useState<SessionDateTab>('upcoming')
  const [confirmConfig, setConfirmConfig] = useState<SessionConfirmConfig | null>(null)
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null)
  const [isPending, startTransition] = useTransition()

  const now = new Date()
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()

  // Compute tab counts
  const { upcomingCount, pastCount, skippedCount } = useMemo(() => {
    let upcoming = 0
    let past = 0
    let skipped = 0

    for (const s of sessions) {
      const time = new Date(s.date).getTime()
      if (s.status === 'cancelled') {
        skipped++
      } else if (s.status === 'completed' || time < todayStart) {
        past++
      } else {
        upcoming++
      }
    }

    return {
      upcomingCount: upcoming,
      pastCount: past,
      skippedCount: skipped,
    }
  }, [sessions, todayStart])

  // Filter sessions according to active tab
  const visibleSessions = useMemo(() => {
    return sessions.filter((s) => {
      const time = new Date(s.date).getTime()
      if (dateTab === 'skipped') {
        return s.status === 'cancelled'
      }
      if (dateTab === 'past') {
        return s.status === 'completed' || (time < todayStart && s.status !== 'cancelled')
      }
      if (dateTab === 'upcoming') {
        return s.status !== 'cancelled' && s.status !== 'completed' && time >= todayStart
      }
      return true
    })
  }, [sessions, dateTab, todayStart])

  const sessionOptions = sessions.map((s) => ({
    id: s.id,
    label: s.label,
    status: s.status,
    maxCapacity: s.maxCapacity,
    bookingsCount: s.bookingsCount,
  }))

  const showNotification = (type: 'success' | 'error' | 'info', text: string) => {
    setFeedback({ type, text })
    setTimeout(() => {
      setFeedback((current) => (current?.text === text ? null : current))
    }, 6000)
  }

  // Session Action Triggers (Opens Confirmation Dialog)
  const handleRequestSkip = (session: SessionWithCount) => {
    const sessionTime = new Date(session.date).getTime()
    // Look for the next upcoming open session
    const nextOpen = sessions
      .filter(
        (s) =>
          s.id !== session.id &&
          s.status === 'open' &&
          new Date(s.date).getTime() > sessionTime
      )
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())[0]

    setConfirmConfig({
      type: 'skip',
      session,
      nextSessionLabel: nextOpen?.label,
    })
  }

  const handleRequestToggle = (session: SessionWithCount) => {
    setConfirmConfig({
      type: 'toggle',
      session,
    })
  }

  const handleRequestRestore = (session: SessionWithCount) => {
    setConfirmConfig({
      type: 'restore',
      session,
    })
  }

  // Confirmation Execution Handlers
  const handleConfirmSkip = async (session: SessionWithCount, autoMove: boolean) => {
    startTransition(async () => {
      const res = await skipSessionDateAction(session.id, autoMove)
      setConfirmConfig(null)
      if (res.success) {
        if (res.movedCount && res.movedCount > 0) {
          showNotification(
            'success',
            `Session ${session.label} skipped. ${res.movedCount} candidate(s) automatically moved to ${res.nextSessionLabel || 'next batch'} with courtesy reschedule emails sent.`
          )
        } else {
          showNotification(
            'success',
            `Session ${session.label} skipped and moved to Skipped Dates tab.`
          )
        }
      } else {
        showNotification('error', res.error || 'Failed to skip session')
      }
    })
  }

  const handleConfirmToggle = async (session: SessionWithCount) => {
    startTransition(async () => {
      const res = await toggleSessionStatusAction(session.id)
      setConfirmConfig(null)
      if (res.success) {
        const nextState = session.status === 'open' ? 'Full' : 'Open'
        showNotification('success', `Session ${session.label} marked as ${nextState}.`)
      } else {
        showNotification('error', res.error || 'Failed to toggle session status')
      }
    })
  }

  const handleConfirmRestore = async (session: SessionWithCount) => {
    startTransition(async () => {
      const res = await restoreSessionDateAction(session.id)
      setConfirmConfig(null)
      if (res.success) {
        showNotification(
          'success',
          `Session ${session.label} restored to active schedule as Open.`
        )
      } else {
        showNotification('error', res.error || 'Failed to restore session')
      }
    })
  }

  return (
    <div className="font-sans">
      {/* Toast Notification Banner */}
      {feedback && (
        <div
          className={`mb-4 px-4 py-3 rounded-2xl flex items-center justify-between text-xs font-medium border shadow-xs animate-in slide-in-from-top duration-200 ${
            feedback.type === 'success'
              ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
              : feedback.type === 'error'
              ? 'bg-red-50 text-red-900 border-red-200'
              : 'bg-blue-50 text-blue-900 border-blue-200'
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="p-1 rounded-md text-[var(--fg-3)] hover:text-[var(--ink)] cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Top Sessions Header & Quick Action */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
        <div>
          <h2 className="text-base font-semibold text-[var(--ink)] tracking-tight">
            Session Schedule
          </h2>
          <p className="text-xs text-[var(--fg-2)] mt-0.5">
            Shivajinagar Campus · 10:30 AM – 12:30 PM · 16 seats per batch
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {selectedSessionId && (
            <button
              type="button"
              onClick={() => setSelectedSessionId(null)}
              className="text-xs font-medium text-[var(--fg-2)] hover:text-[var(--ink)] underline transition-colors cursor-pointer"
            >
              Clear Filter
            </button>
          )}

          <button
            type="button"
            onClick={() => setIsAddSessionOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-[var(--ink)] bg-[var(--yellow)] hover:bg-[#fff952] transition-colors shadow-2xs cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Session Date</span>
          </button>
        </div>
      </div>

      {/* Saturday Sessions Automation & Operating Rules Panel */}
      <SessionAutomationSettings />

      {/* Date Filter Tabs Above Cards: Upcoming, Past, Skipped, All */}
      <div className="flex border-b border-[var(--line-2)] gap-6 mb-4 overflow-x-auto">
        <button
          type="button"
          onClick={() => setDateTab('upcoming')}
          className={`pb-2.5 text-xs sm:text-sm font-semibold flex items-center gap-2 border-b-2 transition-all cursor-pointer shrink-0 ${
            dateTab === 'upcoming'
              ? 'border-[var(--ink)] text-[var(--ink)]'
              : 'border-transparent text-[var(--fg-2)] hover:text-[var(--ink)]'
          }`}
        >
          <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.5)]" />
          <span>Upcoming Dates ({upcomingCount})</span>
        </button>

        <button
          type="button"
          onClick={() => setDateTab('past')}
          className={`pb-2.5 text-xs sm:text-sm font-semibold flex items-center gap-1.5 border-b-2 transition-all cursor-pointer shrink-0 ${
            dateTab === 'past'
              ? 'border-[var(--ink)] text-[var(--ink)]'
              : 'border-transparent text-[var(--fg-2)] hover:text-[var(--ink)]'
          }`}
        >
          <History className="w-3.5 h-3.5 text-slate-500" />
          <span>Past Sessions ({pastCount})</span>
        </button>

        <button
          type="button"
          onClick={() => setDateTab('skipped')}
          className={`pb-2.5 text-xs sm:text-sm font-semibold flex items-center gap-1.5 border-b-2 transition-all cursor-pointer shrink-0 ${
            dateTab === 'skipped'
              ? 'border-rose-600 text-rose-800'
              : 'border-transparent text-[var(--fg-2)] hover:text-[var(--ink)]'
          }`}
        >
          <Ban className="w-3.5 h-3.5 text-rose-500" />
          <span>Skipped Dates ({skippedCount})</span>
        </button>

        <button
          type="button"
          onClick={() => setDateTab('all')}
          className={`pb-2.5 text-xs sm:text-sm font-semibold flex items-center gap-1.5 border-b-2 transition-all cursor-pointer shrink-0 ${
            dateTab === 'all'
              ? 'border-[var(--ink)] text-[var(--ink)]'
              : 'border-transparent text-[var(--fg-2)] hover:text-[var(--ink)]'
          }`}
        >
          <CalendarDays className="w-3.5 h-3.5 text-indigo-500" />
          <span>All Dates ({sessions.length})</span>
        </button>
      </div>

      {/* Session Date Cards Grid */}
      {visibleSessions.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {visibleSessions.map((session) => (
            <SessionCard
              key={session.id}
              session={session}
              isSelected={selectedSessionId === session.id}
              onSelect={(id) => setSelectedSessionId(id)}
              onRequestSkip={handleRequestSkip}
              onRequestToggle={handleRequestToggle}
              onRequestRestore={handleRequestRestore}
              onRequestEdit={(s) => setEditingSession(s)}
            />
          ))}
        </div>
      ) : (
        <div className="p-8 mb-8 text-center rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs space-y-3">
          <div className="w-10 h-10 rounded-xl bg-slate-50 text-[var(--dim)] flex items-center justify-center mx-auto">
            {dateTab === 'skipped' ? (
              <Ban className="w-5 h-5 text-rose-500" />
            ) : dateTab === 'past' ? (
              <History className="w-5 h-5 text-slate-400" />
            ) : (
              <Calendar className="w-5 h-5 text-amber-500" />
            )}
          </div>
          <div>
            <h3 className="text-sm font-semibold text-[var(--ink)]">
              {dateTab === 'skipped'
                ? 'No Skipped Dates'
                : dateTab === 'past'
                ? 'No Past Sessions'
                : 'No Upcoming Sessions Scheduled'}
            </h3>
            <p className="text-xs text-[var(--fg-2)] mt-1 max-w-sm mx-auto">
              {dateTab === 'skipped'
                ? 'All scheduled Saturday sessions are active. You can skip any holiday or break with the "Skip" action on its card.'
                : dateTab === 'past'
                ? 'Past Saturday runs will automatically show up here as their dates pass.'
                : 'Add a new Saturday date to begin accepting candidate studio bookings.'}
            </p>
          </div>
          {dateTab === 'upcoming' && (
            <button
              type="button"
              onClick={() => setIsAddSessionOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold text-[var(--ink)] bg-[var(--yellow)] hover:bg-[#fff952] transition-colors shadow-2xs cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Session Date</span>
            </button>
          )}
        </div>
      )}

      {/* Bottom: Attendee Bookings Roster Table */}
      <AttendeeRosterTable
        bookings={bookings}
        sessions={sessionOptions}
        selectedSessionId={selectedSessionId}
        onSessionFilterChange={(id) => setSelectedSessionId(id)}
      />

      {/* Add Session Date Modal */}
      <AddSessionModal
        isOpen={isAddSessionOpen}
        onClose={() => setIsAddSessionOpen(false)}
      />

      {/* Edit Session Details Modal */}
      {editingSession && (
        <EditSessionModal
          key={editingSession.id}
          session={editingSession}
          onClose={() => setEditingSession(null)}
          onSuccess={() =>
            showNotification('success', 'Session details updated successfully.')
          }
        />
      )}

      {/* Confirmation Dialog Modal to prevent accidental clicks */}
      <SessionConfirmModal
        config={confirmConfig}
        isPending={isPending}
        onClose={() => setConfirmConfig(null)}
        onConfirmSkip={handleConfirmSkip}
        onConfirmToggle={handleConfirmToggle}
        onConfirmRestore={handleConfirmRestore}
      />
    </div>
  )
}
