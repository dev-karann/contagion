import React from 'react'
import { LogoCarousel, FaqSection } from '@/components/shared'
import HeroBanner from '@/components/shared/HeroBanner'
import PrinciplesStackSection, { PrincipleItem } from '@/components/shared/PrinciplesStackSection'
import ApproachIntroSection from './_components/ApproachIntroSection'
import HumanReviewSection from './_components/HumanReviewSection'
import EngagementRhythmSection from './_components/EngagementRhythmSection'
import ApproachDeliverablesSection from './_components/ApproachDeliverablesSection'
import ApproachFrameworkGridSection from './_components/ApproachFrameworkGridSection'
import ProcessClarificationSection from './_components/ProcessClarificationSection'

const APPROACH_PRINCIPLES: PrincipleItem[] = [
  {
    number: '01',
    title: 'One idea, many expressions',
    description:
      'The foundation of modern enterprise learning. From instructional design to AI-driven learning systems, these services help organisations build engaging, scalable, and measurable learning experiences.',
  },
  {
    number: '02',
    title: 'Work with us at the right point',
    description:
      'Engage us at the discovery stage, when you need a complete new brand, for a defined packaging or campaign engagement, or as an ongoing creative partner. We clarify what must be decided before anything is designed.',
  },
  {
    number: '03',
    title: 'Clarity before production',
    description:
      'We document objectives, audience assumptions, decision-makers, success criteria, approvals, deliverables and rollout needs. That protects creative quality and keeps the project focused on business outcomes.',
  },
  {
    number: '04',
    title: 'Expertise, without unnecessary complexity',
    description:
      'You get the right people and disciplines for the challenge. We use emerging tools responsibly where they add value, while maintaining review, intellectual-property considerations and brand quality controls.',
  },
]
import { getAllWebsiteSectionsAction } from '@/app/(admin)/_actions/websiteSectionActions'
import { cdnAsset } from '@/lib/cdn'

export default async function ApproachPage() {
  const sectionsData = await getAllWebsiteSectionsAction().catch(() => null)

  return (
    <>
      <HeroBanner
        imageSrc={cdnAsset('/images/Home_Banner.webp')}
        imageAlt="Our Approach"
        eyebrow="OUR APPROACH"
        subtitle="We find the wild tribes that"
        title={
          <>
            MAKE IDEAS
            <br />
            CONTAGIOUS.
          </>
        }
        ctaLabel="Work With Us"
        ctaHref="#contact"
        ctaPosition="below-title"
      />

      <LogoCarousel items={sectionsData?.hiredBy?.items} />

      <ApproachIntroSection />

      <PrinciplesStackSection
        items={APPROACH_PRINCIPLES}
        showDownIndicator
        className="!pt-[60px]"
        ariaLabel="Our approach principles"
      />

      <HumanReviewSection />

      <EngagementRhythmSection />

      <ApproachDeliverablesSection />

      <ApproachFrameworkGridSection />

      <ProcessClarificationSection />

      <FaqSection />
    </>
  )
}
