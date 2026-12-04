import React from 'react'
import type { Metadata } from 'next'
import AccountFeeHeroSection from './_components/AccountFeeHeroSection'
import FeeLadderSection from './_components/FeeLadderSection'
import PaymentOptionsSection from './_components/PaymentOptionsSection'
import SeatReservationTimelineSection from './_components/SeatReservationTimelineSection'
import FeeSafetyCardsSection from './_components/FeeSafetyCardsSection'
import CardNextStep from '@/components/account/CardNextStep'
import { getAuthenticatedStudent, trackCardReadAction } from '@/app/(frontend)/_actions/studentAuth'
import {
  getCampusSettingsAction,
  getPublicAdmissionDetailsAction,
} from '@/app/(admin)/_actions/settingsActions'
import { computeNetPayableFee, computeLowestPossibleFee } from '@/lib/cohortFinance'

export const metadata: Metadata = {
  title: 'Your fee and scholarship | Studio Incubator',
  description:
    'In-person AI course in Pune: 12 weeks, 320 hours, AI Product Design and Agentic AI. Build and defend a real AI capstone. No coding needed.',
  alternates: {
    canonical: 'https://www.studioincubator.com/account/fees',
  },
  openGraph: {
    title: 'Your fee and scholarship | Studio Incubator',
    description:
      'In-person AI course in Pune: 12 weeks, 320 hours, AI Product Design and Agentic AI. Build and defend a real AI capstone. No coding needed.',
    url: 'https://www.studioincubator.com/account/fees',
    siteName: 'Studio Incubator',
    locale: 'en_IN',
    type: 'website',
  },
}

export default async function AccountFeesPage() {
  const [student, settings, admissionDetails] = await Promise.all([
    getAuthenticatedStudent(),
    getCampusSettingsAction().catch(() => null),
    getPublicAdmissionDetailsAction().catch(() => null),
  ])

  if (student) {
    trackCardReadAction('fees').catch(() => {})
  }

  const activeCohort = admissionDetails?.activeCohort
  const cohortName = activeCohort?.name ?? 'Cohort 1 (Winter 2027)'
  const startDateLabel = activeCohort?.startDateLabel ?? 'TBA'
  const deadlineDate = activeCohort?.deadlineLabel ?? 'TBA'
  const balanceDueDate = activeCohort?.balanceDueDate ?? 'TBA'

  const standardFee = activeCohort?.standardFee ?? settings?.standardFee ?? 150000
  const floorFee = activeCohort?.launchOfferFee ?? settings?.launchOfferFee ?? 130000
  const depositAmount = activeCohort?.depositAmount ?? settings?.depositAmount ?? 10000

  const credits = student?.creditsEarned || 2000
  const hasUiuxAddon = Boolean(student?.hasUiuxAddon)
  const uiuxAddonFee = student?.uiuxAddonFee || activeCohort?.uiuxAddonFee || settings?.uiuxAddonFee || 20000
  const isSelectedOrEnrolled = student?.status === 'selected' || student?.status === 'enrolled'
  const isEmi = student?.paymentOption === 'instalments_4x'
  const applyCreditsToEmi = Boolean(student?.applyCreditsToEmi)
  const scholarship = student?.scholarshipAmount ?? 0

  const effectiveFullFee = standardFee + (hasUiuxAddon ? uiuxAddonFee : 0)
  const effectiveFloorFee = floorFee + (hasUiuxAddon ? uiuxAddonFee : 0)
  const maxMilestoneCredits = activeCohort?.maxMilestoneCredits ?? settings?.maxMilestoneCredits ?? 10000
  const scholarshipHigher = activeCohort?.scholarshipHigher ?? 20000
  const dynamicFeeSoFar = computeNetPayableFee({
    launchOfferFee: floorFee,
    credits,
    scholarshipAmount: scholarship,
    hasUiuxAddon,
    uiuxAddonFee,
  })
  const lowestPossibleFee = computeLowestPossibleFee({
    launchOfferFee: floorFee,
    maxCredits: maxMilestoneCredits,
    maxScholarship: scholarshipHigher,
    hasUiuxAddon,
    uiuxAddonFee,
  })
  const calculatedFee = dynamicFeeSoFar
  const feeDisplay = `₹${calculatedFee.toLocaleString('en-IN')}`

  return (
    <>
      <div className="wrap pt-10 pb-24">
        {/* SECTION 1: HERO & COLLAGE */}
        <AccountFeeHeroSection
          currentFee={feeDisplay}
          standardFee={standardFee}
          floorFee={floorFee}
          cohortName={cohortName}
        />

        {/* SECTION 2: HOW YOUR FEE COMES DOWN (FEE LADDER) */}
        <FeeLadderSection
          fullFee={standardFee}
          credits={credits}
          currentFee={calculatedFee}
          floorFee={floorFee}
          hasUiuxAddon={hasUiuxAddon}
          uiuxAddonFee={uiuxAddonFee}
        />

        {/* SECTION 3: PAYMENT OPTIONS (ONE-TIME VS INSTALMENTS) */}
        <PaymentOptionsSection
          standardFee={standardFee}
          launchOfferFee={floorFee}
          depositAmount={depositAmount}
          cohortName={cohortName}
          startDateLabel={startDateLabel}
          applyCreditsToEmi={applyCreditsToEmi}
          credits={credits}
          scholarshipAmount={scholarship}
          hasUiuxAddon={hasUiuxAddon}
          uiuxAddonFee={uiuxAddonFee}
        />

        {/* SECTION 4: SEAT RESERVATION TIMELINE */}
        <SeatReservationTimelineSection
          depositAmount={depositAmount}
          cohortName={cohortName}
          startDateLabel={startDateLabel}
          deadlineDate={deadlineDate}
          balanceDueDate={balanceDueDate}
        />

        {/* SECTION 5: SAFETY CARDS & POLICIES */}
        <FeeSafetyCardsSection uiuxAddonFee={uiuxAddonFee} />

        {/* SECTION 6: CARD 4 OF 5 COMPLETION STEP */}
        <CardNextStep
          currentCard={4}
          totalCards={5}
          title="Next: Earn credits"
          nextHref="/account/credits"
          nextLabel="Continue"
        />
      </div>
    </>
  )
}
