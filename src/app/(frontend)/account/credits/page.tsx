import React from 'react'
import type { Metadata } from 'next'
import CreditsHeroSection from './_components/CreditsHeroSection'
import CreditsSummarySection from './_components/CreditsSummarySection'
import CreditsWaysListSection from './_components/CreditsWaysListSection'
import SocialShareSection from '@/app/(frontend)/account/status/_components/SocialShareSection'
import CardNextStep from '@/components/account/CardNextStep'
import { getAuthenticatedStudent, trackCardReadAction } from '@/app/(frontend)/_actions/studentAuth'
import { getCampusSettingsAction } from '@/app/(admin)/_actions/settingsActions'
import { COHORT_FINANCE_DEFAULTS } from '@/lib/cohortFinance'
import { db } from '@/db'
import { cohorts } from '@/db/schema'
import { eq } from 'drizzle-orm'

export const metadata: Metadata = {
  title: 'Earn credits | Studio Incubator',
  description:
    'In-person AI course in Pune: 12 weeks, 320 hours, AI Product Design and Agentic AI. Build and defend a real AI capstone. No coding needed.',
  alternates: {
    canonical: 'https://www.studioincubator.com/account/credits',
  },
  openGraph: {
    title: 'Earn credits | Studio Incubator',
    description:
      'In-person AI course in Pune: 12 weeks, 320 hours, AI Product Design and Agentic AI. Build and defend a real AI capstone. No coding needed.',
    url: 'https://www.studioincubator.com/account/credits',
    siteName: 'Studio Incubator',
    locale: 'en_IN',
    type: 'website',
  },
}

export default async function AccountCreditsPage() {
  const [student, settings] = await Promise.all([
    getAuthenticatedStudent(),
    getCampusSettingsAction().catch(() => null),
  ])

  if (student) {
    trackCardReadAction('credits').catch(() => {})
  }

  let cohort = null
  if (student?.cohortSlug) {
    const [c] = await db.select().from(cohorts).where(eq(cohorts.slug, student.cohortSlug)).limit(1)
    cohort = c
  }

  const currentCredits = student?.creditsEarned ?? COHORT_FINANCE_DEFAULTS.signupCredit
  const maxCredits = cohort?.maxCredits || settings?.maxMilestoneCredits || COHORT_FINANCE_DEFAULTS.maxMilestoneCredits
  const isAssessmentSubmitted = Boolean(student?.assessmentSubmitted || student?.status === 'submitted')
  const isReadinessBooked = Boolean((student?.creditEvents as any)?.readinessBooked)
  const isChecklistAccepted = Boolean(
    student?.checklistSubmittedAt ||
      (student?.checklistHardware &&
        student?.checklistTools &&
        student?.checklistAttendance &&
        student?.checklistIntegrity &&
        student?.checklistDiscoveryBooked)
  )
  const inProgressStep =
    student?.assessmentProgress?.step !== undefined && student.assessmentProgress.step !== null
      ? Number(student.assessmentProgress.step) + 1
      : undefined
  const isAssessmentInProgress = Boolean(inProgressStep && inProgressStep > 0 && !isAssessmentSubmitted)

  const creditEvents = (student?.creditEvents as Record<string, any>) || {}
  const initialShares = creditEvents.socialShares || {
    linkedin: Boolean(creditEvents.socialShareCompleted),
    whatsapp: Boolean(creditEvents.socialShareCompleted),
    facebook: Boolean(creditEvents.socialShareCompleted),
    instagram: Boolean(creditEvents.socialShareCompleted),
  }
  const socialSharesCount = [
    Boolean(initialShares.whatsapp || initialShares.twitter),
    Boolean(initialShares.linkedin),
    Boolean(initialShares.facebook),
    Boolean(initialShares.instagram),
  ].filter(Boolean).length

  return (
    <>
      <div className="wrap pt-10 pb-24">
        {/* SECTION 1: HERO & COLLAGE */}
        <CreditsHeroSection currentCredits={currentCredits} maxCredits={maxCredits} />

        {/* SECTION 2: CREDIT RING SUMMARY & DYNAMIC ACTION */}
        <CreditsSummarySection
          currentCredits={currentCredits}
          maxCredits={maxCredits}
          isChecklistAccepted={isChecklistAccepted}
          isAssessmentInProgress={isAssessmentInProgress}
          isAssessmentSubmitted={isAssessmentSubmitted}
          isReadinessBooked={isReadinessBooked}
          socialSharesCount={socialSharesCount}
          inProgressStep={inProgressStep}
        />

        {/* SECTION 3: FOUR WAYS TO EARN CREDITS */}
        <CreditsWaysListSection
          currentCredits={currentCredits}
          isAssessmentSubmitted={isAssessmentSubmitted}
          isReadinessBooked={isReadinessBooked}
          socialSharesCount={socialSharesCount}
          milestones={{
            accountCreatedCredit: cohort?.accountCreatedCredit ?? COHORT_FINANCE_DEFAULTS.signupCredit,
            applicationSubmittedCredit: cohort?.applicationSubmittedCredit ?? COHORT_FINANCE_DEFAULTS.assessmentCredit,
            readinessSessionCredit: cohort?.readinessSessionCredit ?? COHORT_FINANCE_DEFAULTS.readinessSessionCredit,
            socialSharePlatformCredit: cohort?.socialSharePlatformCredit ?? COHORT_FINANCE_DEFAULTS.socialSharePlatformCredit,
            maxSocialShareCredit: cohort?.maxSocialShareCredit ?? COHORT_FINANCE_DEFAULTS.maxSocialShareCredit,
          }}
        />

        {/* SECTION 4: INTERACTIVE SOCIAL SHARE TO EARN CREDITS */}
        <div className="mt-8 sm:mt-12">
          <SocialShareSection initialShares={initialShares} />
        </div>

        {/* SECTION 5: CARD 5 OF 5 COMPLETION STEP */}
        <div className="mt-8 sm:mt-12">
          <CardNextStep
            currentCard={5}
            totalCards={5}
            title={
              isAssessmentSubmitted
                ? 'All five read. Assessment submitted!'
                : "All five read. You're ready for the assessment."
            }
            nextHref={
              isAssessmentSubmitted
                ? '/account'
                : isChecklistAccepted || isAssessmentInProgress
                ? '/account/assessment'
                : '/account/before-you-begin'
            }
            nextLabel={isAssessmentSubmitted ? 'Return to dashboard' : 'Go to the assessment'}
          />
        </div>
      </div>
    </>
  )
}
