'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import Label from '@/components/ui/Label'
import Button from '@/components/ui/Button'
import { confirmStudentSeatAction } from '@/app/(frontend)/_actions/studentAuth'

export const SeatConfirmationCard: React.FC = () => {
  const router = useRouter()
  const [policyAccepted, setPolicyAccepted] = useState(false)
  const [termsAccepted, setTermsAccepted] = useState(false)
  const [ageConfirmed, setAgeConfirmed] = useState(false)
  const [promoConsent, setPromoConsent] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)

  const isConfirmed = policyAccepted && termsAccepted && ageConfirmed

  const handleConfirmSeat = async () => {
    if (!isConfirmed || isSubmitting) return

    setIsSubmitting(true)
    const res = await confirmStudentSeatAction()
    setIsSubmitting(false)

    if (res.success) {
      setIsSuccess(true)
      setTimeout(() => {
        router.push('/account/fees')
      }, 1200)
    }
  }

  if (isSuccess) {
    return (
      <div className="card flex flex-col gap-3 p-7 !bg-green-50/60 !border-green-200">
        <Label variant="ink">Status</Label>
        <h3 className="text-[20px] font-semibold text-green-950">
          Seat Confirmed! Welcome to Cohort 1.
        </h3>
        <p className="text-[15px] text-green-900">
          Your seat reservation is locked. Redirecting you to review your payment options and joining pack…
        </p>
      </div>
    )
  }

  return (
    <div className="card flex flex-col gap-3 p-7">
      <Label variant="ink">Next</Label>
      <p className="text-[15px] text-fg-2">
        Confirm your seat and choose how to pay. Your joining pack (what to
        bring, the first week, the learning platform) follows once confirmed.
      </p>

      <div className="flex flex-col gap-2.5 rounded-[16px] bg-[#f1f3f8] p-4 text-[14px] text-fg-2">
        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={policyAccepted}
            onChange={(e) => setPolicyAccepted(e.target.checked)}
            className="mt-0.5 h-5 w-5 flex-none accent-[var(--ink)] cursor-pointer"
          />
          <span>
            I have read and accept the{' '}
            <Link
              className="text-ink underline underline-offset-[3px] hover:text-ink/80"
              href="/payment-policy"
            >
              fees and payment policy
            </Link>{' '}
            and the{' '}
            <Link
              className="text-ink underline underline-offset-[3px] hover:text-ink/80"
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
            className="mt-0.5 h-5 w-5 flex-none accent-[var(--ink)] cursor-pointer"
          />
          <span>
            I accept the{' '}
            <Link
              className="text-ink underline underline-offset-[3px] hover:text-ink/80"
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
            className="mt-0.5 h-5 w-5 flex-none accent-[var(--ink)] cursor-pointer"
          />
          <span>I confirm I am 18 or older and that my details are true.</span>
        </label>

        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={promoConsent}
            onChange={(e) => setPromoConsent(e.target.checked)}
            className="mt-0.5 h-5 w-5 flex-none accent-[var(--ink)] cursor-pointer"
          />
          <span>
            Optional: Studio Incubator may use my photo, video or comments in
            promotional material.
          </span>
        </label>
      </div>

      <div className="self-start mt-2">
        {isConfirmed ? (
          <Button
            type="button"
            variant="primary"
            onClick={handleConfirmSeat}
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Confirming…' : 'Confirm my seat'}
          </Button>
        ) : (
          <span
            className="btn btn-primary opacity-40 pointer-events-none select-none"
            aria-disabled="true"
          >
            Confirm my seat
          </span>
        )}
      </div>
    </div>
  )
}

export default SeatConfirmationCard
