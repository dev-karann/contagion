'use client'

import React, { useState, useTransition } from 'react'
import { Ban, X, Loader2, AlertCircle, Mail, Users } from 'lucide-react'
import { BookingWithSession } from './AttendeeRosterTable'
import { rejectBookingAction } from '@/app/(admin)/admin/_actions/sessionActions'
import { batchRejectBookingsAction } from '@/app/(admin)/admin/_actions/sessionBatchActions'

export interface RejectBookingModalProps {
  isOpen: boolean
  booking?: BookingWithSession | null
  batchBookings?: BookingWithSession[]
  onClose: () => void
  onSuccess: (count?: number) => void
}

const PRESET_REASONS = [
  'Batch capacity limit reached (16 attendees strictly enforced)',
  'Candidate duplicate registration entry',
  'Candidate requested date change / cancellation',
  'Candidate unreachable / no attendance confirmation',
  'Custom note / other reason',
]

export default function RejectBookingModal({
  isOpen,
  booking,
  batchBookings = [],
  onClose,
  onSuccess,
}: RejectBookingModalProps) {
  const [selectedPreset, setSelectedPreset] = useState(PRESET_REASONS[0])
  const [customReason, setCustomReason] = useState('')
  const [sendNotice, setSendNotice] = useState(true)
  const [isPending, startTransition] = useTransition()
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const isBatch = batchBookings.length > 0
  if (!isOpen || (!booking && !isBatch)) return null

  const effectiveReason =
    selectedPreset === 'Custom note / other reason'
      ? customReason.trim() || 'Session capacity limit reached'
      : selectedPreset

  const handleConfirmReject = () => {
    setErrorMsg(null)
    startTransition(async () => {
      if (isBatch) {
        const res = await batchRejectBookingsAction(
          batchBookings.map((b) => b.id),
          effectiveReason,
          sendNotice
        )
        if (res.success) {
          onSuccess(res.rejectedCount || batchBookings.length)
          onClose()
        } else {
          setErrorMsg(res.error || 'Failed to reject selected bookings.')
        }
      } else if (booking) {
        const res = await rejectBookingAction(booking.id, effectiveReason, sendNotice)
        if (res.success) {
          onSuccess(1)
          onClose()
        } else {
          setErrorMsg(res.error || 'Failed to reject booking.')
        }
      }
    })
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="reject-booking-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150 font-sans"
    >
      <div
        className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-[var(--line-2)] overflow-hidden animate-in zoom-in-95 duration-150 flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 pb-4 flex items-start justify-between border-b border-[var(--line-2)] bg-[var(--canvas-subtle)]">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0 border border-rose-200">
              <Ban className="w-5 h-5" />
            </div>
            <div>
              <span className="font-mono text-2xs uppercase tracking-wider text-[var(--fg-3)] font-semibold">
                {isBatch ? 'Batch Capacity / Registration Filter' : 'Capacity / Registration Filter'}
              </span>
              <h3
                id="reject-booking-title"
                className="text-base font-semibold text-[var(--ink)] tracking-tight"
              >
                {isBatch
                  ? `Reject / Cancel ${batchBookings.length} Bookings`
                  : 'Reject / Cancel Session Booking'}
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

        {/* Content Body */}
        <div className="p-6 space-y-4 text-xs">
          <p className="text-[var(--fg-2)] leading-relaxed">
            {isBatch
              ? `Cancel ${batchBookings.length} selected bookings simultaneously. Reserved seats will be immediately released and sessions reopened if capacity frees up.`
              : 'Cancel this booking if the candidate cannot be accommodated or has duplicate entries. The reserved seat will be immediately released.'}
          </p>

          {/* Summary Card */}
          {isBatch ? (
            <div className="p-3.5 rounded-xl bg-rose-50/70 border border-rose-200 flex items-center gap-2.5 text-rose-900">
              <Users className="w-4 h-4 text-rose-600 shrink-0" />
              <div className="text-[11.5px]">
                <strong>{batchBookings.length} bookings</strong> will be marked as Cancelled.
              </div>
            </div>
          ) : (
            booking && (
              <div className="p-3.5 rounded-xl bg-slate-50 border border-[var(--line-2)] space-y-1">
                <div className="font-semibold text-sm text-[var(--ink)]">{booking.name}</div>
                <div className="text-[11.5px] text-[var(--fg-2)]">
                  {booking.email} · {booking.phone}
                </div>
                <div className="text-[11px] text-[var(--dim)] pt-1 font-mono">
                  Session: <span className="font-bold text-[var(--ink)]">{booking.sessionLabel}</span>
                </div>
              </div>
            )
          )}

          {/* Error Notice */}
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Reason Selection */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-[var(--ink)]">
              Reason for Cancellation / Rejection:
            </label>
            <div className="space-y-1.5">
              {PRESET_REASONS.map((reason) => (
                <label
                  key={reason}
                  className={`flex items-start gap-2 p-2 rounded-xl border text-[11.5px] cursor-pointer transition-colors ${
                    selectedPreset === reason
                      ? 'border-rose-400 bg-rose-50/50 text-[var(--ink)] font-medium'
                      : 'border-[var(--line-2)] hover:bg-slate-50 text-[var(--fg-2)]'
                  }`}
                >
                  <input
                    type="radio"
                    name="rejectReason"
                    value={reason}
                    checked={selectedPreset === reason}
                    onChange={() => setSelectedPreset(reason)}
                    className="mt-0.5 accent-rose-600 text-rose-600"
                  />
                  <span>{reason}</span>
                </label>
              ))}
            </div>

            {selectedPreset === 'Custom note / other reason' && (
              <textarea
                rows={2}
                value={customReason}
                onChange={(e) => setCustomReason(e.target.value)}
                placeholder="Enter specific explanation or note for candidate..."
                className="w-full mt-2 p-2.5 rounded-xl border border-[var(--line-2)] text-xs text-[var(--ink)] placeholder:text-[var(--dim)] focus:border-[var(--yellow)] focus:outline-none"
              />
            )}
          </div>

          {/* Email Notice Checkbox */}
          <div className="p-3 rounded-xl bg-slate-50 border border-[var(--line-2)] flex items-start gap-2.5">
            <input
              id="reject-send-notice"
              type="checkbox"
              checked={sendNotice}
              onChange={(e) => setSendNotice(e.target.checked)}
              className="mt-0.5 rounded border-[var(--line)] text-rose-600 accent-rose-600 cursor-pointer"
            />
            <label htmlFor="reject-send-notice" className="text-[11.5px] text-[var(--ink)] leading-snug cursor-pointer">
              <span className="font-semibold flex items-center gap-1">
                <Mail className="w-3 h-3 text-[var(--fg-2)]" />
                Dispatch Polite Email Notice{isBatch ? 's' : ''} to Candidate{isBatch ? 's' : ''}
              </span>
              <span className="block text-[10.5px] text-[var(--dim)] mt-0.5">
                Informs the candidate that the batch is at capacity and offers WhatsApp/email options to book a future Saturday date.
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
            disabled={isPending}
            onClick={handleConfirmReject}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 transition-all cursor-pointer shadow-2xs"
          >
            {isPending ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Processing...</span>
              </>
            ) : (
              <>
                <Ban className="w-3.5 h-3.5" />
                <span>
                  {isBatch
                    ? `Cancel ${batchBookings.length} Bookings`
                    : 'Confirm Cancellation'}
                </span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
