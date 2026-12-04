'use client'

import React, { useState, useEffect, useTransition } from 'react'
import { X, Pencil, AlertCircle, Loader2 } from 'lucide-react'
import { updateReadinessSessionAction } from '@/app/(admin)/admin/_actions/sessionActions'
import { SessionWithCount } from './SessionCard'

interface EditSessionModalProps {
  session: SessionWithCount | null
  onClose: () => void
  onSuccess?: () => void
}

export default function EditSessionModal({
  session,
  onClose,
  onSuccess,
}: EditSessionModalProps) {
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  // Editable fields (initialized from the current session)
  const dateISO = session
    ? new Date(session.date).toISOString().split('T')[0]
    : ''

  const [date, setDate] = useState(dateISO)
  const [label, setLabel] = useState(session?.label || '')
  const [timeSlot, setTimeSlot] = useState(session?.timeSlot || '10:30 AM – 12:30 PM')
  const [maxCapacity, setMaxCapacity] = useState(session?.maxCapacity || 16)
  const [notes, setNotes] = useState(session?.notes || '')

  useEffect(() => {
    if (session) {
      const iso = new Date(session.date).toISOString().split('T')[0]
      setDate(iso)
      setLabel(session.label || '')
      setTimeSlot(session.timeSlot || '10:30 AM – 12:30 PM')
      setMaxCapacity(session.maxCapacity || 16)
      setNotes(session.notes || '')
      setError(null)
    }
  }, [session])

  if (!session) return null

  const handleDateChange = (val: string) => {
    setDate(val)
    if (val) {
      const d = new Date(val)
      if (!isNaN(d.getTime())) {
        const generated = d.toLocaleDateString('en-GB', {
          weekday: 'short',
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        })
        setLabel(generated)
      }
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!date) {
      setError('Session date is required')
      return
    }

    startTransition(async () => {
      const res = await updateReadinessSessionAction(session.id, {
        date,
        label: label.trim(),
        timeSlot: timeSlot.trim(),
        maxCapacity,
        notes: notes.trim() || null,
      })
      if (res.success) {
        onSuccess?.()
        onClose()
      } else {
        setError(res.error || 'Failed to update session')
      }
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#081330]/60 backdrop-blur-sm animate-in fade-in duration-200 font-sans">
      <div
        className="bg-white rounded-3xl border border-[var(--line-2)] shadow-2xl w-full max-w-lg overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-[var(--line)] flex items-center justify-between bg-[var(--canvas-subtle)]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl flex items-center justify-center bg-blue-50 text-blue-600 border border-blue-200">
              <Pencil className="w-5 h-5" />
            </div>
            <div>
              <span className="font-mono text-2xs uppercase tracking-wider text-[var(--fg-3)] font-semibold">
                Saturday Readiness Setup
              </span>
              <h2 className="text-lg font-bold text-[var(--ink)] tracking-tight">
                Edit Session Details
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full border border-[var(--line)] flex items-center justify-center text-[var(--fg-2)] hover:text-[var(--ink)] hover:bg-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-start gap-2.5 text-red-800 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[var(--ink)] mb-1">
                Date <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => handleDateChange(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[var(--line-2)] text-xs font-mono text-[var(--ink)] focus:border-[var(--yellow)] focus:outline-none bg-white"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--ink)] mb-1">
                Display Label
              </label>
              <input
                type="text"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[var(--line-2)] text-xs text-[var(--ink)] focus:border-[var(--yellow)] focus:outline-none bg-white"
              />
              <p className="text-[10.5px] text-[var(--dim)] mt-1">
                Auto-generated from date. Override to customize card title.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[var(--ink)] mb-1">
                Time Slot
              </label>
              <input
                type="text"
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[var(--line-2)] text-xs text-[var(--ink)] focus:border-[var(--yellow)] focus:outline-none bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--ink)] mb-1">
                Max Capacity (seats)
              </label>
              <input
                type="number"
                value={maxCapacity}
                onChange={(e) => setMaxCapacity(parseInt(e.target.value, 10) || 16)}
                min={1}
                max={200}
                className="w-full px-3 py-2 rounded-xl border border-[var(--line-2)] text-xs font-mono text-[var(--ink)] focus:border-[var(--yellow)] focus:outline-none bg-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--ink)] mb-1">
              Notes <span className="text-[var(--dim)] font-normal">(optional)</span>
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              placeholder="e.g. Diwali break, special guest session, portfolio review day"
              className="w-full px-3 py-2 rounded-xl border border-[var(--line-2)] text-xs text-[var(--ink)] placeholder:text-[var(--dim)] focus:border-[var(--yellow)] focus:outline-none bg-white resize-none"
            />
          </div>

          {/* Current state indicator */}
          <div className="p-3 rounded-xl bg-slate-50 border border-[var(--line-2)] flex items-center justify-between text-xs">
            <span className="text-[var(--fg-3)]">
              Session ID: <span className="font-mono text-[var(--ink)]">#{session.id}</span>
            </span>
            <span className="text-[var(--fg-3)]">
              Status: <span className="font-semibold text-[var(--ink)] capitalize">{session.status}</span>
              {' · '}
              {session.bookingsCount} booking{session.bookingsCount !== 1 ? 's' : ''}
            </span>
          </div>

          {/* Footer */}
          <div className="pt-3 border-t border-[var(--line)] flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={isPending}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-[var(--fg-2)] hover:text-[var(--ink)] bg-white border border-[var(--line-2)] hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-bold text-[var(--ink)] bg-[var(--yellow)] hover:bg-[#fff73b] shadow-sm transition-all focus:outline-none disabled:opacity-50 cursor-pointer"
            >
              {isPending ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <span>Save Changes</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
