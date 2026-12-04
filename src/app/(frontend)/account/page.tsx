import React from 'react'
import type { Metadata } from 'next'
import { eq } from 'drizzle-orm'
import { db } from '@/db'
import { cohorts, students } from '@/db/schema'
import AccountHeroSection from './_components/AccountHeroSection'
import ApplicationStatusCard from './_components/ApplicationStatusCard'
import JourneyTimelineSection from './_components/JourneyTimelineSection'
import FeeAndStatsSection from './_components/FeeAndStatsSection'
import FiveCardsSection from './_components/FiveCardsSection'
import AccountSupportSection from './_components/AccountSupportSection'
import { getAuthenticatedStudent } from '@/app/(frontend)/_actions/studentAuth'
import { getCampusSettingsAction } from '@/app/(admin)/_actions/settingsActions'
import { formatDate } from '@/app/(admin)/admin/_utils/formatters'
import { computeNetPayableFee, computeLowestPossibleFee, COHORT_FINANCE_DEFAULTS, toTitleCase } from '@/lib/cohortFinance'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Your dashboard | Studio Incubator',
  description:
    'In-person AI course in Pune: 12 weeks, 320 hours, AI Product Design and Agentic AI. Build and defend a real AI capstone. No coding needed.',
  alternates: {
    canonical: 'https://www.studioincubator.com/account',
  },
}

export default async function AccountDashboardPage() {
  const [student, settings] = await Promise.all([
    getAuthenticatedStudent(),
    getCampusSettingsAction().catch(() => null),
  ])

  // Fetch student's assigned cohort or current active cohort
  let cohort = null
  try {
    const slug = student?.cohortSlug
    if (slug) {
      const [c] = await db.select().from(cohorts).where(eq(cohorts.slug, slug)).limit(1)
      cohort = c
    }
    if (!cohort) {
      const [c] = await db.select().from(cohorts).where(eq(cohorts.status, 'open')).limit(1)
      cohort = c
    }
    if (!cohort) {
      const [c] = await db.select().from(cohorts).limit(1)
      cohort = c
    }
  } catch (err) {
    console.error('Failed to query cohort in account dashboard:', err)
  }

  const cohortName = cohort?.name || COHORT_FINANCE_DEFAULTS.name
  const cohortDates =
    cohort?.startDate && cohort?.endDate
      ? `${formatDate(cohort.startDate)} – ${formatDate(cohort.endDate)}`
      : COHORT_FINANCE_DEFAULTS.termLabel
  const seatCapacity = cohort?.seatCapacity || COHORT_FINANCE_DEFAULTS.seatCapacity
  const deadlineDate = cohort?.applicationDeadline ? formatDate(cohort.applicationDeadline) : COHORT_FINANCE_DEFAULTS.deadlineLabel
  const deadlineDateIso = cohort?.applicationDeadline
    ? new Date(cohort.applicationDeadline).toISOString().slice(0, 10)
    : ''

  const standardFee = cohort?.standardFee ?? settings?.standardFee ?? COHORT_FINANCE_DEFAULTS.standardFee
  const launchOfferFee = cohort?.launchOfferFee ?? settings?.launchOfferFee ?? COHORT_FINANCE_DEFAULTS.launchOfferFee
  const maxMilestoneCredits = cohort?.maxCredits ?? settings?.maxMilestoneCredits ?? COHORT_FINANCE_DEFAULTS.maxMilestoneCredits
  const maxScholarship = cohort?.scholarshipHigher ?? COHORT_FINANCE_DEFAULTS.scholarshipHigher
  const accountCreatedCredit = cohort?.accountCreatedCredit ?? COHORT_FINANCE_DEFAULTS.signupCredit
  const assessmentCredit = cohort?.applicationSubmittedCredit ?? COHORT_FINANCE_DEFAULTS.assessmentCredit
  const readinessSessionCredit = cohort?.readinessSessionCredit ?? COHORT_FINANCE_DEFAULTS.readinessSessionCredit
  const socialSharePlatformCredit = cohort?.socialSharePlatformCredit ?? COHORT_FINANCE_DEFAULTS.socialSharePlatformCredit
  const maxSocialShareCredit = cohort?.maxSocialShareCredit ?? COHORT_FINANCE_DEFAULTS.maxSocialShareCredit
  const depositAmount = cohort?.depositAmount ?? settings?.depositAmount ?? COHORT_FINANCE_DEFAULTS.depositAmount

  const hasUiuxAddon = Boolean(student?.hasUiuxAddon)
  const uiuxAddonFee = student?.uiuxAddonFee ?? cohort?.uiuxAddonFee ?? settings?.uiuxAddonFee ?? COHORT_FINANCE_DEFAULTS.uiuxAddonFee
  const effectiveFullFee = hasUiuxAddon ? standardFee + uiuxAddonFee : standardFee
  const lowestPossibleFee = computeLowestPossibleFee({
    launchOfferFee,
    maxCredits: maxMilestoneCredits,
    maxScholarship,
    hasUiuxAddon,
    uiuxAddonFee,
  })

  const displayName = toTitleCase(student?.name?.split(' ')[0] || 'there')
  const credits = student?.creditsEarned ?? 2000
  const scholarship = student?.scholarshipAmount ?? 0
  const isEnrolled = student?.status === 'enrolled'
  const isSelected = student?.status === 'selected'
  const isSelectedOrEnrolled = isSelected || isEnrolled
  const isEmi = student?.paymentOption === 'instalments_4x'
  const applyCreditsToEmi = Boolean(student?.applyCreditsToEmi)
  const depositPaid = Boolean(student?.depositPaid)
  const remainingPaid = Boolean(student?.remainingPaid)
  const seatConfirmed = Boolean(student?.seatConfirmed || isEnrolled)

  // Compute total paid amount across deposit and recorded installments
  let totalAmountPaid = 0
  if (remainingPaid) {
    totalAmountPaid = typeof student?.finalFee === 'number' && student.finalFee > 0 ? student.finalFee : 148000
  } else if (depositPaid) {
    totalAmountPaid = depositAmount
    if (Array.isArray(student?.installments)) {
      for (const inst of student.installments) {
        if (inst && typeof inst === 'object' && inst.paid && typeof inst.amount === 'number') {
          totalAmountPaid += inst.amount
        }
      }
    }
  }

  // Dynamic fee so far based on credits and scholarship earned to date
  // Rule: All deductions happen through launch offer not standard fee
  const dynamicFeeSoFar = computeNetPayableFee({
    launchOfferFee,
    credits,
    scholarshipAmount: scholarship,
    additionalDiscount: student?.additionalDiscount ?? 0,
    hasUiuxAddon,
    uiuxAddonFee,
  })
  const feeSoFar = dynamicFeeSoFar
  const finalFee = dynamicFeeSoFar

  // Self-heal student finalFee and netPayableFee in DB if drifted
  if (student?.id && (student.finalFee !== dynamicFeeSoFar || student.netPayableFee !== dynamicFeeSoFar)) {
    db.update(students)
      .set({ finalFee: dynamicFeeSoFar, netPayableFee: dynamicFeeSoFar, updatedAt: new Date() })
      .where(eq(students.id, student.id))
      .catch((err) => console.error('[Account] Error updating student fee in DB:', err))
  }
  const formattedCredits = `₹${credits.toLocaleString('en-IN')}`

  const rawCardsExplored: string[] = Array.isArray(student?.cardsExplored)
    ? (student?.cardsExplored as string[])
    : []
  // For candidates who have advanced past assessment/selection, ensure 5/5 read cards are reflected
  const cardsExplored =
    (student?.status === 'selected' || student?.status === 'enrolled' || student?.assessmentSubmitted) &&
    rawCardsExplored.length < 5
      ? ['programme', 'studio', 'selection', 'fees', 'credits']
      : rawCardsExplored
  const readCount = cardsExplored.length

  // Determine journey progression dynamically with strict sequential stage rules
  const isUnderReview = student?.status === 'under_review'
  const isSubmitted = Boolean(
    student?.assessmentSubmitted ||
      student?.status === 'submitted' ||
      (isUnderReview && Boolean(student?.assessmentSubmitted)) ||
      isSelected ||
      isEnrolled
  )

  // Check if assessment is actively in progress
  const assessmentDraft = student?.assessmentProgress as {
    step?: number
    answers?: Record<string, any>
    lastSavedAt?: string
  } | null

  const isAssessmentInProgress = Boolean(
    assessmentDraft &&
      (assessmentDraft.step !== undefined || Object.keys(assessmentDraft.answers || {}).length > 0) &&
      !isSubmitted
  )

  const inProgressStep = assessmentDraft?.step ?? 0

  let currentStepIndex = 2
  let fillPercentage = 25.0

  if (isEnrolled) {
    currentStepIndex = 5
    fillPercentage = 100.0
  } else if (isSelected) {
    currentStepIndex = 5
    fillPercentage = 85.0
  } else if (isSubmitted) {
    currentStepIndex = 4
    fillPercentage = 65.0
  } else if (isAssessmentInProgress) {
    currentStepIndex = 3
    fillPercentage = Math.min(60.0, 45.0 + ((inProgressStep + 1) / 16) * 15.0)
  } else if (readCount >= 5) {
    currentStepIndex = 3
    fillPercentage = 45.0
  }

  // Derive explicit, mutually exclusive step status
  const exploreStatus: 'done' | 'now' =
    isSubmitted || isSelected || isEnrolled || isAssessmentInProgress || readCount >= 5
      ? 'done'
      : 'now'
  const assessmentStatus: 'done' | 'now' | 'next' = isSubmitted
    ? 'done'
    : isAssessmentInProgress || readCount >= 5
    ? 'now'
    : 'next'
  const conversationStatus: 'done' | 'now' | 'later' = isEnrolled || isSelected
    ? 'done'
    : isSubmitted
    ? 'now'
    : 'later'
  const offerStatus: 'done' | 'now' | 'later' = isEnrolled
    ? 'done'
    : isSelected
    ? 'now'
    : 'later'

  const journeySteps = [
    {
      id: 'signup',
      status: 'done' as const,
      label: 'DONE',
      title: 'Sign up',
      detail: '₹2,000 credit added',
    },
    {
      id: 'explore',
      status: exploreStatus,
      label: exploreStatus === 'done' ? 'DONE' : 'IN PROGRESS',
      title: 'Explore the five cards',
      detail:
        exploreStatus === 'done'
          ? '5 of 5 read'
          : `${readCount} of 5 read · about 20 min`,
      chipText: exploreStatus === 'now' ? 'You are here' : undefined,
    },
    {
      id: 'assessment',
      status: assessmentStatus,
      label:
        assessmentStatus === 'done'
          ? 'DONE'
          : isAssessmentInProgress
          ? 'IN PROGRESS'
          : assessmentStatus === 'now'
          ? 'IN PROGRESS'
          : 'LATER',
      title: 'Assessment',
      detail:
        assessmentStatus === 'done'
          ? '+₹4,000 credit added'
          : isAssessmentInProgress
          ? `Step ${inProgressStep + 1} of 16 · In progress`
          : '20–25 min · +₹4,000',
      chipText:
        assessmentStatus === 'done'
          ? undefined
          : isAssessmentInProgress
          ? 'Resume assessment'
          : assessmentStatus === 'now'
          ? 'Ready to begin'
          : undefined,
    },
    {
      id: 'conversation',
      status: conversationStatus,
      label:
        conversationStatus === 'done'
          ? 'DONE'
          : conversationStatus === 'now'
          ? 'IN REVIEW'
          : 'LATER',
      title: 'Conversation',
      detail: 'With Juily or JB',
      chipText: conversationStatus === 'now' ? 'In review' : undefined,
    },
    {
      id: 'offer',
      status: offerStatus,
      label:
        offerStatus === 'done'
          ? 'ENROLLED'
          : offerStatus === 'now'
          ? 'OFFER OPEN'
          : `BY ${deadlineDate.toUpperCase()}`,
      title: 'Offer and seat',
      detail: `Cohort: ${cohortName}`,
      chipText: offerStatus === 'now' ? 'Offer received!' : undefined,
    },
  ]

  const activeStatus = student?.status || (isSubmitted ? 'submitted' : 'registered')
  const showStatusBanner = activeStatus !== 'registered'
  const isChecklistAccepted = Boolean(
    student?.checklistSubmittedAt ||
      (student?.checklistHardware &&
        student?.checklistTools &&
        student?.checklistAttendance &&
        student?.checklistIntegrity &&
        student?.checklistDiscoveryBooked)
  )
  const isConversationScheduled = Boolean(
    student?.conversationStatus === 'scheduled' || student?.conversationDate
  )

  return (
    <>
      <div className="wrap pt-10 pb-8 font-sans space-y-6 sm:space-y-10">
        {/* SECTION 1: ACCOUNT HERO (with Photo Collage and Mini Cohort Stats Card) */}
        <AccountHeroSection
          studentName={displayName}
          credits={formattedCredits}
          readCount={readCount}
          totalCards={5}
          cohortName={cohortName}
          cohortDates={cohortDates}
          cohortStartDate={cohort?.startDate ? formatDate(cohort.startDate) : 'TBA'}
          deadlineDate={deadlineDate}
          deadlineDateIso={deadlineDateIso}
          seatCapacity={seatCapacity}
          studentStatus={activeStatus}
          isAssessmentInProgress={isAssessmentInProgress}
          isAssessmentSubmitted={isSubmitted}
          inProgressStep={inProgressStep}
          conversationStatus={student?.conversationStatus || 'not_scheduled'}
          conversationDate={student?.conversationDate}
          isConversationScheduled={isConversationScheduled}
          isSeatConfirmed={Boolean(student?.seatConfirmed || activeStatus === 'enrolled')}
          isChecklistAccepted={isChecklistAccepted}
          scholarshipAmount={scholarship}
          finalFee={finalFee}
          journeyStepsConfig={settings?.journeyStepsConfig}
        />

        {/* CONDITIONAL APPLICATION STATUS BANNER (for submitted, under_review, selected, enrolled, on_hold, etc.) */}
        {/* {showStatusBanner && (
          <ApplicationStatusCard
            status={activeStatus}
            isAssessmentSubmitted={isSubmitted}
            isAssessmentInProgress={isAssessmentInProgress}
            inProgressStep={inProgressStep}
            credits={credits}
            cohortName={cohortName}
            deadlineDate={deadlineDate}
            scholarshipBand={student?.scholarshipBand || 'none'}
            finalFee={finalFee}
          />
        )} */}

        {/* SECTION 2: APPLICATION JOURNEY TIMELINE */}
        <JourneyTimelineSection
          currentStepIndex={currentStepIndex}
          totalSteps={5}
          fillPercentage={fillPercentage}
          steps={journeySteps}
        />

        {/* SECTION 3: FIVE EXPLORATION CARDS & ASSESSMENT ACTION CARD */}
        <FiveCardsSection
          readCards={cardsExplored}
          totalCount={5}
          isAssessmentInProgress={isAssessmentInProgress}
          inProgressStep={inProgressStep}
          isAssessmentSubmitted={isSubmitted}
          isChecklistAccepted={isChecklistAccepted}
          studentStatus={activeStatus}
        />

        {/* SECTION 4: FEE STATUS & CREDITS CALCULATION */}
        <FeeAndStatsSection
          earnedCredits={credits}
          maxCredits={maxMilestoneCredits}
          currentFee={finalFee}
          fullFee={effectiveFullFee}
          lowestPossibleFee={lowestPossibleFee}
          floorFee={lowestPossibleFee}
          standardFee={standardFee}
          launchOfferFee={launchOfferFee}
          baseFee={launchOfferFee}
          maxScholarship={maxScholarship}
          hasUiuxAddon={hasUiuxAddon}
          uiuxAddonFee={uiuxAddonFee}
          seats={seatCapacity}
          deadlineDate={deadlineDateIso}
          scholarship={scholarship}
          additionalDiscount={student?.additionalDiscount ?? 0}
          additionalDiscountReason={student?.additionalDiscountReason ?? ''}
          creditEvents={student?.creditEvents as any}
          isAssessmentSubmitted={isSubmitted}
          isReadinessBooked={Boolean((student?.creditEvents as any)?.readinessBooked)}
          isSelected={isSelectedOrEnrolled}
          isEnrolled={isEnrolled}
          depositPaid={depositPaid}
          depositAmount={depositAmount}
          remainingPaid={remainingPaid}
          seatConfirmed={seatConfirmed}
          amountPaid={totalAmountPaid}
          accountCreatedCredit={accountCreatedCredit}
          assessmentCredit={assessmentCredit}
          readinessSessionCredit={readinessSessionCredit}
          socialSharePlatformCredit={socialSharePlatformCredit}
          maxSocialShareCredit={maxSocialShareCredit}
        />

        {/* SECTION 5: SUPPORT CHAT & COHORT DETAILS */}
        <AccountSupportSection
          cohortName={cohortName}
          cohortDates={cohortDates}
          cohortSummary={`${COHORT_FINANCE_DEFAULTS.duration}, ${COHORT_FINANCE_DEFAULTS.hours}, in person in Shivajinagar.`}
        />
      </div>
    </>
  )
}
