'use client'

import React, { useState, useTransition } from 'react'
import { X, Calendar, AlertCircle, Loader2 } from 'lucide-react'
import { createReadinessSessionAction, SessionStatus } from '@/app/(admin)/admin/_actions/sessionActions'
import { CustomSelect } from '@/components/ui/form/CustomSelect'

interface AddSessionModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess?: () => void
}

export default function AddSessionModal({ isOpen, onClose, onSuccess }: AddSessionModalProps) {
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  const [date, setDate] = useState('2026-12-19')
  const [label, setLabel] = useState('Sat 19 Dec 2026')
  const [timeSlot, setTimeSlot] = useState('10:30 AM – 12:30 PM')
  const [maxCapacity, setMaxCapacity] = useState(16)
  const [status, setStatus] = useState<SessionStatus>('open')
  const [notes, setNotes] = useState('')

  if (!isOpen) return null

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

    const formData = new FormData()
    formData.append('date', date)
    formData.append('label', label)
    formData.append('timeSlot', timeSlot)
    formData.append('maxCapacity', String(maxCapacity))
    formData.append('status', status)
    if (notes.trim()) {
      formData.append('notes', notes.trim())
    }

    startTransition(async () => {
      const res = await createReadinessSessionAction(formData)
      if (res.success) {
        onSuccess?.()
        onClose()
      } else {
        setError(res.error || 'Failed to create session')
      }
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#081330]/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="bg-[#ffffff] rounded-3xl border border-[var(--line-2)] shadow-2xl w-full max-w-lg overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-[var(--line)] flex items-center justify-between bg-[var(--canvas-subtle)]">
          <div>
            <span className="font-mono text-2xs uppercase tracking-wider text-[var(--fg-3)] font-semibold">
              Saturday Readiness Setup
            </span>
            <h2 className="text-xl font-bold text-[var(--ink)] tracking-tight mt-0.5">
              Add Session Date
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full border border-[var(--line)] flex items-center justify-center text-[var(--fg-2)] hover:text-[var(--ink)] hover:bg-[#ffffff] transition-colors"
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
                className="w-full px-3 py-2 rounded-xl border border-[var(--line-2)] text-xs font-mono text-[var(--ink)] focus:border-[var(--yellow)] focus:outline-none bg-[#ffffff]"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--ink)] mb-1">
                Display Label <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="e.g. Sat 19 Dec 2026"
                className="w-full px-3 py-2 rounded-xl border border-[var(--line-2)] text-xs text-[var(--ink)] focus:border-[var(--yellow)] focus:outline-none bg-[#ffffff]"
                required
              />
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
                placeholder="10:30 AM – 12:30 PM"
                className="w-full px-3 py-2 rounded-xl border border-[var(--line-2)] text-xs text-[var(--ink)] focus:border-[var(--yellow)] focus:outline-none bg-[#ffffff]"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--ink)] mb-1">
                Max Capacity
              </label>
              <input
                type="number"
                min="1"
                max="50"
                value={maxCapacity}
                onChange={(e) => setMaxCapacity(parseInt(e.target.value, 10) || 16)}
                className="w-full px-3 py-2 rounded-xl border border-[var(--line-2)] text-xs font-mono text-[var(--ink)] focus:border-[var(--yellow)] focus:outline-none bg-[#ffffff]"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--ink)] mb-1">
              Initial Status
            </label>
            <CustomSelect
              value={status}
              onChange={(val) => setStatus(val as SessionStatus)}
              options={[
                { value: 'open', label: 'Open (Accepting Registrations)', dotColor: 'bg-emerald-500' },
                { value: 'full', label: 'Full (Waitlist / Cap Reached)', dotColor: 'bg-amber-500' },
                { value: 'completed', label: 'Completed', dotColor: 'bg-slate-400' },
                { value: 'cancelled', label: 'Cancelled', dotColor: 'bg-red-500' },
              ]}
              sizeVariant="sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--ink)] mb-1">
              Internal Notes (Optional)
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Conducted by Lead AI Mentor in Design Studio 1"
              rows={2}
              className="w-full px-3 py-2 rounded-xl border border-[var(--line-2)] text-xs text-[var(--ink)] placeholder:text-[var(--dim)] focus:border-[var(--yellow)] focus:outline-none bg-[#ffffff]"
            />
          </div>

          <div className="pt-3 border-t border-[var(--line)] flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={isPending}
              className="px-4 py-2 rounded-xl text-xs font-medium text-[var(--fg-2)] hover:text-[var(--ink)] hover:bg-[var(--canvas-subtle)] border border-[var(--line)] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-bold text-[var(--ink)] bg-[var(--yellow)] hover:bg-[#fff73b] shadow-sm transition-all focus:outline-none disabled:opacity-50"
            >
              {isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>Add Session</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
