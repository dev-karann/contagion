import React from 'react'
import Label from '@/components/ui/Label'
import { formatINR } from '@/lib/utils'
import styles from './AccountFees.module.css'

export interface PaymentOptionsSectionProps {
  standardFee?: number
  launchOfferFee?: number
  depositAmount?: number
  cohortName?: string
  startDateLabel?: string
  applyCreditsToEmi?: boolean
  credits?: number
  scholarshipAmount?: number
  hasUiuxAddon?: boolean
  uiuxAddonFee?: number
}

export const PaymentOptionsSection: React.FC<PaymentOptionsSectionProps> = ({
  standardFee = 150000,
  launchOfferFee = 130000,
  depositAmount = 10000,
  cohortName = 'Cohort 1',
  startDateLabel = 'TBA',
  applyCreditsToEmi = false,
  credits = 0,
  scholarshipAmount = 0,
  hasUiuxAddon = false,
  uiuxAddonFee = 20000,
}) => {
  const deposit = depositAmount || 10000
  const effectiveFullFee = standardFee + (hasUiuxAddon ? uiuxAddonFee : 0)
  const effectiveLaunchFee = launchOfferFee + (hasUiuxAddon ? uiuxAddonFee : 0)
  const deductions = credits + scholarshipAmount
  const emiFee = applyCreditsToEmi
    ? Math.max(100000 + (hasUiuxAddon ? uiuxAddonFee : 0), effectiveLaunchFee - deductions)
    : effectiveLaunchFee
  const instalmentAmount = Math.max(0, Math.round((emiFee - deposit) / 4))
  const maxSavings = standardFee - launchOfferFee

  return (
    <section className="mt-[18px] grid gap-[18px] lg:grid-cols-2">
      {/* Option 1: Pay once · launch offer */}
      <div className="relative flex flex-col gap-4 rounded-[28px] bg-[#132855] text-white p-7 shadow-sm">
        <span className={`${styles.assessBadge} absolute right-6 top-6 !bg-[#263963]`}>
          Save up to {formatINR(maxSavings)}
        </span>

        <span
          className="ico !h-12 !w-12 !bg-[#263963] !text-[var(--yellow)] shadow-md"
          aria-hidden="true"
        >
          <svg viewBox="0 0 24 24" focusable="false" className="!h-6 !w-6">
            <path
              d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>

        <Label className="self-start  !text-white border-0">Pay once · launch offer</Label>

        <strong className="text-[clamp(36px,3.6vw,48px)] font-semibold leading-none tracking-[-0.05em] text-white">
          from {formatINR(launchOfferFee)}
        </strong>

        <ul className="flex flex-col gap-2 text-[15px] font-medium text-white">
          <li className="flex gap-2.5 items-start">
            <svg
              className="inline-block flex-none mt-[4px] text-si-yellow"
              width="14"
              height="14"
              viewBox="0 0 14 14"
              aria-hidden="true"
              focusable="false"
            >
              <path
                d="M2.5 7.4l2.9 2.9 6.1-6.6"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Save up to {formatINR(maxSavings)}: credits and your scholarship only come off a
            one-time payment
          </li>
          <li className="flex gap-2.5 items-start">
            <svg
              className="inline-block flex-none mt-[4px] text-si-yellow"
              width="14"
              height="14"
              viewBox="0 0 14 14"
              aria-hidden="true"
              focusable="false"
            >
              <path
                d="M2.5 7.4l2.9 2.9 6.1-6.6"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Lock in the {cohortName} launch fee, from {formatINR(launchOfferFee)}
          </li>
          <li className="flex gap-2.5 items-start">
            <svg
              className="inline-block flex-none mt-[4px] text-si-yellow"
              width="14"
              height="14"
              viewBox="0 0 14 14"
              aria-hidden="true"
              focusable="false"
            >
              <path
                d="M2.5 7.4l2.9 2.9 6.1-6.6"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Lock your scholarship: it is awarded to those who confirm first
          </li>
          <li className="flex gap-2.5 items-start">
            <svg
              className="inline-block flex-none mt-[4px] text-si-yellow"
              width="14"
              height="14"
              viewBox="0 0 14 14"
              aria-hidden="true"
              focusable="false"
            >
              <path
                d="M2.5 7.4l2.9 2.9 6.1-6.6"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            One payment, no cheques to track
          </li>
        </ul>
      </div>

      {/* Option 2: Pay in four · full fee */}
      <div className="flex flex-col gap-4 rounded-[28px] border border-[var(--line)] bg-white p-7 shadow-sm">
        <span
          className="ico !h-12 !w-12 !bg-[#F1F3F8] !text-ink border border-[#E4E7EE] !shadow-none"
          aria-hidden="true"
        >
          <svg viewBox="0 0 24 24" focusable="false" className="!h-6 !w-6">
            <path
              d="M4 6h16v15H4zM4 10h16M8 3v5M16 3v5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>

        <Label variant="ink">
          {applyCreditsToEmi ? 'Pay in four · credits applied' : 'Pay in four · launch fee'}
        </Label>

        <strong className="text-[clamp(36px,3.6vw,48px)] font-semibold leading-none tracking-[-0.05em] text-ink">
          {formatINR(deposit)} + 4 × {formatINR(instalmentAmount)}
        </strong>

        <ul className="flex flex-col gap-2 text-[15px] text-fg-2">
          {applyCreditsToEmi ? (
            <>
              <li>– Total {formatINR(emiFee)} (deducting {formatINR(deductions)} in credits &amp; scholarship)</li>
              <li>– {formatINR(deposit)} booking, then 4 cheques of {formatINR(instalmentAmount)}</li>
              <li>– Post-dated cheques, submitted before {startDateLabel}</li>
              <li className="text-3xs text-emerald-700 font-medium">✓ Milestone credits &amp; scholarship deductions applied to EMI schedule</li>
            </>
          ) : (
            <>
              <li>– Total {formatINR(effectiveLaunchFee)} (at the launch fee, save {formatINR(standardFee - launchOfferFee)})</li>
              <li>– {formatINR(deposit)} booking, then 4 cheques of {formatINR(instalmentAmount)}</li>
              <li>– Post-dated cheques, submitted before {startDateLabel}</li>
              <li className="text-3xs text-[var(--fg-3)]">Credits and scholarships apply only to one-time payment</li>
            </>
          )}
        </ul>
      </div>
    </section>
  )
}

export default PaymentOptionsSection
