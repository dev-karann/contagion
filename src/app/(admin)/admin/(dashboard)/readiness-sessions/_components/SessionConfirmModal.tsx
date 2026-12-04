'use client'

import React, { useState } from 'react'
import {
  X,
  AlertCircle,
  Ban,
  RotateCcw,
  ToggleLeft,
  ToggleRight,
  Loader2,
  Users,
  MailCheck,
} from 'lucide-react'
import { SessionWithCount } from './SessionCard'

export interface SessionConfirmConfig {
  type: 'skip' | 'toggle' | 'restore'
  session: SessionWithCount
  nextSessionLabel?: string
}

interface SessionConfirmModalProps {
  config: SessionConfirmConfig | null
  isPending: boolean
  onClose: () => void
  onConfirmSkip: (session: SessionWithCount, autoMove: boolean) => Promise<void>
  onConfirmToggle: (session: SessionWithCount) => Promise<void>
  onConfirmRestore: (session: SessionWithCount) => Promise<void>
}

export default function SessionConfirmModal({
  config,
  isPending,
  onClose,
  onConfirmSkip,
  onConfirmToggle,
  onConfirmRestore,
}: SessionConfirmModalProps) {
  const [autoMove, setAutoMove] = useState(true)

  if (!config) return null

  const { type, session, nextSessionLabel } = config
  const bookingsCount = session.bookingsCount || 0

  const handleConfirm = async () => {
    if (type === 'skip') {
      await onConfirmSkip(session, autoMove)
    } else if (type === 'toggle') {
      await onConfirmToggle(session)
    } else if (type === 'restore') {
      await onConfirmRestore(session)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#081330]/60 backdrop-blur-sm animate-in fade-in duration-200 font-sans">
      <div
        className="bg-white rounded-3xl border border-[var(--line-2)] shadow-2xl w-full max-w-lg overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-6 py-5 border-b border-[var(--line)] flex items-center justify-between bg-[var(--canvas-subtle)]">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-2xl flex items-center justify-center ${
                type === 'skip'
                  ? 'bg-rose-50 text-rose-600 border border-rose-200'
                  : type === 'restore'
                  ? 'bg-blue-50 text-blue-600 border border-blue-200'
                  : session.status === 'open'
                  ? 'bg-amber-50 text-amber-600 border border-amber-200'
                  : 'bg-emerald-50 text-emerald-600 border border-emerald-200'
              }`}
            >
              {type === 'skip' && <Ban className="w-5 h-5" />}
              {type === 'restore' && <RotateCcw className="w-5 h-5" />}
              {type === 'toggle' && session.status === 'open' && (
                <ToggleLeft className="w-5 h-5" />
              )}
              {type === 'toggle' && session.status !== 'open' && (
                <ToggleRight className="w-5 h-5" />
              )}
            </div>
            <div>
              <span className="font-mono text-2xs uppercase tracking-wider text-[var(--fg-3)] font-semibold">
                Confirm Action
              </span>
              <h2 className="text-lg font-bold text-[var(--ink)] tracking-tight">
                {type === 'skip' && 'Skip Saturday Session'}
                {type === 'restore' && 'Restore Saturday Session'}
                {type === 'toggle' &&
                  (session.status === 'open'
                    ? 'Mark Session as Full'
                    : 'Re-open Session for Bookings')}
              </h2>
            </div>
          </div>

          <button
            type="button"
            disabled={isPending}
            onClick={onClose}
            className="w-8 h-8 rounded-full border border-[var(--line)] flex items-center justify-center text-[var(--fg-2)] hover:text-[var(--ink)] hover:bg-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Content Body */}
        <div className="p-6 space-y-4 text-xs">
          {/* Target session identification */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-[var(--line-2)] flex items-center justify-between">
            <div>
              <span className="text-[var(--fg-3)] text-2xs uppercase tracking-wider block font-mono">
                Target Date & Time
              </span>
              <span className="text-sm font-semibold text-[var(--ink)]">
                {session.label}
              </span>
            </div>
            <div className="text-right">
              <span className="text-[var(--dim)] text-2xs block">Slot</span>
              <span className="font-medium text-[var(--fg-2)]">
                {session.timeSlot}
              </span>
            </div>
          </div>

          {/* TYPE: SKIP */}
          {type === 'skip' && (
            <div className="space-y-3.5">
              <p className="text-[var(--fg-2)] leading-relaxed">
                Skipping this date marks the session as cancelled, archives it under the{' '}
                <strong className="text-[var(--ink)]">Skipped Dates</strong> tab, and removes it
                from public studio visit registration forms.
              </p>

              {bookingsCount > 0 ? (
                <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/80 space-y-3">
                  <div className="flex items-center gap-2 text-amber-900 font-semibold text-xs">
                    <Users className="w-4 h-4 text-amber-700 shrink-0" />
                    <span>
                      {bookingsCount} registered candidate
                      {bookingsCount > 1 ? 's' : ''} currently booked
                    </span>
                  </div>

                  <p className="text-amber-800 text-[11.5px] leading-relaxed">
                    Candidates registered for this session need a new date to attend their
                    in-person readiness assessment.
                  </p>

                  {nextSessionLabel ? (
                    <label className="flex items-start gap-2.5 p-3 rounded-xl bg-white border border-amber-200 cursor-pointer transition-colors hover:border-amber-300">
                      <input
                        type="checkbox"
                        checked={autoMove}
                        onChange={(e) => setAutoMove(e.target.checked)}
                        className="mt-0.5 rounded border-amber-400 text-[var(--ink)] focus:ring-0 focus:border-[var(--yellow)] cursor-pointer"
                      />
                      <div className="text-xs">
                        <span className="font-semibold text-[var(--ink)] block">
                          Auto-transfer candidates to next open batch ({nextSessionLabel})
                        </span>
                        <span className="text-[11px] text-[var(--fg-2)] block mt-0.5">
                          Sends an automated courtesy email to each candidate with their new date,
                          time slot, campus address, and WhatsApp contact.
                        </span>
                      </div>
                    </label>
                  ) : (
                    <div className="p-2.5 rounded-lg bg-amber-100/60 text-amber-900 text-[11px] flex items-center gap-2">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0 text-amber-700" />
                      <span>
                        No subsequent open upcoming session found. Candidates will remain assigned to
                        this date until a new session is scheduled.
                      </span>
                    </div>
                  )}

                  {autoMove && nextSessionLabel && (
                    <div className="flex items-center gap-2 text-[11px] text-emerald-800 bg-emerald-50 px-3 py-2 rounded-lg border border-emerald-200">
                      <MailCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>
                        Reschedule confirmation emails will be sent immediately upon confirmation.
                      </span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-3.5 rounded-xl bg-slate-50 border border-[var(--line-2)] text-[var(--fg-2)] text-[11.5px]">
                  No candidates are currently registered for this date. It can be safely skipped or
                  re-activated at any time.
                </div>
              )}
            </div>
          )}

          {/* TYPE: TOGGLE STATUS */}
          {type === 'toggle' && (
            <div className="space-y-3">
              {session.status === 'open' ? (
                <>
                  <p className="text-[var(--fg-2)] leading-relaxed">
                    Are you sure you want to mark <strong className="text-[var(--ink)]">{session.label}</strong> as full?
                  </p>
                  <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-[11.5px] leading-relaxed flex items-start gap-2.5">
                    <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                    <div>
                      This session will remain in the upcoming schedule but will be locked so
                      applicants cannot select it on public discovery tour and readiness forms.
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <p className="text-[var(--fg-2)] leading-relaxed">
                    Are you sure you want to re-open <strong className="text-[var(--ink)]">{session.label}</strong>?
                  </p>
                  <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-[11.5px] leading-relaxed flex items-start gap-2.5">
                    <ToggleRight className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      This session will be unlocked and made available again for applicant
                      registrations up to its capacity ({session.maxCapacity || 16} seats).
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* TYPE: RESTORE */}
          {type === 'restore' && (
            <div className="space-y-3">
              <p className="text-[var(--fg-2)] leading-relaxed">
                Are you sure you want to restore <strong className="text-[var(--ink)]">{session.label}</strong> to active schedule?
              </p>
              <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-200 text-blue-900 text-[11.5px] leading-relaxed flex items-start gap-2.5">
                <RotateCcw className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <div>
                  This session will be marked as <strong>Open</strong>, moved back to Upcoming Dates,
                  and will accept candidate studio bookings again.
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer Controls */}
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
            onClick={handleConfirm}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer shadow-2xs ${
              type === 'skip'
                ? 'bg-rose-600 hover:bg-rose-700 text-white'
                : type === 'restore'
                ? 'bg-blue-600 hover:bg-blue-700 text-white'
                : session.status === 'open'
                ? 'bg-amber-600 hover:bg-amber-700 text-white'
                : 'bg-emerald-600 hover:bg-emerald-700 text-white'
            }`}
          >
            {isPending ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Processing...</span>
              </>
            ) : (
              <>
                {type === 'skip' && (
                  <span>
                    {bookingsCount > 0 && autoMove && nextSessionLabel
                      ? `Skip & Move ${bookingsCount} Candidate${bookingsCount > 1 ? 's' : ''}`
                      : 'Confirm Skip'}
                  </span>
                )}
                {type === 'restore' && <span>Restore Session</span>}
                {type === 'toggle' && (
                  <span>
                    {session.status === 'open' ? 'Lock as Full' : 'Re-open Session'}
                  </span>
                )}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
