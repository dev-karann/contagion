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
    title: 'SENSE / Get closer to the people',
    description:
      'We listen, review, observe and question. Activities may include stakeholder interviews, research synthesis, category mapping, customer language analysis, journey mapping and opportunity definition. What we do depends on access and project scope.',
  },
  {
    number: '02',
    title: 'THINK / Make a choice worth making',
    description:
      'We turn evidence into a proposition, a narrative and a creative brief. We identify which audiences matter, what tension we should resolve and how the brand can become distinct.',
  },
  {
    number: '03',
    title: 'MAKE / Bring the idea into the world',
    description:
      'We explore territories, develop concepts, refine systems and produce the chosen outputs. We test the design against actual applications, production requirements and usability.',
  },
  {
    number: '04',
    title: 'SPREAD / Launch and learn',
    description:
      'We prepare rollout assets, content and guidelines, coordinate approvals and support measurement or future adaptation where included. Spread is about uptake and advocacy, not the promise of virality.',
  },
]
import { getAllWebsiteSectionsAction } from '@/app/(admin)/_actions/websiteSectionActions'
import { cdnAsset } from '@/lib/cdn'

export default async function ApproachPage() {
  const sectionsData = await getAllWebsiteSectionsAction().catch(() => null)

  return (
    <>
      <HeroBanner
        imageSrc={cdnAsset('/images/Approach.webp')}
        mobileImageSrc={cdnAsset('/images/Approach-resp.webp')}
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

      <FaqSection
        items={[
          {
            id: 'approach-faq-1',
            question: 'Can you start with a discovery workshop?',
            answer:
              'Yes. A focused strategy engagement can clarify the challenge before a larger creative project.',
          },
          {
            id: 'approach-faq-2',
            question: 'How will decisions be made?',
            answer:
              'We agree on objectives, review criteria and named approvers at the start. At each milestone we present alternatives with their rationale and trade-offs, so feedback addresses the agreed criteria rather than individual taste alone.',
          },
        ]}
      />
    </>
  )
}
