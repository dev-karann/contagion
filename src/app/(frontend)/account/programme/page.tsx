import React from 'react'
import type { Metadata } from 'next'
import ProgrammeHeroSection from './_components/ProgrammeHeroSection'
import ThreeLevelsSection from './_components/ThreeLevelsSection'
import ModulePlanSection from './_components/ModulePlanSection'
import CapstoneGatesSection from './_components/CapstoneGatesSection'
import PortfolioPiecesSection from './_components/PortfolioPiecesSection'
import CardNextStep from '@/components/account/CardNextStep'
import { getAuthenticatedStudent, trackCardReadAction } from '@/app/(frontend)/_actions/studentAuth'
import Label from '@/components/ui/Label'
import Link from 'next/link'

export const metadata: Metadata = {
  title: "What you'll learn and build | Studio Incubator",
  description:
    'In-person AI course in Pune: 12 weeks, 320 hours, AI Product Design and Agentic AI. Build and defend a real AI capstone. No coding needed.',
  alternates: {
    canonical: 'https://www.studioincubator.com/account/programme',
  },
  openGraph: {
    title: "What you'll learn and build | Studio Incubator",
    description:
      'In-person AI course in Pune: 12 weeks, 320 hours, AI Product Design and Agentic AI. Build and defend a real AI capstone. No coding needed.',
    url: 'https://www.studioincubator.com/account/programme',
    siteName: 'Studio Incubator',
    locale: 'en_IN',
    type: 'website',
  },
}

export default async function AccountProgrammePage() {
  const student = await getAuthenticatedStudent()
  if (student) {
    trackCardReadAction('programme').catch(() => {})
  }
  const isEnrolledOrUnlocked =
    Boolean(student?.canAccessSyllabus) || student?.status === 'enrolled'

  return (
    <>
      <div className="wrap pt-10 pb-24">
        {/* SECTION 1: HERO & COLLAGE */}
        <ProgrammeHeroSection />

        {/* Dynamic Gating Notice Banner */}
        {!isEnrolledOrUnlocked && (
          <div className="mt-8 rounded-[20px] border border-si-yellow/50 bg-si-yellow/15 p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-[#E2E5EB] text-[#132855] shrink-0">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
              </span>
              <div>
                <Label variant="ink">Candidate Preview</Label>
                <p className="mt-0.5 text-[14px] text-ink font-medium">
                  Reviewing 33-module overview. Downloadable Figma files, agent templates &amp; pod repos unlock upon enrollment.
                </p>
              </div>
            </div>
            <Link
              href="/account/selection"
              className="text-[13.5px] font-semibold text-ink underline underline-offset-4 hover:opacity-80 shrink-0"
            >
              Check selection status →
            </Link>
          </div>
        )}

        {/* SECTION 2: THREE LEVELS BREAKDOWN */}
        <ThreeLevelsSection />

        {/* SECTION 3: 33-MODULE PLAN & TIME DONUT BREAKDOWN */}
        <ModulePlanSection />

        {/* SECTION 4: CAPSTONE EIGHT GATES */}
        <CapstoneGatesSection />

        {/* SECTION 5: 16 ASSESSED PORTFOLIO PIECES */}
        <PortfolioPiecesSection />

        {/* SECTION 6: CARD 1 OF 5 COMPLETION STEP */}
        <CardNextStep
          currentCard={1}
          totalCards={5}
          title="Next: How the studio works"
          nextHref="/account/studio"
          nextLabel="Continue"
        />
      </div>
    </>
  )
}
