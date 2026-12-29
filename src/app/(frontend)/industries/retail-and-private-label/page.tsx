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
  title: 'Retail & Private Label | Industries | Contagion',
  description:
    'Retail and private label brand systems, packaging, and digital experiences.',
}

const FOOD_BEVERAGE_PRINCIPLES: PrincipleItem[] = [
  {
    number: '01',
    title: 'The category challenge',
    description:
      'Retail and private-label systems must work across categories, packaging formats, price points and hundreds of future extensions. The challenge is designing rules strong enough to scale and flexible enough to compete.',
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
    title: 'Masterbrand and tier systems',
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
    title: 'Vendor-ready production guidelines',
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

export default async function RetailAndPrivateLabelPage() {
  const sectionsData = await getAllWebsiteSectionsAction().catch(() => null)

  return (
    <>
      <HeroBanner
        imageSrc={cdnAsset('/images/Retail and Private Label.webp')}
        mobileImageSrc={cdnAsset('/images/Retail and Private Label-resp.webp')}
        imageAlt="Food & Beverage"
        eyebrow="INDUSTRIES"
        subtitle="Build a portfolio"
        title={
          <>
            PEOPLE CAN
            <br />
            NAVIGATE.
          </>
        }
        ctaLabel="Discuss a Retail & Private Label Brief"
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
          'Architecture',
          'Private-label identities',
          'Supplier artwork coordination',
          'Category codes',
          'SKU templates',
        ]}
      />

      <IndustryNoticeSection
        text="A private-label brand needs range coherence while giving each category enough relevance. Brand architecture and tiering are business decisions as much as visual decisions. The precise balance between emotion, usefulness and evidence depends on product, price point, location, distribution and audience. We avoid assuming that every company in the category should look the same."
      />

      <IndustryExploreCapabilitiesSection
        exploreText="We review category roles, competitor equivalence, price tiers, retail formats, variant navigation and operational file requirements before proposing a design system. We also review the actual channels where people encounter the offer, from a shelf or marketplace listing to an ad, a website, a sales conversation or a physical space."
        items={FOOD_BEVERAGE_CAPABILITIES}
      />

      <IndustryDecisionsSection items={FOOD_BEVERAGE_DECISIONS} />

      <SplitFeatureCtaSection
        imageSrc={cdnAsset('/images/homepage-cards-stack-4.webp')}
        imageAlt="What an effective result looks like"
        eyebrow="WHAT AN EFFECTIVE RESULT LOOKS LIKE"
        title="More consistent recognition with fewer disconnected artwork decisions across categories."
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
            id: 'retail-private-label-faq-1',
            question: 'Do you have sector-specific experience?',
            answer:
              'We will share approved relevant work and experience where available. We will not imply a direct client relationship based only on sector familiarity.',
          },
        ]}
      />
    </>
  )
}
