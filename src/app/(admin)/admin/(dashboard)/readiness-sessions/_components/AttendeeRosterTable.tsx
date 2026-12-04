'use client'

import React, { useState, useTransition, useMemo } from 'react'
import {
  Search,
  CheckCircle2,
  Calendar,
  Loader2,
  UserPlus,
  Check,
  X,
  AlertCircle,
  Undo2,
  UserCheck,
  Trash2,
  ArrowRightLeft,
  Ban,
} from 'lucide-react'
import {
  updateBookingAttendanceAction,
  deleteBookingEntryAction,
} from '@/app/(admin)/admin/_actions/sessionActions'
import {
  batchUpdateBookingAttendanceAction,
  batchDeleteBookingsAction,
} from '@/app/(admin)/admin/_actions/sessionBatchActions'
import { formatDate } from '@/app/(admin)/admin/_utils/formatters'
import AddBookingModal from './AddBookingModal'
import DeleteBookingModal from './DeleteBookingModal'
import MoveBookingModal from './MoveBookingModal'
import RejectBookingModal from './RejectBookingModal'
import { CustomSelect } from '@/components/ui/form/CustomSelect'

export interface BookingWithSession {
  id: number
  sessionId: number
  name: string
  phone: string
  email: string
  background: string | null
  attended: boolean
  convertedToStudent: boolean
  passSent: boolean
  status?: string
  cancellationReason?: string | null
  cancelledAt?: Date | string | null
  createdAt: Date | string
  sessionLabel: string
  sessionDate: Date | string
}

interface AttendeeRosterTableProps {
  bookings: BookingWithSession[]
  sessions: Array<{
    id: number
    label: string
    status: string
    maxCapacity?: number
    bookingsCount?: number
  }>
  selectedSessionId: number | null
  onSessionFilterChange: (sessionId: number | null) => void
}

function getInitials(name: string): string {
  if (!name) return '??'
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

export default function AttendeeRosterTable({
  bookings,
  sessions,
  selectedSessionId,
  onSessionFilterChange,
}: AttendeeRosterTableProps) {
  const [search, setSearch] = useState('')
  const [attendanceFilter, setAttendanceFilter] = useState<'all' | 'attended' | 'registered' | 'cancelled'>('all')
  const [isWalkInModalOpen, setIsWalkInModalOpen] = useState(false)
  const [isPending, startTransition] = useTransition()
  const [activeBookingId, setActiveBookingId] = useState<number | null>(null)
  const [confirmAttendance, setConfirmAttendance] = useState<{
    bookings: BookingWithSession[]
    targetAttended: boolean
  } | null>(null)
  const [deletingBooking, setDeletingBooking] = useState<BookingWithSession | null>(null)
  const [deleteConfirmationText, setDeleteConfirmationText] = useState('')
  const [isDeletingBooking, setIsDeletingBooking] = useState(false)
  const [movingBooking, setMovingBooking] = useState<BookingWithSession | null>(null)
  const [rejectingBooking, setRejectingBooking] = useState<BookingWithSession | null>(null)
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set())
  const [batchMoveOpen, setBatchMoveOpen] = useState(false)
  const [batchRejectOpen, setBatchRejectOpen] = useState(false)
  const [batchDeleteOpen, setBatchDeleteOpen] = useState(false)
  const [feedbackToast, setFeedbackToast] = useState<{ type: 'success' | 'info'; text: string } | null>(null)

  const showToast = (type: 'success' | 'info', text: string) => {
    setFeedbackToast({ type, text })
    setTimeout(() => {
      setFeedbackToast((cur) => (cur?.text === text ? null : cur))
    }, 5000)
  }

  // Filter Bookings
  const filteredBookings = bookings.filter((b) => {
    // 1. Session Filter
    if (selectedSessionId && b.sessionId !== selectedSessionId) {
      return false
    }

    // 2. Attendance / Status Filter
    const isCancelled = b.status === 'cancelled'
    if (attendanceFilter === 'attended' && (!b.attended || isCancelled)) return false
    if (attendanceFilter === 'registered' && (b.attended || isCancelled)) return false
    if (attendanceFilter === 'cancelled' && !isCancelled) return false

    // 3. Search Query
    if (search.trim()) {
      const q = search.toLowerCase()
      const matchName = b.name.toLowerCase().includes(q)
      const matchPhone = b.phone.toLowerCase().includes(q)
      const matchEmail = b.email.toLowerCase().includes(q)
      const matchBg = (b.background || '').toLowerCase().includes(q)
      const matchSession = b.sessionLabel.toLowerCase().includes(q)
      if (!matchName && !matchPhone && !matchEmail && !matchBg && !matchSession) {
        return false
      }
    }

    return true
  })

  const allFilteredSelected =
    filteredBookings.length > 0 && filteredBookings.every((b) => selectedIds.has(b.id))

  const selectedBookingsList = useMemo(
    () => bookings.filter((b) => selectedIds.has(b.id)),
    [bookings, selectedIds]
  )

  const toggleSelectAll = () => {
    const next = new Set(selectedIds)
    if (allFilteredSelected) {
      filteredBookings.forEach((b) => next.delete(b.id))
    } else {
      filteredBookings.forEach((b) => next.add(b.id))
    }
    setSelectedIds(next)
  }

  const toggleSelectRow = (id: number) => {
    const next = new Set(selectedIds)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    setSelectedIds(next)
  }

  const promptToggleAttendance = (booking: BookingWithSession, targetAttended: boolean) => {
    setConfirmAttendance({ bookings: [booking], targetAttended })
  }

  const handleConfirmToggleAttendance = () => {
    if (!confirmAttendance || confirmAttendance.bookings.length === 0) return
    const { bookings: targetBookings, targetAttended } = confirmAttendance
    const isBatch = targetBookings.length > 1
    if (!isBatch) {
      setActiveBookingId(targetBookings[0].id)
    }
    startTransition(async () => {
      if (isBatch) {
        const res = await batchUpdateBookingAttendanceAction(
          targetBookings.map((b) => b.id),
          targetAttended
        )
        if (res.success) {
          setSelectedIds(new Set())
          showToast(
            'success',
            `Updated attendance for ${res.updatedCount ?? targetBookings.length} booking${targetBookings.length === 1 ? '' : 's'}.`
          )
        } else {
          alert(res.error || 'Failed to update batch attendance')
        }
      } else {
        await updateBookingAttendanceAction(targetBookings[0].id, targetAttended)
      }
      setActiveBookingId(null)
      setConfirmAttendance(null)
    })
  }

  const handleConfirmDeleteBooking = () => {
    if (batchDeleteOpen) {
      const ids = Array.from(selectedIds)
      if (ids.length === 0) return
      setIsDeletingBooking(true)
      startTransition(async () => {
        const res = await batchDeleteBookingsAction(ids)
        setIsDeletingBooking(false)
        if (res.success) {
          setBatchDeleteOpen(false)
          setDeleteConfirmationText('')
          setSelectedIds(new Set())
          showToast('info', `Deleted ${res.deletedCount ?? ids.length} booking entries.`)
        } else {
          alert(res.error || 'Failed to delete selected bookings')
        }
      })
      return
    }

    if (!deletingBooking) return
    setIsDeletingBooking(true)
    startTransition(async () => {
      const res = await deleteBookingEntryAction(deletingBooking.id)
      setIsDeletingBooking(false)
      if (res.success) {
        setDeletingBooking(null)
        setDeleteConfirmationText('')
      } else {
        alert(res.error || 'Failed to delete booking entry')
      }
    })
  }

  return (
    <div className="bg-white rounded-xl border border-[var(--line-2)] shadow-2xs overflow-hidden font-sans">
      {/* Toast Notification */}
      {feedbackToast && (
        <div className="px-4 py-2.5 bg-emerald-50 border-b border-emerald-200 text-emerald-900 text-xs flex items-center justify-between animate-in fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="font-medium">{feedbackToast.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedbackToast(null)}
            className="text-emerald-700 hover:text-emerald-900 text-xs p-1"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Header & Controls Bar */}
      <div className="p-4 border-b border-[var(--line-2)]">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h2 className="text-base font-semibold text-[var(--ink)] tracking-tight">
                Attendee Roster
              </h2>
              <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-[var(--fg-2)] font-medium">
                {filteredBookings.length} Bookings
              </span>
            </div>
            <p className="text-xs text-[var(--dim)]">
              Live booking verification, candidate check-ins, and attendance logs.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => setIsWalkInModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold text-[var(--ink)] bg-[var(--yellow)] hover:bg-[#fff952] transition-colors shadow-2xs cursor-pointer"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Register Candidate</span>
            </button>
          </div>
        </div>

        {/* Filter Controls Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mt-4 pt-3 border-t border-[var(--line-2)]">
          <div className="flex flex-col sm:flex-row items-center gap-2.5 w-full sm:w-auto">
            {/* Search Input */}
            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-[var(--dim)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search candidate name, email..."
                className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-[var(--line-2)] text-xs text-[var(--ink)] placeholder:text-[var(--dim)] focus:border-[var(--yellow)] focus:outline-none bg-white transition-colors"
              />
            </div>

            {/* Session Filter Select */}
            <div className="w-full sm:w-56">
              <CustomSelect
                value={selectedSessionId ? String(selectedSessionId) : 'all'}
                onChange={(val) =>
                  onSessionFilterChange(val === 'all' ? null : parseInt(val, 10))
                }
                options={[
                  { value: 'all', label: `All Dates (${bookings.length})` },
                  ...sessions.map((s) => ({
                    value: String(s.id),
                    label: s.label,
                  })),
                ]}
              />
            </div>
          </div>

          {/* Status Tabs */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setAttendanceFilter('all')}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                attendanceFilter === 'all'
                  ? 'bg-white text-[var(--ink)] shadow-2xs'
                  : 'text-[var(--fg-2)] hover:text-[var(--ink)]'
              }`}
            >
              All
            </button>
            <button
              type="button"
              onClick={() => setAttendanceFilter('attended')}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                attendanceFilter === 'attended'
                  ? 'bg-white text-[var(--ink)] shadow-2xs'
                  : 'text-[var(--fg-2)] hover:text-[var(--ink)]'
              }`}
            >
              Attended
            </button>
            <button
              type="button"
              onClick={() => setAttendanceFilter('registered')}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                attendanceFilter === 'registered'
                  ? 'bg-white text-[var(--ink)] shadow-2xs'
                  : 'text-[var(--fg-2)] hover:text-[var(--ink)]'
              }`}
            >
              Registered
            </button>
            <button
              type="button"
              onClick={() => setAttendanceFilter('cancelled')}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                attendanceFilter === 'cancelled'
                  ? 'bg-white text-[var(--ink)] shadow-2xs'
                  : 'text-[var(--fg-2)] hover:text-[var(--ink)]'
              }`}
            >
              Cancelled
            </button>
          </div>
        </div>
      </div>

      {/* Bulk Action Bar (when rows are selected) */}
      {selectedIds.size > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-[var(--ink)] text-white border-b border-slate-800 animate-in fade-in">
          <div className="flex items-center gap-2.5">
            <span className="w-2 h-2 rounded-full bg-[var(--yellow)] animate-pulse" />
            <span className="text-xs font-semibold text-slate-100">
              {selectedIds.size} {selectedIds.size === 1 ? 'booking' : 'bookings'} selected
            </span>
            <button
              type="button"
              onClick={() => setSelectedIds(new Set())}
              className="px-2 py-1 rounded-md text-[11px] font-medium text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              Deselect All
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setConfirmAttendance({
                  bookings: selectedBookingsList,
                  targetAttended: true,
                })
              }
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white transition-colors cursor-pointer flex items-center gap-1.5 shadow-2xs"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Mark Attended ({selectedIds.size})</span>
            </button>
            <button
              type="button"
              onClick={() =>
                setConfirmAttendance({
                  bookings: selectedBookingsList,
                  targetAttended: false,
                })
              }
              className="px-3 py-1.5 rounded-lg text-xs font-medium bg-white/10 hover:bg-white/20 text-slate-100 transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <Undo2 className="w-3.5 h-3.5" />
              <span>Undo Attendance</span>
            </button>
            <button
              type="button"
              onClick={() => setBatchMoveOpen(true)}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[var(--yellow)] hover:bg-[#fff952] text-[var(--ink)] transition-colors cursor-pointer flex items-center gap-1.5 shadow-2xs"
            >
              <ArrowRightLeft className="w-3.5 h-3.5" />
              <span>Move Session</span>
            </button>
            <button
              type="button"
              onClick={() => setBatchRejectOpen(true)}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 border border-rose-400/30 transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <Ban className="w-3.5 h-3.5" />
              <span>Reject / Cancel</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setDeleteConfirmationText('')
                setBatchDeleteOpen(true)
              }}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-600 hover:bg-red-700 text-white transition-colors cursor-pointer flex items-center gap-1.5 shadow-2xs"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete ({selectedIds.size})</span>
            </button>
          </div>
        </div>
      )}

      {/* Roster Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[var(--line-2)] bg-[var(--canvas-subtle)] text-[11px] font-mono uppercase tracking-wider text-[var(--fg-3)]">
              <th scope="col" className="w-10 px-3 py-3 text-center">
                <input
                  type="checkbox"
                  checked={allFilteredSelected}
                  onChange={toggleSelectAll}
                  aria-label="Select all visible bookings"
                  className="rounded border-[var(--line)] accent-[var(--ink)] cursor-pointer"
                />
              </th>
              <th className="px-4 py-3 font-semibold">Candidate</th>
              <th className="px-3 py-3 font-semibold">Contact</th>
              <th className="px-3 py-3 font-semibold">Background</th>
              <th className="px-3 py-3 font-semibold">Session</th>
              <th className="px-3 py-3 font-semibold">Booking Date</th>
              <th className="px-4 py-3 font-semibold text-right">Attendance & Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--line-2)] text-xs text-[var(--ink)]">
            {filteredBookings.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-12 text-center text-[var(--dim)]">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <Calendar className="w-8 h-8 text-[var(--dim)]/50" />
                    <p className="text-sm font-medium">No candidate bookings found</p>
                    <p className="text-xs text-[var(--fg-2)]">
                      {search
                        ? 'Try clearing your search query.'
                        : 'Register a candidate or adjust your filter to view bookings.'}
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              filteredBookings.map((b) => {
                const isWorking = isPending && activeBookingId === b.id

                return (
                  <tr
                    key={b.id}
                    className={`hover:bg-slate-50/60 transition-colors group ${
                      selectedIds.has(b.id) ? 'bg-amber-50/40' : ''
                    }`}
                  >
                    {/* 0. Selection Checkbox */}
                    <td className="w-10 px-3 py-3 text-center">
                      <input
                        type="checkbox"
                        checked={selectedIds.has(b.id)}
                        onChange={() => toggleSelectRow(b.id)}
                        aria-label={`Select booking for ${b.name}`}
                        className="rounded border-[var(--line)] accent-[var(--ink)] cursor-pointer"
                      />
                    </td>

                    {/* 1. Candidate Avatar & Name */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-[var(--ink)] text-[var(--yellow)] font-bold text-xs flex items-center justify-center shrink-0">
                          {getInitials(b.name)}
                        </div>
                        <div>
                          <div className="font-semibold text-xs text-[var(--ink)]">
                            {b.name}
                          </div>
                          {b.convertedToStudent && (
                            <span className="inline-flex items-center gap-1 text-[10px] text-emerald-700 font-medium">
                              <Check className="w-3 h-3 text-emerald-600" />
                              <span>Enrolled Student</span>
                            </span>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* 2. Contact: Email & Phone */}
                    <td className="px-3 py-3">
                      <div className="text-xs text-[var(--ink)]">{b.email}</div>
                      <div className="text-[11px] text-[var(--dim)] font-mono">
                        {b.phone}
                      </div>
                    </td>

                    {/* 3. Background Pill */}
                    <td className="px-3 py-3">
                      {b.background ? (
                        <span className="inline-block px-2 py-0.5 rounded-md text-[11px] font-medium bg-[var(--canvas-subtle)] text-[var(--fg-2)] truncate max-w-[130px]">
                          {b.background}
                        </span>
                      ) : (
                        <span className="text-[11px] text-[var(--dim)] italic">
                          Not provided
                        </span>
                      )}
                    </td>

                    {/* 4. Booked Session Date */}
                    <td className="px-3 py-3">
                      <div className="font-medium text-xs text-[var(--ink)]">
                        {b.sessionLabel}
                      </div>
                      <div className="text-[11px] text-[var(--dim)]">
                        10:30 AM – 12:30 PM
                      </div>
                    </td>

                    {/* 5. Booking Date */}
                    <td className="px-3 py-3 text-xs text-[var(--dim)]">
                      {formatDate(b.createdAt)}
                    </td>

                    {/* 6. Interactive Attendance Toggle & Actions */}
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center justify-end gap-2">
                        {b.status === 'cancelled' ? (
                          <div className="inline-flex items-center gap-1.5">
                            <span
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-rose-50 text-rose-800 border border-rose-200"
                              title={b.cancellationReason ? `Reason: ${b.cancellationReason}` : 'Cancelled / Rejected'}
                            >
                              <Ban className="w-3 h-3 text-rose-600" />
                              <span>Cancelled</span>
                            </span>
                          </div>
                        ) : b.attended ? (
                          <div className="inline-flex items-center gap-1.5">
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-800 border border-emerald-200">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                              <span>Attended</span>
                            </span>
                            <button
                              type="button"
                              disabled={isWorking || isDeletingBooking}
                              onClick={() => promptToggleAttendance(b, false)}
                              className="px-2 py-0.5 rounded-md text-[11px] text-red-600 hover:bg-red-50 border border-transparent hover:border-red-200 transition-colors cursor-pointer"
                              title="Mark as No-Show"
                            >
                              Undo
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1.5">
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-amber-50 text-amber-800 border border-amber-200">
                              <span>Registered</span>
                            </span>
                            <button
                              type="button"
                              disabled={isWorking || isDeletingBooking}
                              onClick={() => promptToggleAttendance(b, true)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 transition-colors cursor-pointer"
                            >
                              {isWorking ? (
                                <Loader2 className="w-3 h-3 animate-spin" />
                              ) : (
                                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                              )}
                              <span>Mark Attended</span>
                            </button>
                          </div>
                        )}

                        {/* Move / Reschedule to Another Session Date */}
                        <button
                          type="button"
                          disabled={isWorking || isDeletingBooking}
                          onClick={() => setMovingBooking(b)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-amber-700 hover:bg-amber-50 border border-transparent hover:border-amber-200 transition-colors cursor-pointer"
                          title="Move candidate to another session date"
                          aria-label={`Move booking for ${b.name}`}
                        >
                          <ArrowRightLeft className="w-3.5 h-3.5" />
                        </button>

                        {/* Reject / Cancel Booking (Only if active) */}
                        {b.status !== 'cancelled' && (
                          <button
                            type="button"
                            disabled={isWorking || isDeletingBooking}
                            onClick={() => setRejectingBooking(b)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition-colors cursor-pointer"
                            title="Reject / Cancel booking (e.g. batch capacity reached)"
                            aria-label={`Reject booking for ${b.name}`}
                          >
                            <Ban className="w-3.5 h-3.5" />
                          </button>
                        )}

                        {/* Delete Booking Entry (Permanent with wrong-click proof modal) */}
                        <button
                          type="button"
                          disabled={isWorking || isDeletingBooking}
                          onClick={() => {
                            setDeletingBooking(b)
                            setDeleteConfirmationText('')
                          }}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition-colors cursor-pointer"
                          title="Delete booking entry permanently"
                          aria-label={`Delete booking for ${b.name}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Confirmation Modal for Check-in / Undo Attendance */}
      {confirmAttendance && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#081330]/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div
            className="bg-white rounded-3xl border border-[var(--line-2)] shadow-2xl w-full max-w-md overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="px-6 py-5 border-b border-[var(--line)] flex items-center justify-between bg-[var(--canvas-subtle)]">
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-2xl flex items-center justify-center ${
                    confirmAttendance.targetAttended
                      ? 'bg-emerald-50 text-emerald-600 border border-emerald-200'
                      : 'bg-rose-50 text-rose-600 border border-rose-200'
                  }`}
                >
                  {confirmAttendance.targetAttended ? (
                    <UserCheck className="w-5 h-5" />
                  ) : (
                    <Undo2 className="w-5 h-5" />
                  )}
                </div>
                <div>
                  <span className="font-mono text-2xs uppercase tracking-wider text-[var(--fg-3)] font-semibold">
                    Attendance Action
                  </span>
                  <h2 className="text-lg font-bold text-[var(--ink)] tracking-tight">
                    {confirmAttendance.bookings.length > 1
                      ? confirmAttendance.targetAttended
                        ? `Confirm Check-in (${confirmAttendance.bookings.length})`
                        : `Undo Check-in (${confirmAttendance.bookings.length})`
                      : confirmAttendance.targetAttended
                      ? 'Confirm Attendance Check-in'
                      : 'Undo Attendance Check-in'}
                  </h2>
                </div>
              </div>
              <button
                type="button"
                disabled={isPending}
                onClick={() => setConfirmAttendance(null)}
                className="w-8 h-8 rounded-full border border-[var(--line)] flex items-center justify-center text-[var(--fg-2)] hover:text-[var(--ink)] hover:bg-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="p-6 space-y-4 text-xs">
              {confirmAttendance.bookings.length > 1 ? (
                <div className="p-3.5 rounded-xl bg-slate-50 border border-[var(--line-2)] space-y-1">
                  <div className="font-semibold text-sm text-[var(--ink)]">
                    {confirmAttendance.bookings.length} Selected Candidates
                  </div>
                  <div className="text-[11px] text-[var(--fg-2)] max-h-24 overflow-y-auto space-y-0.5">
                    {confirmAttendance.bookings.map((b) => (
                      <div key={b.id}>
                        • {b.name} ({b.sessionLabel})
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="p-3.5 rounded-xl bg-slate-50 border border-[var(--line-2)]">
                  <div className="font-semibold text-sm text-[var(--ink)]">
                    {confirmAttendance.bookings[0].name}
                  </div>
                  <div className="text-[11px] text-[var(--fg-2)] mt-0.5">
                    {confirmAttendance.bookings[0].email} · {confirmAttendance.bookings[0].phone}
                  </div>
                  <div className="text-[11px] text-[var(--dim)] font-mono mt-1">
                    Session: {confirmAttendance.bookings[0].sessionLabel}
                  </div>
                </div>
              )}

              {confirmAttendance.targetAttended ? (
                <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 leading-relaxed text-[11.5px] flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    {confirmAttendance.bookings.length > 1 ? (
                      <>
                        Mark all <strong>{confirmAttendance.bookings.length} active bookings</strong> as attended?
                        This records their physical presence at the studio.
                      </>
                    ) : (
                      <>
                        Mark <strong>{confirmAttendance.bookings[0].name}</strong> as attended? This records
                        their physical presence at the studio and advances Gate 5 in their admissions dossier.
                      </>
                    )}
                  </div>
                </div>
              ) : (
                <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 leading-relaxed text-[11.5px] flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <div>
                    {confirmAttendance.bookings.length > 1 ? (
                      <>
                        Undo attendance for <strong>{confirmAttendance.bookings.length} selected bookings</strong>?
                        Their status will be reverted to <strong>Registered (No-Show)</strong>.
                      </>
                    ) : (
                      <>
                        Undo attendance for <strong>{confirmAttendance.bookings[0].name}</strong>? Their status
                        will be reverted to <strong>Registered (No-Show)</strong>.
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-[var(--line-2)] bg-[var(--canvas-subtle)] flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={isPending}
                onClick={() => setConfirmAttendance(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-[var(--fg-2)] hover:text-[var(--ink)] bg-white border border-[var(--line-2)] hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={isPending}
                onClick={handleConfirmToggleAttendance}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer shadow-2xs ${
                  confirmAttendance.targetAttended
                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                    : 'bg-rose-600 hover:bg-rose-700 text-white'
                }`}
              >
                {isPending ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Updating...</span>
                  </>
                ) : (
                  <span>
                    {confirmAttendance.targetAttended ? 'Confirm Check-in' : 'Undo Attendance'}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Move Candidate(s) to Another Session Modal */}
      <MoveBookingModal
        isOpen={!!movingBooking || batchMoveOpen}
        booking={movingBooking}
        batchBookings={batchMoveOpen ? selectedBookingsList : []}
        sessions={sessions}
        onClose={() => {
          setMovingBooking(null)
          setBatchMoveOpen(false)
        }}
        onSuccess={(targetLabel, count = 1) => {
          if (batchMoveOpen) {
            setSelectedIds(new Set())
            showToast('success', `Successfully moved ${count} candidate${count === 1 ? '' : 's'} to ${targetLabel}.`)
          } else {
            showToast('success', `Candidate successfully moved to ${targetLabel}.`)
          }
        }}
      />

      {/* Reject / Cancel Booking(s) Modal */}
      <RejectBookingModal
        isOpen={!!rejectingBooking || batchRejectOpen}
        booking={rejectingBooking}
        batchBookings={batchRejectOpen ? selectedBookingsList : []}
        onClose={() => {
          setRejectingBooking(null)
          setBatchRejectOpen(false)
        }}
        onSuccess={(count = 1) => {
          if (batchRejectOpen) {
            setSelectedIds(new Set())
            showToast('info', `${count} booking${count === 1 ? '' : 's'} marked as cancelled and seats released.`)
          } else {
            showToast('info', 'Booking marked as cancelled and seat released.')
          }
        }}
      />

      {/* Delete Booking(s) Modal (Wrong-click proof) */}
      <DeleteBookingModal
        isOpen={!!deletingBooking || batchDeleteOpen}
        mode={batchDeleteOpen ? 'batch' : 'single'}
        booking={deletingBooking}
        batchCount={selectedIds.size}
        confirmationText={deleteConfirmationText}
        setConfirmationText={setDeleteConfirmationText}
        isDeleting={isDeletingBooking}
        onClose={() => {
          if (!isDeletingBooking) {
            setDeletingBooking(null)
            setBatchDeleteOpen(false)
            setDeleteConfirmationText('')
          }
        }}
        onConfirm={handleConfirmDeleteBooking}
      />

      {/* Walk-in Booking Modal */}
      <AddBookingModal
        isOpen={isWalkInModalOpen}
        onClose={() => setIsWalkInModalOpen(false)}
        sessions={sessions}
        initialSessionId={selectedSessionId}
      />
    </div>
  )
}
