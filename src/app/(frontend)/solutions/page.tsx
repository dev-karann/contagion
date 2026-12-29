import React from 'react'
import type { Metadata } from 'next'
import HeroBanner from '@/components/shared/HeroBanner'
import CenteredIntroSection from '@/components/shared/CenteredIntroSection'
import SolutionsGridSection from './_components/SolutionsGridSection'
import AiNativeExampleSection from '@/app/(frontend)/ai-native/_components/AiNativeExampleSection'
import SolutionsPathwaysSection from './_components/SolutionsPathwaysSection'
import SolutionsExplorePathwaysSection from './_components/SolutionsExplorePathwaysSection'
import { LogoCarousel, FaqSection } from '@/components/shared'
import { getAllWebsiteSectionsAction } from '@/app/(admin)/_actions/websiteSectionActions'
import { cdnAsset } from '@/lib/cdn'

export const metadata: Metadata = {
  title: 'Solutions | Contagion',
  description: 'Integrated brand, digital, and AI-native solutions built around real business decisions.',
}

export default async function SolutionsPage() {
  const sectionsData = await getAllWebsiteSectionsAction().catch(() => null)

  return (
    <>
      <HeroBanner
        imageSrc={cdnAsset('/images/solutions.webp')}
        mobileImageSrc={cdnAsset('/images/solutions-resp.webp')}
        imageAlt="Solutions"
        eyebrow="WHAT BRINGS YOU HERE?"
        subtitle="Different ambitions."
        title={
          <>
            DIFFERENT
            <br />
            STARTING
            <br />
            POINTS.
          </>
        }
        ctaLabel="Start a Conversation"
        ctaHref="#contact"
        ctaPosition="below-title"
      />

      <LogoCarousel items={sectionsData?.hiredBy?.items} />

      <CenteredIntroSection
        text="You may know the problem long before you know which creative discipline will solve it. Choose the ambition that sounds like yours, and we will help map the decisions and expertise needed."
        ctaLabel="Lets connect"
        ctaHref="#contact"
        className="!pb-[60px]"
        ariaLabel="Solutions introduction"
      />

      <SolutionsGridSection />

      <AiNativeExampleSection
        title={
          <>
            Choose the
            <br />
            business problem,
            <br />
            not the department
          </>
        }
        description="A company might need a market entry without a rebrand, a packaging rollout without a new logo, or a better website before a wider campaign. These pathways begin with a desired business outcome and link to the relevant specialist capabilities."
        ctaLabel="Explore AI-Native"
        ctaHref="/ai-native"
      />

      <SolutionsPathwaysSection />

      <SolutionsExplorePathwaysSection />

      <CenteredIntroSection
        heading={
          <>
            How to choose a
            <br />
            starting point
          </>
        }
        text="If you know the deliverable, start with that service. If the business challenge is more complex, begin with a solution pathway or an exploratory conversation. We will not recommend a full rebrand where a narrower, evidence-led intervention is more useful."
        ctaLabel="Discuss Your Brief"
        ctaHref="#contact"
        className="!pt-[60px]"
        ariaLabel="How to choose a starting point"
      />

      <FaqSection
        items={[
          {
            id: 'solutions-faq-1',
            question: 'What is the difference between a solution and a service?',
            answer:
              'A solution starts from a business outcome, such as launching a brand or entering a market, and brings together the specialist services it needs.',
          },
          {
            id: 'solutions-faq-2',
            question: 'What if our need is not listed?',
            answer:
              'Choose the ambition closest to yours or start with a conversation. We will help map the decisions and expertise needed.',
          },
          {
            id: 'solutions-faq-3',
            question: 'Do we need to commission a full rebrand?',
            answer:
              'No. We will not recommend a full rebrand where a narrower, evidence-led intervention is more useful.',
          },
          {
            id: 'solutions-faq-4',
            question: 'Can a solution be delivered in stages?',
            answer:
              'Yes. We usually define a focused first release and plan later work around evidence and feedback.',
          },
        ]}
      />
    </>
  )
}
