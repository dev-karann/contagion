import React from 'react'
import type { Metadata } from 'next'
import StudioHeroSection from './_components/StudioHeroSection'
import TypicalWeekSection from './_components/TypicalWeekSection'
import SprintCycleSection from './_components/SprintCycleSection'
import PodStructureSection from './_components/PodStructureSection'
import StudioAspectsSection from './_components/StudioAspectsSection'
import StudioVideosSection from './_components/StudioVideosSection'
import CardNextStep from '@/components/account/CardNextStep'
import { getAuthenticatedStudent, trackCardReadAction } from '@/app/(frontend)/_actions/studentAuth'

export const metadata: Metadata = {
  title: 'How the studio works | Studio Incubator',
  description:
    'In-person AI course in Pune: 12 weeks, 320 hours, AI Product Design and Agentic AI. Pods of four, morning studio sprints, and faculty critiques.',
  alternates: {
    canonical: 'https://www.studioincubator.com/account/studio',
  },
  openGraph: {
    title: 'How the studio works | Studio Incubator',
    description:
      'In-person AI course in Pune: 12 weeks, 320 hours, AI Product Design and Agentic AI. Pods of four, morning studio sprints, and faculty critiques.',
    url: 'https://www.studioincubator.com/account/studio',
    siteName: 'Studio Incubator',
    locale: 'en_IN',
    type: 'website',
  },
}

export default async function AccountStudioPage() {
  const student = await getAuthenticatedStudent()
  if (student) {
    trackCardReadAction('studio').catch(() => {})
  }

  return (
    <>
      <div className="wrap pt-10 pb-24">
        {/* SECTION 1: HERO & COLLAGE */}
        <StudioHeroSection />

        {/* SECTION 2: A TYPICAL WEEK */}
        <TypicalWeekSection />

        {/* SECTION 3: SPRINT CYCLE TIMELINE */}
        <SprintCycleSection />

        {/* SECTION 4: POD STRUCTURE BANNER */}
        <PodStructureSection />

        {/* SECTION 5: 6 STUDIO ASPECTS CARDS */}
        <StudioAspectsSection />

        {/* SECTION 6: STUDIO VIDEOS (Hidden until official video assets are uploaded) */}
        {/* <StudioVideosSection /> */}

        {/* SECTION 7: CARD 2 OF 5 NEXT STEP */}
        <CardNextStep
          currentCard={2}
          totalCards={5}
          title="Next: How selection works"
          nextHref="/account/selection"
          nextLabel="Continue"
        />
      </div>
    </>
  )
}
