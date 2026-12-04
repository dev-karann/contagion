'use client'

import React, { useState, useTransition } from 'react'
import Link from 'next/link'
import { CheckCircle2, Check, AlertCircle } from 'lucide-react'
import Label from '@/components/ui/Label'
import { confirmStudentSeatAction } from '@/app/(frontend)/_actions/studentAuth'

export interface SeatConfirmationCardProps {
  isSeatConfirmed: boolean
  cohortName: string
  onConfirmed: () => void
}

export const SeatConfirmationCard: React.FC<SeatConfirmationCardProps> = ({
  isSeatConfirmed,
  cohortName,
  onConfirmed,
}) => {
  const [isConfirming, startConfirmTransition] = useTransition()
  const [policyAccepted, setPolicyAccepted] = useState(isSeatConfirmed)
  const [termsAccepted, setTermsAccepted] = useState(isSeatConfirmed)
  const [ageConfirmed, setAgeConfirmed] = useState(isSeatConfirmed)
  const [promoConsent, setPromoConsent] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const canConfirm = policyAccepted && termsAccepted && ageConfirmed

  const handleConfirmSeat = () => {
    if (!canConfirm || isConfirming || isSeatConfirmed) return

    setError(null)
    startConfirmTransition(async () => {
      const res = await confirmStudentSeatAction()
      if (res.success) {
        onConfirmed()
      } else {
        setError(res.error || 'Failed to lock your seat reservation.')
      }
    })
  }

  return (
    <div
      className={`card p-6 sm:p-7 transition-all ${
        isSeatConfirmed
          ? '!bg-emerald-50/60 !border-emerald-200 shadow-2xs'
          : 'bg-white border-[var(--line-2)] shadow-2xs'
      }`}
    >
      <div className="flex items-center justify-between pb-3 border-b border-[var(--line-2)]/60">
        <Label variant="ink">Status</Label>
        <span
          className={`font-mono text-2xs px-2.5 py-0.5 rounded-full font-semibold ${
            isSeatConfirmed
              ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
              : 'bg-amber-50 text-amber-900 border border-amber-200'
          }`}
        >
          {isSeatConfirmed ? 'Seat Confirmed' : 'Action Required'}
        </span>
      </div>

      {isSeatConfirmed ? (
        <div className="space-y-4 pt-2">
          <div>
            <h3 className="text-lg sm:text-xl font-bold text-emerald-950 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
              Seat Confirmed! Welcome to {cohortName}.
            </h3>
            <p className="text-xs sm:text-sm text-emerald-900 mt-1.5 leading-relaxed">
              Complete your payment below to finalize enrollment.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-white/80 border border-emerald-200 text-2xs text-emerald-900 space-y-1.5">
            <div className="font-semibold uppercase tracking-wider text-emerald-950 pb-1 border-b border-emerald-100 font-mono">
              Completed Terms Acknowledgement:
            </div>
            <div className="flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-emerald-600" />
              <span>Accepted fees, payment policy, and refund policy.</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-emerald-600" />
              <span>Accepted terms and conditions (no recording of sessions).</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-emerald-600" />
              <span>Confirmed age 18+ and true details.</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4 pt-2">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-[var(--ink)]">
              Confirm your seat to unlock payment desk
            </h3>
            <p className="text-xs text-[var(--fg-2)] mt-1 leading-relaxed">
              Review and accept admissions terms to lock your seat reservation and generate your payment pass.
            </p>
          </div>

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2 text-red-800 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex flex-col gap-3 rounded-2xl bg-[var(--canvas-subtle)] p-4 text-xs text-[var(--fg-2)] border border-[var(--line-2)]">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={policyAccepted}
                onChange={(e) => setPolicyAccepted(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-[var(--line-2)] accent-[var(--ink)] cursor-pointer"
              />
              <span>
                I have read and accept the{' '}
                <Link
                  className="text-[var(--ink)] font-semibold underline underline-offset-2 hover:text-[var(--blue-link)]"
                  href="/payment-policy"
                >
                  fees and payment policy
                </Link>{' '}
                and the{' '}
                <Link
                  className="text-[var(--ink)] font-semibold underline underline-offset-2 hover:text-[var(--blue-link)]"
                  href="/refund-policy"
                >
                  cancellation and refund policy
                </Link>
                .
              </span>
            </label>

            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={termsAccepted}
                onChange={(e) => setTermsAccepted(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-[var(--line-2)] accent-[var(--ink)] cursor-pointer"
              />
              <span>
                I accept the{' '}
                <Link
                  className="text-[var(--ink)] font-semibold underline underline-offset-2 hover:text-[var(--blue-link)]"
                  href="/terms"
                >
                  terms and conditions
                </Link>
                , including no recording of sessions.
              </span>
            </label>

            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={ageConfirmed}
                onChange={(e) => setAgeConfirmed(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-[var(--line-2)] accent-[var(--ink)] cursor-pointer"
              />
              <span>I confirm I am 18 or older and that my details are true.</span>
            </label>

            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={promoConsent}
                onChange={(e) => setPromoConsent(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-[var(--line-2)] accent-[var(--ink)] cursor-pointer"
              />
              <span className="text-[var(--dim)]">
                Optional: Studio Incubator may use my photo, video or comments in promotional material.
              </span>
            </label>
          </div>

          <button
            type="button"
            disabled={!canConfirm || isConfirming}
            onClick={handleConfirmSeat}
            className="w-full py-3 px-5 rounded-xl font-bold text-xs sm:text-sm bg-[var(--yellow)] text-[var(--ink)] hover:bg-[#fff952] transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shadow-xs border border-yellow-400"
          >
            {isConfirming ? 'Locking your seat...' : 'Confirm my seat'}
          </button>
        </div>
      )}
    </div>
  )
}
