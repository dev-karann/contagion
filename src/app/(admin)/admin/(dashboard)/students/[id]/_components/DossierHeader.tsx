'use client'

import React from 'react'
import Image from 'next/image'
import {
  KeyRound,
  Sparkles,
  Check,
  CheckCircle2,
  Unlock,
  Trash2,
  RotateCcw,
} from 'lucide-react'
import { StatusBadge } from '../../_components/StatusBadge'

export interface DossierHeaderProps {
  name: string
  email: string
  phone: string | null
  avatar: string | null
  initials: string
  cohort: string
  assignedPod: string
  status: string
  seatConfirmed: boolean
  isVerified: boolean
  isSuspended: boolean
  scholarshipBand: string | null
  isPending: boolean
  onApproveVerification: () => void
  onRevokeVerification: () => void
  onSelectCandidate: () => void
  onRevokeOffer: () => void
  onRevertEnrolment: () => void
  onOpenPasswordModal?: () => void
  onOpenResetProgressModal: () => void
  onUnlockAttempt: () => void
  onToggleSuspension?: () => void
  onDeleteCandidate?: () => void
}

export const DossierHeader: React.FC<DossierHeaderProps> = ({
  name,
  email,
  phone,
  avatar,
  initials,
  cohort,
  assignedPod,
  status,
  seatConfirmed,
  isVerified,
  isSuspended,
  scholarshipBand,
  isPending,
  onApproveVerification,
  onRevokeVerification,
  onSelectCandidate,
  onRevokeOffer,
  onRevertEnrolment,
  onOpenPasswordModal,
  onOpenResetProgressModal,
  onUnlockAttempt,
  onToggleSuspension,
  onDeleteCandidate,
}) => {
  return (
    <div className="bg-white rounded-xl border border-[var(--line-2)] p-4 sm:p-5 shadow-2xs space-y-3.5">
      {/* Top: Avatar & Identification */}
      <div className="flex items-center gap-3.5 sm:gap-4">
        {avatar ? (
          <div className="relative w-14 h-14 rounded-2xl overflow-hidden border border-slate-200 shrink-0 bg-slate-100 shadow-2xs">
            <Image src={avatar} alt={name} fill className="object-cover" unoptimized />
          </div>
        ) : (
          <div className="w-14 h-14 rounded-2xl bg-[var(--ink)] text-[var(--yellow)] font-bold text-base flex items-center justify-center shrink-0 shadow-2xs">
            {initials}
          </div>
        )}

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-bold text-[var(--ink)] tracking-tight">
              {name}
            </h2>
            <StatusBadge status={status} seatConfirmed={seatConfirmed} />
            {scholarshipBand === 'higher_100' && (
              <span className="px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold bg-[#BFD3EE] text-[var(--ink)] border border-[#a8c4e6]">
                Higher Readiness
              </span>
            )}
            {isSuspended && (
              <span className="px-2 py-0.5 rounded-full text-[10.5px] font-semibold bg-red-100 text-red-700 border border-red-200">
                Suspended
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--fg-2)] mt-1">
            <span className="font-mono text-[11.5px]">{email}</span>
            {phone && (
              <>
                <span className="text-[var(--dim)]">•</span>
                <span>{phone}</span>
              </>
            )}
            <span className="text-[var(--dim)]">•</span>
            <span className="capitalize">{cohort.replace(/-/g, ' ')}</span>
            {assignedPod !== 'unassigned' && (
              <>
                <span className="text-[var(--dim)]">•</span>
                <span>Pod {assignedPod}</span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Action Toolbar: Dedicated full-width responsive row with flex-wrap to prevent overflow */}
      <div className="pt-3 border-t border-[var(--line-2)] flex flex-wrap items-center justify-between gap-2.5">
        {/* Tier 1: Primary Lifecycle Decision Actions */}
        <div className="flex flex-wrap items-center gap-2">
          {!isVerified ? (
            <button
              type="button"
              onClick={onApproveVerification}
              disabled={isPending}
              className="py-1.5 px-3.5 rounded-xl text-xs font-semibold bg-[var(--yellow)] hover:bg-[#fff952] text-[var(--ink)] shadow-2xs transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>Approve Verification</span>
            </button>
          ) : (
            <div className="py-1.5 pl-3 pr-1.5 rounded-xl text-xs font-medium bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center gap-1.5 shadow-2xs">
              <Check className="w-3.5 h-3.5 text-emerald-600" />
              <span>Verification Approved</span>
              <button
                type="button"
                onClick={onRevokeVerification}
                disabled={isPending}
                className="ml-1 text-[10.5px] font-semibold text-emerald-700 hover:text-red-700 hover:bg-emerald-100 px-1.5 py-0.5 rounded transition-colors cursor-pointer"
                title="Revoke Verification (Undo)"
              >
                Undo
              </button>
            </div>
          )}

          {status !== 'selected' && status !== 'enrolled' ? (
            <button
              type="button"
              onClick={onSelectCandidate}
              disabled={isPending}
              className="py-1.5 px-3.5 rounded-xl text-xs font-medium border border-[var(--line-2)] bg-white text-[var(--ink)] hover:bg-slate-50 transition-colors flex items-center gap-1.5 cursor-pointer shadow-2xs disabled:opacity-50"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>Issue Seat Offer</span>
            </button>
          ) : status === 'selected' ? (
            <div className="py-1.5 pl-3 pr-1.5 rounded-xl text-xs font-medium bg-amber-50 text-amber-800 border border-amber-200 flex items-center gap-1.5 shadow-2xs">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              <span>Offer Extended</span>
              <button
                type="button"
                onClick={onRevokeOffer}
                disabled={isPending}
                className="ml-1 text-[10.5px] font-semibold text-amber-800 hover:text-red-700 hover:bg-amber-100 px-1.5 py-0.5 rounded transition-colors cursor-pointer"
                title="Revoke Offer & Revert to Under Review (Undo)"
              >
                Undo
              </button>
            </div>
          ) : (
            <div className="py-1.5 pl-3 pr-1.5 rounded-xl text-xs font-medium bg-teal-50 text-teal-800 border border-teal-200 flex items-center gap-1.5 shadow-2xs">
              <CheckCircle2 className="w-3.5 h-3.5 text-teal-600" />
              <span>Seat Enrolled</span>
              <button
                type="button"
                onClick={onRevertEnrolment}
                disabled={isPending}
                className="ml-1 text-[10.5px] font-semibold text-teal-800 hover:text-red-700 hover:bg-teal-100 px-1.5 py-0.5 rounded transition-colors cursor-pointer"
                title="Revert Enrolment to Offer Extended (Undo)"
              >
                Undo
              </button>
            </div>
          )}
        </div>

        {/* Tier 2: Account & Evaluation Utilities */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenResetProgressModal}
            disabled={isPending}
            className="py-1.5 px-3 rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 text-xs font-semibold text-amber-900 transition-colors cursor-pointer shadow-2xs flex items-center gap-1.5"
            title="Reset or fast-forward candidate journey progress across stages"
          >
            <RotateCcw className="w-3 h-3 text-amber-700" />
            <span>Reset Progress</span>
          </button>

          <button
            type="button"
            onClick={onUnlockAttempt}
            disabled={isPending}
            className="py-1.5 px-3 rounded-xl border border-[var(--line-2)] bg-white hover:bg-slate-50 text-xs font-medium text-[var(--ink)] transition-colors cursor-pointer shadow-2xs flex items-center gap-1.5"
            title="Reset assessment submission lock and allow re-attempt"
          >
            <Unlock className="w-3 h-3 text-blue-600" />
            <span>Unlock Attempt</span>
          </button>
        </div>
      </div>
    </div>
  )
}
