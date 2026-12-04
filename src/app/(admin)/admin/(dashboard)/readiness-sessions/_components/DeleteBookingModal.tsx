'use client'

import React from 'react'
import { Trash2, X, Loader2, Calendar, Mail, User, Phone, Users } from 'lucide-react'
import { BookingWithSession } from './AttendeeRosterTable'

export interface DeleteBookingModalProps {
  isOpen: boolean
  mode?: 'single' | 'batch'
  booking: BookingWithSession | null
  batchCount?: number
  confirmationText: string
  setConfirmationText: (val: string) => void
  isDeleting: boolean
  onClose: () => void
  onConfirm: () => void
}

export default function DeleteBookingModal({
  isOpen,
  mode = 'single',
  booking,
  batchCount = 0,
  confirmationText,
  setConfirmationText,
  isDeleting,
  onClose,
  onConfirm,
}: DeleteBookingModalProps) {
  const isBatch = mode === 'batch'
  if (!isOpen || (!isBatch && !booking) || (isBatch && batchCount <= 0)) return null

  const isEmailMatch =
    !isBatch &&
    booking &&
    confirmationText.trim().toLowerCase() === booking.email.trim().toLowerCase()
  const isDeleteKeywordMatch =
    confirmationText.trim().toUpperCase() === 'DELETE'

  const canConfirm = !isDeleting && (isBatch ? isDeleteKeywordMatch : isEmailMatch || isDeleteKeywordMatch)

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-booking-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150 font-sans"
    >
      <div
        className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-[var(--line-2)] overflow-hidden animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 pb-4 flex items-start justify-between border-b border-[var(--line-2)] bg-[var(--canvas-subtle)]">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0 border border-rose-200">
              <Trash2 className="w-5 h-5" />
            </div>
            <div>
              <span className="font-mono text-2xs uppercase tracking-wider text-[var(--fg-3)] font-semibold">
                {isBatch ? 'Batch Booking Removal' : 'Attendee Booking Removal'}
              </span>
              <h3
                id="delete-booking-title"
                className="text-base font-semibold text-[var(--ink)] tracking-tight"
              >
                {isBatch
                  ? `Delete ${batchCount} Booking Entr${batchCount === 1 ? 'y' : 'ies'}?`
                  : 'Delete Booking Entry?'}
              </h3>
            </div>
          </div>
          <button
            type="button"
            disabled={isDeleting}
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
              ? `This will permanently delete all ${batchCount} selected booking registrations from the database and free up their reserved seats.`
              : "This will permanently remove the candidate's registration for this Saturday session and free up their reserved seat in the studio."}
          </p>

          {/* Summary Card */}
          {isBatch ? (
            <div className="p-3.5 rounded-xl bg-rose-50/70 border border-rose-200 flex items-center gap-2.5 text-rose-900">
              <Users className="w-4 h-4 text-rose-600 shrink-0" />
              <div className="text-[11.5px]">
                You are about to permanently purge <strong>{batchCount} booking records</strong>.
              </div>
            </div>
          ) : (
            booking && (
              <div className="p-3.5 rounded-xl bg-slate-50 border border-[var(--line-2)] space-y-2">
                <div className="flex items-center justify-between font-semibold text-sm text-[var(--ink)]">
                  <div className="flex items-center gap-1.5 truncate">
                    <User className="w-3.5 h-3.5 text-[var(--dim)] shrink-0" />
                    <span>{booking.name}</span>
                  </div>
                  {booking.attended && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-medium">
                      Attended
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-1 text-[11.5px] text-[var(--fg-2)] pt-1 border-t border-[var(--line-2)]">
                  <div className="flex items-center justify-between">
                    <span className="text-[var(--dim)] flex items-center gap-1">
                      <Mail className="w-3 h-3 text-[var(--dim)]" />
                      Email:
                    </span>
                    <button
                      type="button"
                      onClick={() => setConfirmationText(booking.email)}
                      title="Click to auto-fill confirmation"
                      className="font-mono text-[11px] font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 px-2 py-0.5 rounded border border-rose-200 transition-colors cursor-pointer"
                    >
                      {booking.email}
                    </button>
                  </div>

                  {booking.phone && (
                    <div className="flex items-center justify-between">
                      <span className="text-[var(--dim)] flex items-center gap-1">
                        <Phone className="w-3 h-3 text-[var(--dim)]" />
                        Phone:
                      </span>
                      <span className="font-mono text-[11px] text-[var(--ink)]">{booking.phone}</span>
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-0.5">
                    <span className="text-[var(--dim)] flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-[var(--dim)]" />
                      Session Date:
                    </span>
                    <span className="font-medium text-[var(--ink)]">{booking.sessionLabel}</span>
                  </div>
                </div>
              </div>
            )
          )}

          {/* Accidental Click Prevention Notice & Input */}
          <div className="space-y-1.5 pt-1">
            <label
              htmlFor="booking-delete-confirm-input"
              className="block text-xs font-semibold text-[var(--ink)]"
            >
              {isBatch ? (
                <>
                  To confirm batch deletion, type{' '}
                  <span className="font-mono font-bold text-rose-600 bg-rose-50 px-1 py-0.2 rounded border border-rose-200">
                    DELETE
                  </span>{' '}
                  below:
                </>
              ) : (
                <>
                  To confirm deletion, type the candidate&apos;s email or{' '}
                  <span className="font-mono font-bold text-rose-600 bg-rose-50 px-1 py-0.2 rounded border border-rose-200">
                    DELETE
                  </span>{' '}
                  below:
                </>
              )}
            </label>
            <input
              id="booking-delete-confirm-input"
              type="text"
              autoFocus
              value={confirmationText}
              onChange={(e) => setConfirmationText(e.target.value)}
              placeholder={isBatch ? 'DELETE' : booking?.email}
              disabled={isDeleting}
              className="w-full px-3 py-2 text-xs font-mono rounded-xl border border-[var(--line-2)] text-[var(--ink)] placeholder:text-[var(--dim)]/60 focus:border-[var(--yellow)] focus:outline-none bg-white transition-colors"
            />
            {!isBatch && (
              <p className="text-[11px] text-[var(--dim)]">
                Pro-tip: Click on the red email chip above to auto-fill the confirmation.
              </p>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-[var(--line-2)] bg-[var(--canvas-subtle)] flex items-center justify-end gap-2.5">
          <button
            type="button"
            disabled={isDeleting}
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-[var(--fg-2)] hover:text-[var(--ink)] bg-white border border-[var(--line-2)] hover:bg-slate-50 transition-colors cursor-pointer"
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={!canConfirm}
            onClick={onConfirm}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer shadow-2xs ${
              canConfirm
                ? 'bg-rose-600 hover:bg-rose-700 text-white'
                : 'bg-rose-200 text-rose-400 cursor-not-allowed'
            }`}
          >
            {isDeleting ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Deleting...</span>
              </>
            ) : (
              <>
                <Trash2 className="w-3.5 h-3.5" />
                <span>{isBatch ? `Delete ${batchCount} Bookings` : 'Delete Booking'}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
