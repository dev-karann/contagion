'use client'

import React, { useState, useTransition, useMemo, useEffect } from 'react'
import { X, UserPlus, AlertCircle, Loader2, Mail, MailCheck } from 'lucide-react'
import { createBookingAction } from '@/app/(admin)/admin/_actions/sessionActions'
import { CustomSelect } from '@/components/ui/form/CustomSelect'

interface AddBookingModalProps {
  isOpen: boolean
  onClose: () => void
  sessions: Array<{
    id: number
    label: string
    status: string
    maxCapacity?: number
    bookingsCount?: number
  }>
  initialSessionId?: number | null
  onSuccess?: () => void
}

export default function AddBookingModal({
  isOpen,
  onClose,
  sessions,
  initialSessionId,
  onSuccess,
}: AddBookingModalProps) {
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  const openSessions = useMemo(
    () => sessions.filter((s) => s.status === 'open'),
    [sessions]
  )

  const defaultSessionId = useMemo(() => {
    if (initialSessionId && openSessions.some((s) => s.id === initialSessionId)) {
      return initialSessionId
    }
    return openSessions[0]?.id || 0
  }, [initialSessionId, openSessions])

  const [sessionId, setSessionId] = useState<number>(defaultSessionId)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [background, setBackground] = useState('')
  const [sendEmailPass, setSendEmailPass] = useState(true)

  useEffect(() => {
    if (isOpen) {
      setSessionId(defaultSessionId)
      setError(null)
    }
  }, [isOpen, defaultSessionId])

  if (!isOpen) return null

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!name.trim() || !phone.trim() || !email.trim()) {
      setError('Name, phone number, and email are required')
      return
    }

    const formData = new FormData()
    formData.append('sessionId', String(sessionId))
    formData.append('name', name.trim())
    formData.append('phone', phone.trim())
    formData.append('email', email.trim())
    formData.append('sendEmail', String(sendEmailPass))
    if (background.trim()) {
      formData.append('background', background.trim())
    }

    startTransition(async () => {
      const res = await createBookingAction(formData)
      if (res.success) {
        setName('')
        setPhone('')
        setEmail('')
        setBackground('')
        onSuccess?.()
        onClose()
      } else {
        setError(res.error || 'Failed to register booking')
      }
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#081330]/60 backdrop-blur-sm animate-in fade-in duration-200 font-sans">
      <div
        className="bg-[#ffffff] rounded-3xl border border-[var(--line-2)] shadow-2xl w-full max-w-md overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-[var(--line)] flex items-center justify-between bg-[var(--canvas-subtle)]">
          <div>
            <span className="font-mono text-2xs uppercase tracking-wider text-[var(--fg-3)] font-semibold">
              Walk-in / Candidate Booking
            </span>
            <h2 className="text-xl font-bold text-[var(--ink)] tracking-tight mt-0.5">
              Register Candidate
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full border border-[var(--line)] flex items-center justify-center text-[var(--fg-2)] hover:text-[var(--ink)] hover:bg-[#ffffff] transition-colors cursor-pointer"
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

          <div>
            <label className="block text-xs font-semibold text-[var(--ink)] mb-1">
              Select Session Date <span className="text-red-500">*</span>
            </label>
            {openSessions.length === 0 ? (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs">
                No open upcoming Saturday sessions available. Please add or reopen a session date first.
              </div>
            ) : (
              <CustomSelect
                value={sessionId}
                onChange={(val) => setSessionId(Number(val))}
                options={openSessions.map((s) => {
                  const maxCap = s.maxCapacity ?? 16
                  const booked = s.bookingsCount ?? 0
                  const spotsLeft = Math.max(0, maxCap - booked)
                  return {
                    value: s.id,
                    label:
                      s.maxCapacity !== undefined
                        ? `${s.label} (${spotsLeft} spots left)`
                        : `${s.label} (${s.status})`,
                  }
                })}
                sizeVariant="sm"
              />
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--ink)] mb-1">
              Candidate Full Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--line-2)] text-xs text-[var(--ink)] focus:border-[var(--yellow)] focus:outline-none bg-[#ffffff]"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[var(--ink)] mb-1">
                Phone (+91) <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98XXXXXXXX"
                className="w-full px-3 py-2 rounded-xl border border-[var(--line-2)] text-xs font-mono text-[var(--ink)] focus:border-[var(--yellow)] focus:outline-none bg-[#ffffff]"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--ink)] mb-1">
                Email Address <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="candidate@example.com"
                className="w-full px-3 py-2 rounded-xl border border-[var(--line-2)] text-xs text-[var(--ink)] focus:border-[var(--yellow)] focus:outline-none bg-[#ffffff]"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--ink)] mb-1">
              Background / Profile
            </label>
            <input
              type="text"
              value={background}
              onChange={(e) => setBackground(e.target.value)}
              placeholder="e.g. UI/UX Designer at TCS / COEP Design Student"
              className="w-full px-3 py-2 rounded-xl border border-[var(--line-2)] text-xs text-[var(--ink)] placeholder:text-[var(--dim)] focus:border-[var(--yellow)] focus:outline-none bg-[#ffffff]"
            />
          </div>

          {/* Email Campus Pass Dispatch Option */}
          <div className="p-3.5 bg-emerald-50/70 border border-emerald-200/80 rounded-2xl">
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={sendEmailPass}
                onChange={(e) => setSendEmailPass(e.target.checked)}
                className="mt-0.5 rounded border-emerald-400 text-[var(--ink)] focus:ring-0 focus:border-[var(--yellow)] cursor-pointer"
              />
              <div className="text-xs">
                <span className="font-semibold text-emerald-950 flex items-center gap-1.5">
                  <MailCheck className="w-3.5 h-3.5 text-emerald-600" />
                  Send Saturday Campus Pass confirmation email
                </span>
                <span className="text-[11px] text-emerald-800 block mt-0.5 leading-relaxed">
                  Immediately dispatches the official studio pass email to{' '}
                  <strong className="text-emerald-950 font-medium">
                    {email.trim() || 'candidate email'}
                  </strong>{' '}
                  with venue address (Ghole Rd, Shivajinagar), session time slot, and Google Maps directions.
                </span>
              </div>
            </label>
          </div>

          <div className="pt-3 border-t border-[var(--line)] flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={isPending}
              className="px-4 py-2 rounded-xl text-xs font-medium text-[var(--fg-2)] hover:text-[var(--ink)] hover:bg-[var(--canvas-subtle)] border border-[var(--line)] transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-bold text-[var(--ink)] bg-[var(--yellow)] hover:bg-[#fff73b] shadow-sm transition-all focus:outline-none disabled:opacity-50 cursor-pointer"
            >
              {isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>Register Booking</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
