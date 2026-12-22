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

const BEAUTY_WELLNESS_PRINCIPLES: PrincipleItem[] = [
  {
    number: '01',
    title: 'The category challenge',
    description:
      'Beauty and wellness brands need expressive creative work and careful claims. We connect audience motivations with product truth, packaging and art direction that feels considered rather than interchangeable.',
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

export const metadata: Metadata = {
  title: 'Beauty & Wellness | Industries | Contagion',
  description: 'Build desire without losing credibility. Brand design, packaging, and digital experiences for Beauty & Wellness.',
}

const BEAUTY_CAPABILITIES: CapabilityCardItem[] = [
  {
    id: 'cap-1',
    title: 'Brand proposition and audience insight',
    description: 'Positioning, audience motivations, and competitive differentiation.',
    image: '/images/homepage-cards-stack-1.webp',
  },
  {
    id: 'cap-2',
    title: 'Packaging and range architecture',
    description: 'Structural systems, labels, and clear shelf hierarchy.',
    image: '/images/homepage-cards-stack-2.webp',
  },
  {
    id: 'cap-3',
    title: 'Product imagery and art direction',
    description: 'Sensory visual worlds that balance desire with product truth.',
    image: '/images/homepage-cards-stack-3.webp',
  },
  {
    id: 'cap-4',
    title: 'Campaigns and launch systems',
    description: 'Integrated ideas built to travel across retail, social, and D2C.',
    image: '/images/homepage-cards-stack-4.webp',
  },
  {
    id: 'cap-5',
    title: 'Identity and visual language',
    description: 'Inclusive, considered brand systems that feel distinct in the category.',
    image: '/images/homepage-cards-stack-1.webp',
  },
  {
    id: 'cap-6',
    title: 'Careful claim and approval workflows',
    description: 'Compliant messaging handoff and structured review processes.',
    image: '/images/homepage-cards-stack-2.webp',
  },
]

const BEAUTY_DECISIONS: BrandDecisionItem[] = [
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

export default async function BeautyAndWellnessPage() {
  const sectionsData = await getAllWebsiteSectionsAction().catch(() => null)

  return (
    <>
      <HeroBanner
        imageSrc={cdnAsset('/images/Home_Banner.webp')}
        imageAlt="Beauty & Wellness"
        eyebrow="INDUSTRIES"
        subtitle="Build desire"
        title={
          <>
            WITHOUT
            <br />
            LOSING
            <br />
            CREDIBILITY.
          </>
        }
        ctaLabel="Discuss a Beauty & Wellness Brief"
        ctaHref="#contact"
        ctaPosition="below-title"
      />

      <LogoCarousel items={sectionsData?.hiredBy?.items} />

      <CenteredIntroSection
        text="Beauty and wellness brands need expressive creative work and careful claims. We connect audience motivations with product truth, packaging and art direction that feels considered rather than interchangeable."
        ctaLabel="Tell Us About Your Industry"
        ctaHref="#contact"
        className="!pb-[60px]"
        ariaLabel="Beauty and wellness introduction"
      />

      <PrinciplesStackSection
        items={BEAUTY_WELLNESS_PRINCIPLES}
        showDownIndicator
        className="!pt-[60px] !pb-[60px]"
        ariaLabel="Beauty and wellness approach"
      />

      <IndustryDeliverablesSection
        items={[
          'Benefit hierarchy',
          'Range distinction',
          'Product imagery',
          'Inclusive visual language',
          'Compliant messaging handoff',
        ]}
      />

      <IndustryNoticeSection
        text="Customers need to understand benefit, sensory experience, product role and credibility. Visual polish can create desire, but misleading claims or unclear information can quickly erode trust. The precise balance between emotion, usefulness and evidence depends on product, price point, location, distribution and audience. We avoid assuming that every company in the category should look the same."
      />

      <IndustryExploreCapabilitiesSection
        exploreText="We balance emotional brand territories with product facts, range hierarchy, tone of voice and the buying journey across shelf, marketplace and direct commerce. We also review the actual channels where people encounter the offer, from a shelf or marketplace listing to an ad, a website, a sales conversation or a physical space."
        items={BEAUTY_CAPABILITIES}
      />

      <nIndustryDecisionsSectio items={BEAUTY_DECISIONS} />

      <SplitFeatureCtaSection
        imageSrc={cdnAsset('/images/homepage-cards-stack-4.webp')}
        imageAlt="What an effective result looks like"
        eyebrow="WHAT AN EFFECTIVE RESULT LOOKS LIKE"
        title="A recognizable visual world that makes product families easy to navigate and facts easy to locate."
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
            id: 'beauty-wellness-faq-1',
            question: 'Do you have sector-specific experience?',
            answer:
              'We will share approved relevant work and experience where available. We will not imply a direct client relationship based only on sector familiarity.',
          },
        ]}
      />
    </>
  )
}
