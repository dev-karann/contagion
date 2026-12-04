'use client'

import React from 'react'
import { X, AlertCircle, Loader2, Check } from 'lucide-react'
import { CohortStatus } from '@/app/(admin)/admin/_actions/cohortActions'

export interface CohortConfirmConfig {
  cohortId: number
  cohortName: string
  newStatus: CohortStatus
  currentStatus: CohortStatus
}

interface CohortConfirmModalProps {
  config: CohortConfirmConfig | null
  isPending: boolean
  onClose: () => void
  onConfirm: () => Promise<void>
}

export default function CohortConfirmModal({
  config,
  isPending,
  onClose,
  onConfirm,
}: CohortConfirmModalProps) {
  if (!config) return null

  const { cohortName, newStatus, currentStatus } = config

  const getStatusLabel = (st: CohortStatus) => {
    switch (st) {
      case 'open':
        return 'Open for Applications'
      case 'waitlist':
        return 'Waitlist Only'
      case 'in_session':
        return 'In Session'
      case 'completed':
        return 'Completed'
      default:
        return st
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#081330]/60 backdrop-blur-xs animate-in fade-in duration-200 font-sans">
      <div className="bg-white rounded-3xl border border-[var(--line-2)] shadow-2xl w-full max-w-md overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-6 pt-6 pb-4 flex items-start justify-between border-b border-[var(--line-2)]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[var(--yellow)]/30 text-[var(--ink)] flex items-center justify-center shrink-0">
              <AlertCircle className="w-5 h-5 text-[var(--ink)]" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[var(--ink)]">Change Cohort Status</h3>
              <p className="text-xs text-[var(--fg-2)] mt-0.5">Please confirm the admission workflow change</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isPending}
            className="p-1.5 rounded-full text-[var(--fg-3)] hover:text-[var(--ink)] hover:bg-[var(--canvas-subtle)] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-4">
          <p className="text-xs text-[var(--fg-2)] leading-relaxed">
            You are changing the status of <strong className="text-[var(--ink)] font-semibold">{cohortName}</strong> from{' '}
            <span className="font-mono text-3xs font-semibold px-2 py-0.5 rounded bg-slate-100 text-[var(--ink)] uppercase">
              {getStatusLabel(currentStatus)}
            </span>{' '}
            to{' '}
            <span className="font-mono text-3xs font-semibold px-2 py-0.5 rounded bg-[var(--yellow)] text-[var(--ink)] uppercase">
              {getStatusLabel(newStatus)}
            </span>
            .
          </p>

          <div className="rounded-xl bg-[var(--canvas-subtle)] border border-[var(--line-2)] p-3.5 text-xs text-[var(--fg-2)] space-y-1">
            <span className="font-semibold text-[var(--ink)] block">Admissions Impact:</span>
            {newStatus === 'open' && (
              <span>This cohort will be open for student applications on the public website and student portal.</span>
            )}
            {newStatus === 'waitlist' && (
              <span>New applicants will be placed on the waitlist queue instead of direct seat reservation.</span>
            )}
            {newStatus === 'in_session' && (
              <span>Applications lock and active term operations begin for enrolled candidates.</span>
            )}
            {newStatus === 'completed' && (
              <span>This cohort will be marked finished and archived in reports.</span>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 bg-[var(--canvas-subtle)]/60 border-t border-[var(--line-2)] flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            disabled={isPending}
            className="px-4 py-2 rounded-xl text-xs font-medium text-[var(--fg-2)] hover:text-[var(--ink)] hover:bg-white border border-transparent hover:border-[var(--line-2)] transition-colors cursor-pointer disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isPending}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-[var(--ink)] bg-[var(--yellow)] hover:bg-[#fff73b] transition-colors cursor-pointer disabled:opacity-50 shadow-2xs"
          >
            {isPending ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Check className="w-3.5 h-3.5" />
            )}
            <span>Confirm Status Change</span>
          </button>
        </div>
      </div>
    </div>
  )
}
