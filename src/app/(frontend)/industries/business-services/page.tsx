import React from 'react'
import type { Metadata } from 'next'
import { LogoCarousel, FaqSection } from '@/components/shared'
import HeroBanner from '@/components/shared/HeroBanner'
import CenteredIntroSection from '@/components/shared/CenteredIntroSection'
import PrinciplesStackSection, { PrincipleItem } from '@/components/shared/PrinciplesStackSection'
import SplitFeatureCtaSection from '@/components/shared/SplitFeatureCtaSection'
import IndustryDeliverablesSection from '../_components/IndustryDeliverablesSection'
import IndustryNoticeSection from '../_components/IndustryNoticeSection'
import IndustryExploreCapabilitiesSection, {
  CapabilityCardItem,
} from '../_components/IndustryExploreCapabilitiesSection'
import IndustryDecisionsSection, {
  BrandDecisionItem,
} from '../_components/IndustryDecisionsSection'
import { getAllWebsiteSectionsAction } from '@/app/(admin)/_actions/websiteSectionActions'
import { cdnAsset } from '@/lib/cdn'

export const metadata: Metadata = {
  title: 'Business Services | Industries | Contagion',
  description:
    'Make expertise tangible. Coherent brands across proposals, websites, campaigns and service experiences for Business & Professional Services.',
}

const BUSINESS_SERVICES_PRINCIPLES: PrincipleItem[] = [
  {
    number: '01',
    title: 'The category challenge',
    description:
      'We combine relevant research, strategy, identity, campaigns, packaging where relevant, and digital experiences. The work is tailored to the actual product, channel and commercial situation rather than a generic sector template.',
  },
  {
    number: '02',
    title: 'Where we can help',
    description:
      'We combine relevant research, strategy, identity, campaigns, packaging where relevant, and digital experiences. The work is tailored to the actual product, channel and commercial situation rather than a generic sector template.',
  },
  {
    number: '03',
    title: 'Questions worth asking',
    description:
      'What do customers compare first? Which claims require substantiation? Where is visual consistency essential? What would make the experience easier to choose, use or recommend? These questions shape our discovery.',
  },
]

const BUSINESS_CAPABILITIES: CapabilityCardItem[] = [
  {
    id: 'cap-1',
    title: 'Positioning and service architecture',
    description: 'Positioning, audience motivations, and competitive differentiation.',
    image: '/images/homepage-cards-stack-1.webp',
  },
  {
    id: 'cap-2',
    title: 'Service architecture and naming',
    description: 'Clear offer structure that helps buyers compare capabilities.',
    image: '/images/homepage-cards-stack-2.webp',
  },
  {
    id: 'cap-3',
    title: 'Thought leadership and editorial systems',
    description: 'Distinctive point of view expressed across reports, articles, and decks.',
    image: '/images/homepage-cards-stack-3.webp',
  },
  {
    id: 'cap-4',
    title: 'Websites and digital journeys',
    description: 'Clear navigation from discovery to brief and proposal.',
    image: '/images/homepage-cards-stack-4.webp',
  },
  {
    id: 'cap-5',
    title: 'Identity and visual language',
    description: 'Coherent brand systems across proposals, spaces, and digital touchpoints.',
    image: '/images/homepage-cards-stack-1.webp',
  },
  {
    id: 'cap-6',
    title: 'Campaign and lead-generation creative',
    description: 'Consistent templates and materials for partner and client conversations.',
    image: '/images/homepage-cards-stack-2.webp',
  },
]

const BUSINESS_DECISIONS: BrandDecisionItem[] = [
  {
    title: 'Position',
    description: 'What is the distinctive reason to choose you?',
  },
  {
    title: 'Recognize',
    description: 'Which cues must remain consistent across touchpoints?',
  },
  {
    title: 'Navigate',
    description: 'How easily can people find the right product, tier or service?',
  },
  {
    title: 'Trust',
    description: 'Which evidence, claims and disclosures must be accessible and accurate?',
  },
  {
    title: 'Extend',
    description:
      'Can the system adapt to new formats, markets and channels without constant reinvention?',
  },
]

export default async function BusinessServicesPage() {
  const sectionsData = await getAllWebsiteSectionsAction().catch(() => null)

  return (
    <>
      <HeroBanner
        imageSrc={cdnAsset('/images/Business Services.webp')}
        mobileImageSrc={cdnAsset('/images/Business Services-resp.webp')}
        imageAlt="Business Services"
        eyebrow="INDUSTRIES"
        subtitle="Make"
        title={
          <>
            EXPERTISE
            <br />
            TANGIBLE.
          </>
        }
        ctaLabel="Discuss a Business & Professional Services Brief"
        ctaHref="#contact"
        ctaPosition="below-title"
      />

      <LogoCarousel items={sectionsData?.hiredBy?.items} />

      <CenteredIntroSection
        text="Professional and B2B services need to turn credibility, expertise and distinctive perspective into communications buyers can understand. We build coherent brands across proposals, websites, campaigns and service experiences."
        ctaLabel="Tell Us About Your Industry"
        ctaHref="#contact"
        className="!pb-[60px]"
        ariaLabel="Business services introduction"
      />

      <PrinciplesStackSection
        items={BUSINESS_SERVICES_PRINCIPLES}
        showDownIndicator
        className="!pt-[60px] !pb-[60px]"
        ariaLabel="Business services approach"
      />

      <IndustryDeliverablesSection
        items={[
          'Strategy',
          'Messaging',
          'Thought leadership and website journeys',
          'Service architecture',
          'Visual identity',
        ]}
      />

      <IndustryNoticeSection
        text="Professional-service buyers evaluate competence, trust and relevance before meeting the team. The brand must make a complex service understandable while remaining credible. The precise balance between emotion, usefulness and evidence depends on product, price point, location, distribution and audience. We avoid assuming that every company in the category should look the same."
      />

      <IndustryExploreCapabilitiesSection
        exploreText="We examine buyer questions, decision journeys, service architecture, evidence and the way experts describe the work in real conversations. We also review the actual channels where people encounter the offer, from a shelf or marketplace listing to an ad, a website, a sales conversation or a physical space."
        items={BUSINESS_CAPABILITIES}
      />

      <IndustryDecisionsSection items={BUSINESS_DECISIONS} />

      <SplitFeatureCtaSection
        imageSrc={cdnAsset('/images/homepage-cards-stack-4.webp')}
        imageAlt="What an effective result looks like"
        eyebrow="WHAT AN EFFECTIVE RESULT LOOKS LIKE"
        title="A professional brand with enough character to be remembered and enough evidence to earn a serious conversation."
        description="We define appropriate application and business measures with the client rather than using invented industry statistics or claiming to have researched a particular market without doing so."
        ctaTitle={
          <>
            Talk to us
            <br />
            about your category
          </>
        }
        ctaSubtitle="If the challenge involves a new brand, an existing identity, packaging, a product line, a campaign or a digital experience, we can shape a focused brief around the real decision."
        ctaLabel="Start a Conversation"
        ctaHref="#contact"
        ariaLabel="What an effective result looks like"
      />

      <FaqSection
        items={[
          {
            id: 'business-services-faq-1',
            question: 'Do you have sector-specific experience?',
            answer:
              'We will share approved relevant work and experience where available. We will not imply a direct client relationship based only on sector familiarity.',
          },
        ]}
      />
    </>
  )
}
