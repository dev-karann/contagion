'use client'

import React, { useState, useTransition } from 'react'
import {
  Sparkles,
  RefreshCw,
  CheckCircle2,
  Lock,
  Calendar,
  Layers,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
} from 'lucide-react'
import {
  autoArchivePastSessionsAction,
  autoSyncAttendanceToGatesAction,
} from '@/app/(admin)/admin/_actions/sessionActions'

export default function SessionAutomationSettings() {
  const [isOpen, setIsOpen] = useState(false)
  const [isPending, startTransition] = useTransition()
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null)

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setFeedback({ type, message })
    setTimeout(() => setFeedback(null), 4000)
  }

  const handleRunArchiveScan = () => {
    startTransition(async () => {
      const res = await autoArchivePastSessionsAction()
      if (res.success) {
        showToast(
          res.archivedCount > 0
            ? `Archived ${res.archivedCount} past Saturday session(s) to 'completed'.`
            : 'All session dates are current. No past sessions needed archiving.'
        )
      } else {
        showToast(res.error || 'Failed to scan past sessions', 'error')
      }
    })
  }

  const handleSyncGates = () => {
    startTransition(async () => {
      const res = await autoSyncAttendanceToGatesAction()
      if (res.success) {
        showToast(
          res.syncedCount > 0
            ? `Synced ${res.syncedCount} attended candidate(s) to Gate 5 (Readiness cleared).`
            : 'All attended candidates are already up to date in the Admissions Pipeline.'
        )
      } else {
        showToast(res.error || 'Failed to sync candidate gates', 'error')
      }
    })
  }

  return (
    <div className="mb-6 rounded-2xl border border-[var(--line-2)] bg-white overflow-hidden shadow-2xs font-sans">
      {/* Toast Notification */}
      {feedback && (
        <div
          className={`p-3 text-xs font-semibold flex items-center justify-between border-b ${
            feedback.type === 'success'
              ? 'bg-[#132855] text-[#fffc6a] border-[#fffc6a]/30'
              : 'bg-red-950 text-red-200 border-red-800'
          }`}
        >
          <span>{feedback.message}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-[10.5px] opacity-80 hover:opacity-100"
          >
            ✕
          </button>
        </div>
      )}

      {/* Accordion Toggle Bar */}
      <div
        onClick={() => setIsOpen(!isOpen)}
        className="p-4 flex items-center justify-between cursor-pointer hover:bg-slate-50/60 transition-colors select-none"
      >
        <div className="flex items-center gap-3 min-w-0">
          <span className="w-8 h-8 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4" />
          </span>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xs font-bold text-[var(--ink)]">
                Saturday Sessions Automation & Operating Rules
              </h3>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-medium bg-emerald-50 text-emerald-800 border border-emerald-200">
                Automations Active
              </span>
            </div>
            <p className="text-[11.5px] text-[var(--fg-2)] mt-0.5">
              Auto-lock capacity on booking limits, automatic past-date archival, and live candidate Gate 5 progression.
            </p>
          </div>
        </div>

        <button
          type="button"
          className="text-[var(--dim)] hover:text-[var(--ink)] p-1 rounded-lg transition-colors"
        >
          {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
      </div>

      {/* Expanded Settings Content */}
      {isOpen && (
        <div className="p-5 border-t border-[var(--line-2)] bg-slate-50/50 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Rule 1: Capacity Auto-Lock */}
            <div className="p-4 rounded-xl border border-[var(--line-2)] bg-white shadow-2xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-amber-600" />
                  Capacity Auto-Lock
                </span>
                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                  Always On
                </span>
              </div>
              <p className="text-xs text-[var(--ink)] font-medium">
                Auto-lock session when seats reach 16
              </p>
              <p className="text-[11px] text-[var(--fg-2)] leading-relaxed">
                When confirmed attendee registrations reach the session batch capacity, the status automatically flips to <code className="text-amber-800 font-mono">full</code> to close public bookings.
              </p>
            </div>

            {/* Rule 2: Auto-Archive Past Sessions */}
            <div className="p-4 rounded-xl border border-[var(--line-2)] bg-white shadow-2xs space-y-2 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-blue-600" />
                    Past Date Archival
                  </span>
                  <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md border border-blue-200">
                    Smart Scan
                  </span>
                </div>
                <p className="text-xs text-[var(--ink)] font-medium mt-2">
                  Auto-retire finished dates to 'completed'
                </p>
                <p className="text-[11px] text-[var(--fg-2)] leading-relaxed mt-1">
                  Transitions sessions whose calendar date has elapsed out of active roster view so future Saturdays stay prioritized.
                </p>
              </div>

              <button
                type="button"
                onClick={handleRunArchiveScan}
                disabled={isPending}
                className="mt-3 w-full btn btn-sm !bg-white !text-[var(--ink)] !border !border-[var(--line-2)] hover:!bg-slate-50 flex items-center justify-center gap-1.5 text-xs font-semibold py-1.5 cursor-pointer shadow-2xs"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isPending ? 'animate-spin' : ''}`} />
                Run Archive Scan Now
              </button>
            </div>

            {/* Rule 3: Pipeline Gate 5 Sync */}
            <div className="p-4 rounded-xl border border-[var(--line-2)] bg-white shadow-2xs space-y-2 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    Admissions Sync
                  </span>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                    Gate 5 Link
                  </span>
                </div>
                <p className="text-xs text-[var(--ink)] font-medium mt-2">
                  Attended visits clear Gate 5 automatically
                </p>
                <p className="text-[11px] text-[var(--fg-2)] leading-relaxed mt-1">
                  When you check in an attendee as 'Attended', their candidate record in the Admissions Pipeline is updated to passed for Gate 5 (Readiness / In-Person Visit).
                </p>
              </div>

              <button
                type="button"
                onClick={handleSyncGates}
                disabled={isPending}
                className="mt-3 w-full btn btn-sm !bg-[var(--ink)] !text-white hover:bg-[#1b3570] flex items-center justify-center gap-1.5 text-xs font-semibold py-1.5 cursor-pointer shadow-2xs"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-[var(--yellow)]" />
                Sync Candidate Gates Now
              </button>
            </div>
          </div>

          {/* Operational Footnote */}
          <div className="flex items-center justify-between text-2xs text-[var(--fg-3)] font-mono pt-2 border-t border-[var(--line-2)]">
            <span>Session Venue: 101, Anushree Apartment, Ghole Road, Shivajinagar, Pune 411005</span>
            <span>Batch Schedule: Saturdays 10:30 AM – 12:30 PM (16 max seats)</span>
          </div>
        </div>
      )}
    </div>
  )
}
