'use client'

import React, { useState, useTransition } from 'react'
import { Calendar, ArrowRightLeft, X, Loader2, Check, AlertCircle, Mail, Users } from 'lucide-react'
import { BookingWithSession } from './AttendeeRosterTable'
import { moveBookingToSessionAction } from '@/app/(admin)/admin/_actions/sessionActions'
import { batchMoveBookingsToSessionAction } from '@/app/(admin)/admin/_actions/sessionBatchActions'

export interface MoveBookingModalProps {
  isOpen: boolean
  booking?: BookingWithSession | null
  batchBookings?: BookingWithSession[]
  sessions: Array<{
    id: number
    label: string
    status: string
    maxCapacity?: number
    bookingsCount?: number
  }>
  onClose: () => void
  onSuccess: (targetLabel: string, count?: number) => void
}

export default function MoveBookingModal({
  isOpen,
  booking,
  batchBookings = [],
  sessions,
  onClose,
  onSuccess,
}: MoveBookingModalProps) {
  const [selectedSessionId, setSelectedSessionId] = useState<number | null>(null)
  const [sendNotice, setSendNotice] = useState(true)
  const [isPending, startTransition] = useTransition()
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const isBatch = batchBookings.length > 0
  if (!isOpen || (!booking && !isBatch)) return null

  const uniqueCurrentSessionIds = new Set(
    isBatch ? batchBookings.map((b) => b.sessionId) : booking ? [booking.sessionId] : []
  )

  // Available candidate target sessions (exclude completed, cancelled, and current session if single/all-same)
  const eligibleSessions = sessions.filter((s) => {
    if (s.status === 'cancelled' || s.status === 'completed') return false
    if (uniqueCurrentSessionIds.size === 1 && uniqueCurrentSessionIds.has(s.id)) return false
    return true
  })

  const handleConfirmMove = () => {
    if (!selectedSessionId) {
      setErrorMsg('Please select a target Saturday session date.')
      return
    }

    setErrorMsg(null)
    startTransition(async () => {
      if (isBatch) {
        const res = await batchMoveBookingsToSessionAction(
          batchBookings.map((b) => b.id),
          selectedSessionId,
          sendNotice
        )
        if (res.success) {
          onSuccess(res.newSessionLabel || 'new session', res.movedCount || batchBookings.length)
          onClose()
        } else {
          setErrorMsg(res.error || 'Failed to move selected bookings.')
        }
      } else if (booking) {
        const res = await moveBookingToSessionAction(booking.id, selectedSessionId, sendNotice)
        if (res.success) {
          onSuccess(res.newSessionLabel || 'new session', 1)
          onClose()
        } else {
          setErrorMsg(res.error || 'Failed to move candidate to session.')
        }
      }
    })
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="move-booking-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150 font-sans"
    >
      <div
        className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-[var(--line-2)] overflow-hidden animate-in zoom-in-95 duration-150 flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 pb-4 flex items-start justify-between border-b border-[var(--line-2)] bg-[var(--canvas-subtle)]">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0 border border-amber-200">
              <ArrowRightLeft className="w-5 h-5" />
            </div>
            <div>
              <span className="font-mono text-2xs uppercase tracking-wider text-[var(--fg-3)] font-semibold">
                {isBatch ? 'Batch Roster Rebalancing' : 'Roster Rebalancing'}
              </span>
              <h3
                id="move-booking-title"
                className="text-base font-semibold text-[var(--ink)] tracking-tight"
              >
                {isBatch
                  ? `Move ${batchBookings.length} Candidate${batchBookings.length === 1 ? '' : 's'} to Another Session`
                  : 'Move to Another Saturday Session'}
              </h3>
            </div>
          </div>
          <button
            type="button"
            disabled={isPending}
            onClick={onClose}
            aria-label="Close dialog"
            className="w-8 h-8 rounded-full border border-[var(--line)] flex items-center justify-center text-[var(--fg-2)] hover:text-[var(--ink)] hover:bg-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4 text-xs">
          <p className="text-[var(--fg-2)] leading-relaxed">
            {isBatch
              ? `Move all ${batchBookings.length} selected bookings to another upcoming Saturday session date. Capacities for all affected sessions will be automatically recalculated.`
              : 'Move candidate to another upcoming Saturday session date. Capacities for both sessions will be automatically recalculated.'}
          </p>

          {/* Summary Card */}
          {isBatch ? (
            <div className="p-3.5 rounded-xl bg-slate-50 border border-[var(--line-2)] flex items-center gap-2.5">
              <Users className="w-4 h-4 text-[var(--ink)] shrink-0" />
              <div className="text-[11.5px] text-[var(--ink)]">
                <strong>{batchBookings.length} bookings</strong> selected for batch transfer.
              </div>
            </div>
          ) : (
            booking && (
              <div className="p-3.5 rounded-xl bg-slate-50 border border-[var(--line-2)] space-y-1">
                <div className="font-semibold text-sm text-[var(--ink)]">{booking.name}</div>
                <div className="text-[11.5px] text-[var(--fg-2)]">
                  {booking.email} · {booking.phone}
                </div>
                <div className="text-[11px] text-[var(--dim)] pt-1 flex items-center gap-1 font-mono">
                  <span>Current Batch:</span>
                  <span className="font-bold text-[var(--ink)]">{booking.sessionLabel}</span>
                </div>
              </div>
            )
          )}

          {/* Error Message */}
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Target Session Selection */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-[var(--ink)]">
              Select Target Saturday Date:
            </label>
            {eligibleSessions.length === 0 ? (
              <p className="text-xs text-[var(--dim)] italic p-3 bg-slate-50 rounded-xl">
                No other open upcoming Saturday dates available. Please create a new session date first.
              </p>
            ) : (
              <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                {eligibleSessions.map((s) => {
                  const isSelected = selectedSessionId === s.id
                  const maxCap = s.maxCapacity || 16
                  const booked = s.bookingsCount || 0
                  const spotsLeft = Math.max(0, maxCap - booked)
                  const neededSeats = isBatch
                    ? batchBookings.filter((b) => b.sessionId !== s.id).length
                    : 1
                  const insufficientSeats = spotsLeft < neededSeats || neededSeats === 0
                  const isFull = s.status === 'full' || spotsLeft <= 0

                  return (
                    <button
                      key={s.id}
                      type="button"
                      disabled={isFull || insufficientSeats || isPending}
                      onClick={() => setSelectedSessionId(s.id)}
                      className={`w-full p-2.5 rounded-xl border text-left transition-all flex items-center justify-between cursor-pointer ${
                        isSelected
                          ? 'border-[var(--ink)] bg-slate-900 text-white shadow-xs'
                          : isFull || insufficientSeats
                          ? 'border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed opacity-70'
                          : 'border-[var(--line-2)] hover:border-[var(--ink)]/40 hover:bg-slate-50 text-[var(--ink)]'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <Calendar className={`w-3.5 h-3.5 ${isSelected ? 'text-[var(--yellow)]' : 'text-[var(--dim)]'}`} />
                        <div>
                          <div className="font-semibold text-xs">{s.label}</div>
                          <div className={`text-[10px] ${isSelected ? 'text-slate-300' : 'text-[var(--dim)]'}`}>
                            {isFull
                              ? 'Batch Full'
                              : insufficientSeats && neededSeats > 0
                              ? `Insufficient seats (${spotsLeft} left, need ${neededSeats})`
                              : `${spotsLeft} seats remaining (${booked}/${maxCap})`}
                          </div>
                        </div>
                      </div>
                      {isSelected && (
                        <div className="w-5 h-5 rounded-full bg-[var(--yellow)] text-[var(--ink)] flex items-center justify-center font-bold">
                          <Check className="w-3 h-3" />
                        </div>
                      )}
                    </button>
                  )
                })}
              </div>
            )}
          </div>

          {/* Email Notification Checkbox */}
          <div className="p-3 rounded-xl bg-slate-50 border border-[var(--line-2)] flex items-start gap-2.5">
            <input
              id="move-send-notice"
              type="checkbox"
              checked={sendNotice}
              onChange={(e) => setSendNotice(e.target.checked)}
              className="mt-0.5 rounded border-[var(--line)] text-[var(--ink)] accent-[var(--ink)] cursor-pointer"
            />
            <label htmlFor="move-send-notice" className="text-[11.5px] text-[var(--ink)] leading-snug cursor-pointer">
              <span className="font-semibold flex items-center gap-1">
                <Mail className="w-3 h-3 text-[var(--fg-2)]" />
                Dispatch Automated Reschedule Email{isBatch ? 's' : ''}
              </span>
              <span className="block text-[10.5px] text-[var(--dim)] mt-0.5">
                Sends courtesy reschedule notice with new session date, studio venue, and Google Maps direction.
              </span>
            </label>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-[var(--line-2)] bg-[var(--canvas-subtle)] flex items-center justify-end gap-2.5">
          <button
            type="button"
            disabled={isPending}
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-[var(--fg-2)] hover:text-[var(--ink)] bg-white border border-[var(--line-2)] hover:bg-slate-50 transition-colors cursor-pointer"
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={!selectedSessionId || isPending}
            onClick={handleConfirmMove}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer shadow-2xs ${
              selectedSessionId && !isPending
                ? 'bg-[var(--ink)] hover:bg-slate-800 text-white'
                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
            }`}
          >
            {isPending ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Moving...</span>
              </>
            ) : (
              <>
                <ArrowRightLeft className="w-3.5 h-3.5" />
                <span>{isBatch ? `Move ${batchBookings.length} Candidates` : 'Move Candidate'}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
