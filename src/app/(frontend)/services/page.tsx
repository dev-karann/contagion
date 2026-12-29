import React from 'react'
import { LogoCarousel, StackingCardsSection, StackingCardData, FaqSection } from '@/components/shared'
import HeroBanner from '@/components/shared/HeroBanner'
import CenteredIntroSection from '@/components/shared/CenteredIntroSection'
import PrinciplesStackSection, { PrincipleItem } from '@/components/shared/PrinciplesStackSection'
import WhatWeDeliverLinksSection from './_components/WhatWeDeliverLinksSection'
import ConnectedCapabilitySection from '../about/_components/ConnectedCapabilitySection'
import { getAllWebsiteSectionsAction } from '@/app/(admin)/_actions/websiteSectionActions'
import { cdnAsset } from '@/lib/cdn'

const WHAT_WE_DO_PRINCIPLES: PrincipleItem[] = [
  {
    number: '01',
    title: 'One idea, many expressions',
    description:
      'Your position should shape your identity. Your identity should shape your packaging and website. Your campaign should sound and look like the same brand. We help build those connections from the beginning rather than repair them later.',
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

const PATHWAY_CARDS: StackingCardData[] = [
  {
    id: 'pathway-1',
    step: '01 / RESEARCH & STRATEGY',
    heading: 'Research & Strategy',
    peopleLead: 'Scope & Focus',
    peopleDesc: 'Brand strategy, audience and competitor research, positioning, and architecture.',
    aiHelps: 'Explore',
    aiDesc: '/services/brand-strategy/',
    image: '/images/homepage-cards-stack-1.webp',
  },
  {
    id: 'pathway-2',
    step: '02 / NAMING & VERBAL IDENTITY',
    heading: 'Naming & Verbal Identity',
    peopleLead: 'Scope & Focus',
    peopleDesc: 'Names, voice, messaging hierarchies and story systems.',
    aiHelps: 'Explore',
    aiDesc: '/services/naming-verbal-identity/',
    image: '/images/homepage-cards-stack-2.webp',
  },
  {
    id: 'pathway-3',
    step: '03 / IDENTITY & PACKAGING',
    heading: 'Identity & Packaging',
    peopleLead: 'Scope & Focus',
    peopleDesc: 'Logos, complete visual systems, packaging, ranges and applied production.',
    aiHelps: 'Explore',
    aiDesc: '/services/brand-identity/',
    image: '/images/homepage-cards-stack-3.webp',
  },
  {
    id: 'pathway-4',
    step: '04 / CAMPAIGNS & EXPERIENCES',
    heading: 'Campaigns & Experiences',
    peopleLead: 'Scope & Focus',
    peopleDesc: 'Campaign platforms, film, motion, responsive websites and commerce.',
    aiHelps: 'Explore',
    aiDesc: '/services/campaigns/',
    image: '/images/homepage-cards-stack-4.webp',
  },
  {
    id: 'pathway-5',
    step: '05 / AI-NATIVE',
    heading: 'AI-Native',
    peopleLead: 'Scope & Focus',
    peopleDesc: 'AI-assisted production, controlled adaptation, agents, intelligence and workflows.',
    aiHelps: 'Explore',
    aiDesc: '/services/ai-native/',
    image: '/images/homepage-cards-stack-1.webp',
  },
  {
    id: 'pathway-6',
    step: '06 / GROWTH & STEWARDSHIP',
    heading: 'Growth & Stewardship',
    peopleLead: 'Scope & Focus',
    peopleDesc: 'Creative activation, living playbooks and consistent rollout.',
    aiHelps: 'Explore',
    aiDesc: '/services/growth-activation/',
    image: '/images/homepage-cards-stack-2.webp',
  },
]

export default async function WhatWeDoPage() {
  const sectionsData = await getAllWebsiteSectionsAction().catch(() => null)

  return (
    <>
      <HeroBanner
        imageSrc={cdnAsset('/images/Services.webp')}
        mobileImageSrc={cdnAsset('/images/Services-resp.webp')}
        imageAlt="What We Do"
        eyebrow="WHAT WE DO"
        subtitle="Ideas that connect."
        title={
          <>
            SYSTEMS
            <br />
            THAT LAST.
          </>
        }
        ctaLabel="Discuss your project"
        ctaHref="#contact"
        ctaPosition="below-title"
      />

      <LogoCarousel items={sectionsData?.hiredBy?.items} />

      <CenteredIntroSection
        text="A great brand is a connected experience, not a collection of unrelated assets. We bring research, strategy, creative craft, digital design, content and intelligent technology together around the decisions your business needs to make."
        ctaLabel="Lets connect"
        ctaHref="#contact"
        className="!pb-[60px]"
        ariaLabel="What we do introduction"
      />

      <PrinciplesStackSection
        items={WHAT_WE_DO_PRINCIPLES}
        showDownIndicator
        className="!pt-[60px] !pb-[60px]"
        ariaLabel="How we work"
      />

      <WhatWeDeliverLinksSection />

      <ConnectedCapabilitySection />

      <StackingCardsSection
        showDownIndicator
        title="Explore the pathways"
        cards={PATHWAY_CARDS}
        ctaHeading={
          <>
            How to choose a
            <br />
            starting point
          </>
        }
        ctaSubtitle="If you know the deliverable, start with that service. If the business challenge is more complex, begin with a solution pathway or an exploratory conversation. We will not recommend a full rebrand where a narrower, evidence-led intervention is more useful."
        ctaLabel="Discuss Your Brief"
        ctaHref="#contact"
      />

      <FaqSection
        items={[
          {
            id: 'what-we-do-faq-1',
            question: 'Can we commission only one service?',
            answer:
              'Yes. We support focused assignments as well as connected, multi-discipline engagements. Scope and dependencies are discussed before quoting.',
          },
          {
            id: 'what-we-do-faq-2',
            question: 'Do you work with new brands and established businesses?',
            answer:
              'Yes. We work with ambitious founders and new ventures as well as established companies ready for a distinctive new chapter. The engagement begins with the business decision, not a predetermined package.',
          },
        ]}
      />
    </>
  )
}
