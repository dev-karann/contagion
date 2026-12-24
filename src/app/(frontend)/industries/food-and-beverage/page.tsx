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
  title: 'Food & Beverage | Industries | Contagion',
  description:
    'Make the appetite recognizable. Packaging, brand identity, and campaigns for Food & Beverage brands.',
}

const FOOD_BEVERAGE_PRINCIPLES: PrincipleItem[] = [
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

const FOOD_BEVERAGE_CAPABILITIES: CapabilityCardItem[] = [
  {
    id: 'cap-1',
    title: 'Food and beverage brand positioning',
    description: 'Positioning, taste territories, and shelf differentiation.',
    image: '/images/homepage-cards-stack-1.webp',
  },
  {
    id: 'cap-2',
    title: 'Packaging and variant navigation',
    description: 'Structural systems, flavor cues, and clear range hierarchy.',
    image: '/images/homepage-cards-stack-2.webp',
  },
  {
    id: 'cap-3',
    title: 'Product imagery and appetite appeal',
    description: 'Art direction and visual worlds built around provenance and craft.',
    image: '/images/homepage-cards-stack-3.webp',
  },
  {
    id: 'cap-4',
    title: 'Campaigns and retail activation',
    description: 'Integrated ideas built to travel across retail, social, and D2C.',
    image: '/images/homepage-cards-stack-4.webp',
  },
  {
    id: 'cap-5',
    title: 'Identity and verbal systems',
    description: 'Distinctive naming, tone of voice, and brand architecture.',
    image: '/images/homepage-cards-stack-1.webp',
  },
  {
    id: 'cap-6',
    title: 'Product-page content',
    description: 'Compliant packaging copy and structured review processes.',
    image: '/images/homepage-cards-stack-2.webp',
  },
]

const FOOD_BEVERAGE_DECISIONS: BrandDecisionItem[] = [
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

export default async function FoodAndBeveragePage() {
  const sectionsData = await getAllWebsiteSectionsAction().catch(() => null)

  return (
    <>
      <HeroBanner
        imageSrc={cdnAsset('/images/Home_Banner.webp')}
        imageAlt="Food & Beverage"
        eyebrow="INDUSTRIES"
        subtitle="Make"
        title={
          <>
            THE APPETITE
            <br />
            RECOGNIZABLE.
          </>
        }
        ctaLabel="Discuss a Food & Beverage Brief"
        ctaHref="#contact"
        ctaPosition="below-title"
      />

      <LogoCarousel items={sectionsData?.hiredBy?.items} />

      <CenteredIntroSection
        text="Food and beverage buyers make fast, sensory and trust-driven judgments. A cohesive proposition, packaging hierarchy and product story can help a brand feel distinct on a crowded shelf or screen."
        ctaLabel="Tell Us About Your Industry"
        ctaHref="#contact"
        className="!pb-[60px]"
        ariaLabel="Food and beverage introduction"
      />

      <PrinciplesStackSection
        items={FOOD_BEVERAGE_PRINCIPLES}
        showDownIndicator
        className="!pt-[60px] !pb-[60px]"
        ariaLabel="Food and beverage approach"
      />

      <IndustryDeliverablesSection
        items={[
          'Taste cues',
          'Usage occasion',
          'Regulatory claims approval',
          'Provenance',
          'Variant navigation',
        ]}
      />

      <IndustryNoticeSection
        text="Flavors, formats and occasions create an emotional connection, while ingredients, nutrition and value claims demand clarity. Winning a first glance means very little if the product is not understandable. The precise balance between emotion, usefulness and evidence depends on product, price point, location, distribution and audience. We avoid assuming that every company in the category should look the same."
      />

      <IndustryExploreCapabilitiesSection
        exploreText="We examine purchase occasions, shelf navigation conventions, masterbrand visibility, flavor hierarchy and e-commerce thumbnails. A useful system must keep variants distinct without fragmenting the range. We also review the actual channels where people encounter the offer, from a shelf or marketplace listing to an ad, a website, a sales conversation or a physical space."
        items={FOOD_BEVERAGE_CAPABILITIES}
      />

      <IndustryDecisionsSection items={FOOD_BEVERAGE_DECISIONS} />

      <SplitFeatureCtaSection
        imageSrc={cdnAsset('/images/homepage-cards-stack-4.webp')}
        imageAlt="What an effective result looks like"
        eyebrow="WHAT AN EFFECTIVE RESULT LOOKS LIKE"
        title="A range that can introduce its next flavor without becoming unrecognizable."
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
            id: 'food-beverage-faq-1',
            question: 'Do you have sector-specific experience?',
            answer:
              'We will share approved relevant work and experience where available. We will not imply a direct client relationship based only on sector familiarity.',
          },
        ]}
      />
    </>
  )
}
