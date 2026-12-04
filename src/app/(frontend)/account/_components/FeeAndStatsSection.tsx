'use client'

import React from 'react'
import Link from 'next/link'

export interface FeeAndStatsSectionProps {
  earnedCredits?: number
  maxCredits?: number
  currentFee?: number
  fullFee?: number
  floorFee?: number
  lowestPossibleFee?: number
  baseFee?: number
  standardFee?: number
  launchOfferFee?: number
  hasUiuxAddon?: boolean
  uiuxAddonFee?: number
  maxScholarship?: number
  seats?: number
  deadlineDate?: string

  // Calculations & breakdown
  scholarship?: number
  additionalDiscount?: number
  additionalDiscountReason?: string
  creditEvents?: {
    accountCreated?: boolean
    applicationSubmitted?: boolean
    readinessBooked?: boolean
    socialShareCompleted?: boolean
    socialShares?: {
      whatsapp?: boolean
      linkedin?: boolean
      twitter?: boolean
      facebook?: boolean
      instagram?: boolean
    }
    selfCheckCompleted?: boolean
    speakingTaskCompleted?: boolean
  }
  isAssessmentSubmitted?: boolean
  isReadinessBooked?: boolean
  isSelected?: boolean
  isEnrolled?: boolean
  depositPaid?: boolean
  depositAmount?: number
  remainingPaid?: boolean
  seatConfirmed?: boolean
  amountPaid?: number
  accountCreatedCredit?: number
  assessmentCredit?: number
  readinessSessionCredit?: number
  socialSharePlatformCredit?: number
  maxSocialShareCredit?: number
}

export const FeeAndStatsSection: React.FC<FeeAndStatsSectionProps> = ({
  earnedCredits = 2000,
  maxCredits = 10000,
  currentFee = 148000,
  fullFee = 150000,
  floorFee,
  lowestPossibleFee,
  baseFee,
  standardFee = 150000,
  launchOfferFee = 130000,
  hasUiuxAddon = false,
  uiuxAddonFee = 20000,
  maxScholarship = 20000,
  scholarship = 0,
  additionalDiscount = 0,
  additionalDiscountReason,
  creditEvents,
  isAssessmentSubmitted = false,
  isReadinessBooked = false,
  isSelected = false,
  isEnrolled = false,
  depositPaid = false,
  depositAmount = 10000,
  remainingPaid = false,
  seatConfirmed = false,
  amountPaid = 0,
  accountCreatedCredit = 2000,
  assessmentCredit = 4000,
  readinessSessionCredit = 2000,
  socialSharePlatformCredit = 500,
  maxSocialShareCredit = 2000,
}) => {
  // Derived financial baselines
  const stdFee = standardFee ?? 150000
  const launchBase = launchOfferFee ?? baseFee ?? 130000
  const addon = hasUiuxAddon ? (uiuxAddonFee ?? 20000) : 0
  const maxCred = maxCredits ?? 10000
  const maxSchol = maxScholarship ?? 20000
  const launchAdvantage = Math.max(0, stdFee - launchBase)
  const grossFullFee = stdFee + addon
  const grossLaunchFee = launchBase + addon

  // Lowest possible tuition floor dynamically derived from cohort:
  // (Launch Offer Fee - Max Milestone Credits - Max Scholarship) + (UI/UX Add-on if selected)
  const lowestPossible =
    lowestPossibleFee ??
    floorFee ??
    Math.max(0, launchBase - maxCred - maxSchol) + addon

  // Circular gauge calculations
  const radius = 80
  const circumference = 2 * Math.PI * radius
  const creds = earnedCredits ?? 2000
  const progressRatio = Math.min(Math.max(creds / maxCred, 0), 1)
  const strokeDash = `${progressRatio * circumference} ${circumference}`

  // Milestone credits breakdown
  const accCreditAmt = accountCreatedCredit ?? 2000
  const appCreditAmt = assessmentCredit ?? 4000
  const readyCreditAmt = readinessSessionCredit ?? 2000
  const sharePlatformAmt = socialSharePlatformCredit ?? 500
  const maxShareAmt = maxSocialShareCredit ?? 2000

  const isAssSubmitted = Boolean(isAssessmentSubmitted || creditEvents?.applicationSubmitted)
  const isReadyBooked = Boolean(isReadinessBooked || creditEvents?.readinessBooked)

  const sharesObj = creditEvents?.socialShares
  const socialSharesCount = sharesObj
    ? [
        Boolean(sharesObj.whatsapp || sharesObj.twitter),
        Boolean(sharesObj.linkedin),
        Boolean(sharesObj.facebook),
        Boolean(sharesObj.instagram),
      ].filter(Boolean).length
    : creditEvents?.socialShareCompleted
    ? 4
    : 0
  const socialEarnedAmt = Math.min(maxShareAmt, socialSharesCount * sharePlatformAmt)

  const scholarshipAmt = scholarship ?? 0
  const discountAmt = additionalDiscount ?? 0

  const youSoFar =
    currentFee || Math.max(lowestPossible, grossLaunchFee - creds - scholarshipAmt - discountAmt)

  // Payment status calculations for selected candidates
  const isCandidateSelected = isSelected || isEnrolled
  const hasPaidAny = depositPaid || remainingPaid || amountPaid > 0
  const computedPaid = remainingPaid
    ? youSoFar
    : amountPaid > 0
    ? amountPaid
    : depositPaid
    ? depositAmount
    : 0
  const remainingBalance = Math.max(0, youSoFar - computedPaid)

  // Fee comparison percentage bars relative to standard fee
  const maxScale = Math.max(stdFee, youSoFar, 1)
  const launchWidth = Math.min(100, Math.max(0, (launchBase / maxScale) * 100))
  const addonWidth = Math.min(100, Math.max(0, (addon / maxScale) * 100))
  const floorWidth = Math.min(100, Math.max(0, (lowestPossible / maxScale) * 100))

  return (
    <section
      className="mt-14 sm:mt-20 rounded-[36px] bg-white border border-[var(--line-2)] p-6 sm:p-10 md:p-12 shadow-sm"
      aria-label="Fee status and calculations"
    >
      {/* 1/3 and 2/3 Layout on clean white background */}
      <div className="grid lg:grid-cols-3 gap-8 lg:gap-12 items-start">
        {/* COLUMN 1 (1/3 Width): Circular Credit Gauge & Progress Ladder */}
        <div className="lg:col-span-1 flex flex-col items-center lg:items-stretch gap-6 w-full">
          {/* Credit Chart (No card wrapper, pure white background) */}
          <div className="flex flex-col items-center justify-center text-center">
            <div className="relative h-[200px] w-[200px] sm:h-[220px] sm:w-[220px] flex items-center justify-center">
              <svg
                viewBox="0 0 200 200"
                className="h-full w-full -rotate-90 transform"
                role="img"
                aria-label={`₹${creds.toLocaleString('en-IN')} of ₹${maxCred.toLocaleString('en-IN')} credits`}
              >
                {/* Background Inactive Track */}
                <circle cx="100" cy="100" r={radius} fill="none" stroke="#f0f2f6" strokeWidth="15" />
                {/* Active Yellow Progress Arc */}
                <circle
                  cx="100"
                  cy="100"
                  r={radius}
                  fill="none"
                  stroke="#fffc6a"
                  strokeWidth="15"
                  strokeLinecap="round"
                  strokeDasharray={strokeDash}
                  className="transition-all duration-1000 ease-out"
                />
              </svg>

              {/* Inner Content Text */}
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center select-none pointer-events-none">
                <span className="text-[30px] sm:text-[34px] font-bold text-ink leading-tight tracking-tight">
                  ₹{creds.toLocaleString('en-IN')}
                </span>
                <span className="text-[13.5px] sm:text-[15.5px] font-medium text-ink leading-tight mt-1">
                  Of ₹{maxCred.toLocaleString('en-IN')}
                </span>
                <span className="text-[13.5px] sm:text-[15.5px] font-medium text-ink leading-tight">
                  credits
                </span>
              </div>
            </div>

            <p className="text-[12px] text-fg-3 leading-relaxed mt-3 max-w-[240px]">
              Earn up to ₹{maxCred.toLocaleString('en-IN')} in immediate fee reductions before your cohort starts.
            </p>
            <Link
              href="/account/credits"
              className="inline-flex items-center gap-1 text-[12px] font-semibold text-blue-link hover:underline mt-1.5"
            >
              View credit milestones →
            </Link>
          </div>

          {/* Tuition Structure & Baseline Sequence (Progress Bars - No card wrapper, direct on white) */}
          <div className="pt-6 border-t border-[var(--line-2)] space-y-3.5 w-full">
            <div className="flex items-center justify-between pb-1">
              <div className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--yellow)] shrink-0" />
                <span className="font-mono text-2xs uppercase tracking-wider text-ink font-semibold">
                  Tuition Structure &amp; Baseline
                </span>
              </div>
            </div>

            {/* 4 Comparison Progress Bars */}
            <div className="space-y-3 pt-0.5">
              {/* Row 1: Full Standard Fee */}
              <div className="flex items-center gap-2.5 text-[12.5px]">
                <div className="w-28 sm:w-32 flex items-center gap-1 flex-none">
                  <span className="text-[#4d5670]">Full fee</span>
                </div>
                <div
                  className="h-2 flex-1 rounded-full bg-[#d7dce8] overflow-hidden"
                  aria-hidden="true"
                />
                <span className="w-20 sm:w-24 text-right font-medium text-ink flex-none font-mono">
                  ₹{stdFee.toLocaleString('en-IN')}
                </span>
              </div>

              {/* Row 2: Cohort Launch Offer */}
              <div className="flex items-center gap-2.5 text-[12.5px]">
                <div className="w-28 sm:w-32 flex items-center gap-1 flex-none">
                  <span className="text-[#4d5670]">Launch Offer</span>
                </div>
                <div
                  className="h-2 flex-1 rounded-full bg-[#e8ebf2] overflow-hidden"
                  aria-hidden="true"
                >
                  <div
                    className="h-full rounded-full bg-[#7f94bb] transition-all duration-700 ease-out"
                    style={{ width: `${launchWidth}%` }}
                  />
                </div>
                <span className="w-20 sm:w-24 text-right font-semibold text-ink flex-none font-mono">
                  ₹{launchBase.toLocaleString('en-IN')}
                </span>
              </div>

              {/* Row 3: + UI/UX Add-on (if user has taken it) */}
              {hasUiuxAddon && (
                <div className="flex items-center gap-2.5 text-[12.5px]">
                  <div className="w-28 sm:w-32 flex items-center gap-1 flex-none">
                    <span className="text-amber-900 font-medium">+ UI/UX Add-on</span>
                  </div>
                  <div
                    className="h-2 flex-1 rounded-full bg-[#e8ebf2] overflow-hidden"
                    aria-hidden="true"
                  >
                    <div
                      className="h-full rounded-full bg-amber-400 transition-all duration-700 ease-out"
                      style={{ width: `${addonWidth}%` }}
                    />
                  </div>
                  <span className="w-20 sm:w-24 text-right font-semibold text-amber-900 flex-none font-mono">
                    +₹{addon.toLocaleString('en-IN')}
                  </span>
                </div>
              )}

              {/* Row 4: Lowest possible */}
              <div className="flex items-center gap-2.5 text-[12.5px]">
                <span className="w-28 sm:w-32 text-[#4d5670] flex-none">
                  Lowest possible
                </span>
                <div
                  className="h-2 flex-1 rounded-full bg-[#e8ebf2] overflow-hidden"
                  aria-hidden="true"
                >
                  <div
                    className="h-full rounded-full bg-[var(--yellow)] transition-all duration-700 ease-out"
                    style={{ width: `${floorWidth}%` }}
                  />
                </div>
                <span className="w-20 sm:w-24 text-right font-medium text-ink flex-none font-mono">
                  ₹{lowestPossible.toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* COLUMN 2 (2/3 Width): Fee So Far & Transparent Calculation of Final Fee */}
        <div className="lg:col-span-2 flex flex-col justify-start">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-mono text-2xs uppercase tracking-widest text-[#5a6178]">
              YOUR FEE SO FAR
            </span>
            {hasUiuxAddon && (
              <span className="font-mono text-2xs uppercase tracking-wider bg-[var(--yellow)]/40 text-ink font-semibold px-2 py-0.5 rounded-full border border-[var(--yellow)]">
                UI/UX Add-on Included
              </span>
            )}
          </div>

          <strong className="text-[clamp(38px,5vw,52px)] font-bold text-ink tracking-tight leading-none my-2.5 sm:my-3">
            ₹{youSoFar.toLocaleString('en-IN')}
          </strong>

          {/* Itemized Calculation Ledger (Clean white card with subtle border) */}
          <div className="mt-2 p-5 sm:p-6 rounded-2xl bg-white border border-[var(--line-2)] space-y-3.5 text-xs shadow-sm">
            {/* Header of Calculation */}
            <div className="flex items-center justify-between pb-2.5 border-b border-[var(--line-2)] font-semibold">
              <span className="text-ink flex items-center gap-2 text-xs">
                <span className="h-2 w-2 rounded-full bg-[var(--yellow)] shrink-0" />
                Calculation of Final Fee
              </span>
              <span className="font-mono text-2xs text-emerald-800 bg-emerald-100/70 px-2 py-0.5 rounded-full border border-emerald-300 font-semibold">
                Deductions Baseline: ₹{launchBase.toLocaleString('en-IN')} (Launch Offer)
              </span>
            </div>

            {/* Deductions Itemized List */}
            <div className="space-y-2 pt-1">
              {/* Row 1: Account Created Credit */}
              <div className="flex items-center justify-between py-1">
                <div className="flex items-center gap-2">
                  <span className="text-emerald-800 bg-emerald-100/80 px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold border border-emerald-300 shrink-0">
                    Earned ✓
                  </span>
                  <div>
                    <span className="font-medium text-ink">Account Created Credit</span>
                    <span className="text-[11px] text-fg-3 ml-2 hidden md:inline">
                      Granted upon profile registration
                    </span>
                  </div>
                </div>
                <strong className="font-mono text-emerald-700 text-xs sm:text-sm">
                  − ₹{accCreditAmt.toLocaleString('en-IN')}
                </strong>
              </div>

              {/* Row 2: Adaptive Assessment Credit */}
              <div className="flex items-center justify-between py-1">
                <div className="flex items-center gap-2">
                  {isAssSubmitted ? (
                    <span className="text-emerald-800 bg-emerald-100/80 px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold border border-emerald-300 shrink-0">
                      Earned ✓
                    </span>
                  ) : (
                    <span className="text-fg-3 bg-slate-100 px-1.5 py-0.5 rounded text-[10px] font-mono border border-[var(--line-2)] shrink-0">
                      Pending
                    </span>
                  )}
                  <div>
                    <span className="font-medium text-ink">Adaptive Assessment Credit</span>
                    <span className="text-[11px] text-fg-3 ml-2 hidden md:inline">
                      {isAssSubmitted
                        ? '20–25 min evaluation submitted'
                        : `Submit assessment to unlock −₹${appCreditAmt.toLocaleString('en-IN')}`}
                    </span>
                  </div>
                </div>
                <span
                  className={`font-mono text-xs sm:text-sm ${
                    isAssSubmitted ? 'text-emerald-700 font-bold' : 'text-fg-3'
                  }`}
                >
                  {isAssSubmitted ? `− ₹${appCreditAmt.toLocaleString('en-IN')}` : '− ₹0'}
                </span>
              </div>

              {/* Row 3: Saturday Readiness Booking */}
              <div className="flex items-center justify-between py-1">
                <div className="flex items-center gap-2">
                  {isReadyBooked ? (
                    <span className="text-emerald-800 bg-emerald-100/80 px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold border border-emerald-300 shrink-0">
                      Earned ✓
                    </span>
                  ) : (
                    <Link
                      href="/account/credits"
                      className="text-blue-link hover:underline bg-blue-50 px-1.5 py-0.5 rounded text-[10px] font-mono font-medium border border-blue-200 shrink-0"
                    >
                      Book Session
                    </Link>
                  )}
                  <div>
                    <span className="font-medium text-ink">Saturday Readiness Session</span>
                    <span className="text-[11px] text-fg-3 ml-2 hidden md:inline">
                      {isReadyBooked
                        ? 'Free studio session booking confirmed'
                        : `Book free Saturday session to unlock −₹${readyCreditAmt.toLocaleString('en-IN')}`}
                    </span>
                  </div>
                </div>
                <span
                  className={`font-mono text-xs sm:text-sm ${
                    isReadyBooked ? 'text-emerald-700 font-bold' : 'text-fg-3'
                  }`}
                >
                  {isReadyBooked ? `− ₹${readyCreditAmt.toLocaleString('en-IN')}` : '− ₹0'}
                </span>
              </div>

              {/* Row 4: Social Share Rewards */}
              <div className="flex items-center justify-between py-1">
                <div className="flex items-center gap-2">
                  {socialEarnedAmt > 0 ? (
                    <span className="text-emerald-800 bg-emerald-100/80 px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold border border-emerald-300 shrink-0">
                      {socialSharesCount}/4 Shared ✓
                    </span>
                  ) : (
                    <Link
                      href="/account/status/selected"
                      className="text-blue-link hover:underline bg-blue-50 px-1.5 py-0.5 rounded text-[10px] font-mono font-medium border border-blue-200 shrink-0"
                    >
                      Share Offer
                    </Link>
                  )}
                  <div>
                    <span className="font-medium text-ink">Social Media Share Credits</span>
                    <span className="text-[11px] text-fg-3 ml-2 hidden md:inline">
                      ₹{sharePlatformAmt.toLocaleString('en-IN')}/platform across 4 platforms (up to ₹{maxShareAmt.toLocaleString('en-IN')})
                    </span>
                  </div>
                </div>
                <span
                  className={`font-mono text-xs sm:text-sm ${
                    socialEarnedAmt > 0 ? 'text-emerald-700 font-bold' : 'text-fg-3'
                  }`}
                >
                  {socialEarnedAmt > 0 ? `− ₹${socialEarnedAmt.toLocaleString('en-IN')}` : '− ₹0'}
                </span>
              </div>

              {/* Row 5: Merit Scholarship Award */}
              <div className="flex items-center justify-between py-1">
                <div className="flex items-center gap-2">
                  {scholarshipAmt > 0 ? (
                    <span className="text-emerald-800 bg-emerald-100/80 px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold border border-emerald-300 shrink-0">
                      Awarded ✓
                    </span>
                  ) : (
                    <span className="text-fg-3 bg-slate-100 px-1.5 py-0.5 rounded text-[10px] font-mono border border-[var(--line-2)] shrink-0">
                      In Review
                    </span>
                  )}
                  <div>
                    <span className="font-medium text-ink">Merit Scholarship</span>
                    <span className="text-[11px] text-fg-3 ml-2 hidden md:inline">
                      {scholarshipAmt > 0
                        ? 'Awarded based on assessment and faculty interview'
                        : `Evaluated by faculty after assessment (up to −₹${maxSchol.toLocaleString('en-IN')})`}
                    </span>
                  </div>
                </div>
                <span
                  className={`font-mono text-xs sm:text-sm ${
                    scholarshipAmt > 0 ? 'text-emerald-700 font-bold' : 'text-fg-3'
                  }`}
                >
                  {scholarshipAmt > 0 ? `− ₹${scholarshipAmt.toLocaleString('en-IN')}` : '− ₹0'}
                </span>
              </div>

              {/* Row 6: Additional Discount / Waiver (if present) */}
              {discountAmt > 0 && (
                <div className="flex items-center justify-between py-1">
                  <div className="flex items-center gap-2">
                    <span className="text-emerald-800 bg-emerald-100/80 px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold border border-emerald-300 shrink-0">
                      Applied ✓
                    </span>
                    <div>
                      <span className="font-medium text-ink">Special Waiver / Discount</span>
                      <span className="text-[11px] text-fg-3 ml-2 hidden md:inline">
                        {additionalDiscountReason || 'Special waiver granted'}
                      </span>
                    </div>
                  </div>
                  <strong className="font-mono text-emerald-700 text-xs sm:text-sm">
                    − ₹{discountAmt.toLocaleString('en-IN')}
                  </strong>
                </div>
              )}
            </div>

            {/* Total / Net Payable Tuition Summary Line */}
            <div className="pt-3.5 border-t-2 border-[var(--ink)]/15">
              <div className="flex items-center justify-between text-base sm:text-lg font-bold text-ink">
                <span>Net Payable Tuition Today:</span>
                <span className="font-mono text-emerald-800 text-lg sm:text-xl">
                  ₹{youSoFar.toLocaleString('en-IN')}
                </span>
              </div>

              {/* Calculation Formula Text */}
              <div className="mt-1.5 text-[11px] font-mono text-fg-3 break-words">
                ₹{launchBase.toLocaleString('en-IN')} Launch Fee
                {hasUiuxAddon && ` + ₹${addon.toLocaleString('en-IN')} (UI/UX Add-on)`}
                {creds > 0 && ` − ₹${creds.toLocaleString('en-IN')} Credits`}
                {scholarshipAmt > 0 && ` − ₹${scholarshipAmt.toLocaleString('en-IN')} Scholarship`}
                {discountAmt > 0 && ` − ₹${discountAmt.toLocaleString('en-IN')} Waiver`}
                {` = ₹${youSoFar.toLocaleString('en-IN')}`}
              </div>

              {/* Payment Footnote / Action Area (shown ONLY if user is selected) */}
              {isCandidateSelected && (
                <div className="mt-3 pt-3 border-t border-[var(--line-2)]/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  {hasPaidAny ? (
                    <div className="flex flex-col">
                      <div className="flex items-center gap-1.5 text-[12.5px] font-bold text-ink">
                        <span className="h-2 w-2 rounded-full bg-emerald-500 shrink-0" />
                        <span>
                          ₹{computedPaid.toLocaleString('en-IN')} paid
                        </span>
                        <span className="text-fg-3 font-normal mx-0.5">·</span>
                        <span className={remainingBalance > 0 ? 'text-amber-800' : 'text-emerald-700'}>
                          ₹{remainingBalance.toLocaleString('en-IN')} remaining
                        </span>
                      </div>
                      <span className="text-[11px] text-fg-3 mt-0.5">
                        {remainingBalance > 0
                          ? 'Remaining balance payable in one-time transfer or 4× cheques.'
                          : 'Tuition paid in full. Your seat in Cohort 1 is locked!'}
                      </span>
                    </div>
                  ) : (
                    <div className="flex flex-col justify-center">
                      <span className="text-[12.5px] font-medium text-ink">
                        Secure your seat with a{' '}
                        <strong className="text-ink font-bold">
                          ₹{depositAmount.toLocaleString('en-IN')}
                        </strong>{' '}
                        deposit.
                      </span>
                    </div>
                  )}

                  <div className="shrink-0 self-start sm:self-center">
                    <Link
                      href="/account/status/selected"
                      className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[var(--yellow)] hover:bg-[#fff945] text-ink text-xs font-bold transition-all shadow-sm border border-yellow-400"
                    >
                      {hasPaidAny
                        ? remainingBalance > 0
                          ? 'Pay Now →'
                          : 'Payment Details →'
                        : 'Secure Your Seat →'}
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Subtext */}
          <p className="mt-4 text-[13.5px] text-[#5a6178] leading-relaxed">
            Your merit scholarship is awarded after the assessment and faculty conversation. Milestone
            task deductions and scholarships apply directly on top of the launch offer advantage.
          </p>
        </div>
      </div>
    </section>
  )
}

export default FeeAndStatsSection
