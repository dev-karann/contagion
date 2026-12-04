import React from 'react'
import type { Metadata } from 'next'
import SelectionHeroSection from './_components/SelectionHeroSection'
import SelectionStagesSection from './_components/SelectionStagesSection'
import SelectionCriteriaSection from './_components/SelectionCriteriaSection'
import ScholarshipBandSection from './_components/ScholarshipBandSection'
import SelectionOutcomesSection from './_components/SelectionOutcomesSection'
import CardNextStep from '@/components/account/CardNextStep'
import { getAuthenticatedStudent, trackCardReadAction } from '@/app/(frontend)/_actions/studentAuth'

export const metadata: Metadata = {
  title: 'How selection works | Studio Incubator',
  description:
    'In-person AI course in Pune: 12 weeks, 320 hours, AI Product Design and Agentic AI. Build and defend a real AI capstone. No coding needed.',
  alternates: {
    canonical: 'https://www.studioincubator.com/account/selection',
  },
  openGraph: {
    title: 'How selection works | Studio Incubator',
    description:
      'In-person AI course in Pune: 12 weeks, 320 hours, AI Product Design and Agentic AI. Build and defend a real AI capstone. No coding needed.',
    url: 'https://www.studioincubator.com/account/selection',
    siteName: 'Studio Incubator',
    locale: 'en_IN',
    type: 'website',
  },
}

export default async function AccountSelectionPage() {
  const student = await getAuthenticatedStudent()
  if (student) {
    trackCardReadAction('selection').catch(() => {})
  }

  let activeStageIndex = 2
  if (student?.status === 'submitted') {
    activeStageIndex = 2
  } else if (student?.status === 'under_review') {
    activeStageIndex = 3
  } else if (student?.status === 'selected' || student?.status === 'enrolled') {
    activeStageIndex = 5
  }

  return (
    <>
      <div className="wrap pt-10 pb-24">
        {/* SECTION 1: HERO & COLLAGE */}
        <SelectionHeroSection />

        {/* SECTION 2: FIVE STAGES TIMELINE */}
        <SelectionStagesSection activeStageIndex={activeStageIndex} />

        {/* SECTION 3: WHAT WE LOOK FOR (POTENTIAL NOT PERFECTION) */}
        <SelectionCriteriaSection />

        {/* SECTION 4: MERIT SCHOLARSHIP LADDER */}
        <ScholarshipBandSection />

        {/* SECTION 5: FOUR POSSIBLE OUTCOMES */}
        <SelectionOutcomesSection />

        {/* SECTION 6: CARD 3 OF 5 NEXT STEP */}
        <CardNextStep
          currentCard={3}
          totalCards={5}
          title="Next: Your fee and scholarship"
          nextHref="/account/fees"
          nextLabel="Continue"
        />
      </div>
    </>
  )
}
