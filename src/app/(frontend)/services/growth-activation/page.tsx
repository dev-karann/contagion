import React from 'react'
import { LogoCarousel, FaqSection, FaqItem } from '@/components/shared'
import HeroBanner from '@/components/shared/HeroBanner'
import CenteredIntroSection from '@/components/shared/CenteredIntroSection'
import PrinciplesStackSection, { PrincipleItem } from '@/components/shared/PrinciplesStackSection'
import DeliverablesTagsSection from '@/components/shared/DeliverablesTagsSection'
import GoldFeatureSection from '@/components/shared/GoldFeatureSection'
import InvestigateSection from '@/components/shared/InvestigateSection'
import SplitFeatureCtaSection from '@/components/shared/SplitFeatureCtaSection'
import DirectionDeliverablesSection from '@/components/shared/DirectionDeliverablesSection'
import CollaborationStepsSection from '@/components/shared/CollaborationStepsSection'
import FrostedBannerCtaSection from '@/components/shared/FrostedBannerCtaSection'
import { getAllWebsiteSectionsAction } from '@/app/(admin)/_actions/websiteSectionActions'
import { cdnAsset } from '@/lib/cdn'

const CAMPAIGNS_PRINCIPLES: PrincipleItem[] = [
  {
    number: '01',
    title: 'Find the journey that matters',
    description:
      'We map how buyers discover, evaluate, compare, purchase, return and recommend. The aim is to identify brand and experience improvements that make the next step clearer.',
  },
  {
    number: '02',
    title: 'Make campaigns and channels work together',
    description:
      'We develop consistent creative systems for landing pages, CRM communications, paid ads, organic content and launch moments. Each channel has a role; not every channel needs the same creative.',
  },
  {
    number: '03',
    title: 'Improve through evidence',
    description:
      'We work with available analytics, campaign findings, qualitative feedback and business context to recommend what to refine. Attribution and commercial results should be defined carefully rather than overstated.',
  },
]

const CAMPAIGNS_DELIVERABLES: string[][] = [
  [
    'Customer journey and touchpoint mapping',
    'Landing-page and conversion creative',
    'Content and email creative',
  ],
  [
    'Reporting framework and creative insights',
    'Launch and activation planning',
    'Social and performance asset systems',
  ],
  [
    'Experimentation plans',
    'Ongoing creative partner model',
  ],
]

const CAMPAIGNS_FAQS: FaqItem[] = [
  {
    id: 'growth-faq-1',
    question: 'Do you guarantee conversions?',
    answer:
      'No credible creative partner can guarantee outcomes controlled by product, media spend, market conditions and other factors.',
  },
  {
    id: 'growth-faq-2',
    question: 'Can you work with our existing marketing team?',
    answer:
      "Yes. We align with your team's roles and capacity and build creative systems they can use and extend.",
  },
  {
    id: 'growth-faq-3',
    question: 'Do you manage advertising accounts?',
    answer:
      'Media buying and account management are included only when specifically scoped, or coordinated with an appointed partner.',
  },
  {
    id: 'growth-faq-4',
    question: 'What do you measure?',
    answer:
      'We agree brand indicators, conversion definitions and useful reporting intervals at the start, based on your available data, and avoid overstating attribution.',
  },
  {
    id: 'growth-faq-5',
    question: 'Do you guarantee conversion improvements?',
    answer:
      'No. Conversion depends on product, pricing, media and market conditions. We aim for a repeatable cycle of better-informed creative decisions.',
  },
  {
    id: 'growth-faq-6',
    question: 'Can this be a retainer?',
    answer:
      'Yes. Growth and activation work often suits an ongoing arrangement with an agreed rhythm of reviews, content and reporting.',
  },
]

export default async function GrowthAndActivationPage() {
  const sectionsData = await getAllWebsiteSectionsAction().catch(() => null)

  return (
    <>
      <HeroBanner
        imageSrc={cdnAsset('/images/growth-activation.webp')}
        mobileImageSrc={cdnAsset('/images/growth-activation-resp.webp')}
        imageAlt="Growth and Activation"
        eyebrow="WHAT WE DO"
        subtitle="Recognition is the beginning,"
        title={
          <>
            NOT THE
            <br />
            RESULT.
          </>
        }
      />

      <LogoCarousel items={sectionsData?.hiredBy?.items} />

      <CenteredIntroSection
        text="Brand growth comes from a sequence of meaningful experiences. We align identity, messaging, creative assets, digital journeys and measurement so that attention has a better chance of becoming interest, preference and action."
        ctaLabel="Talk About Brand Growth"
        ctaHref="#contact"
        hideChevronsOnMobile
        className="!pb-[60px]"
        ariaLabel="Campaigns introduction"
      />

      <PrinciplesStackSection
        items={CAMPAIGNS_PRINCIPLES}
        showDownIndicator
        className="!pt-[60px] !pb-[60px]"
        ariaLabel="Campaigns principles"
      />

      <DeliverablesTagsSection rows={CAMPAIGNS_DELIVERABLES} />

      <GoldFeatureSection
        title={
          <>
            Who this is
            <br />
            built for
          </>
        }
        description="Brands seeking consistency and learning after a launch, campaign or identity investment. The engagement begins with the business decision, not with a predetermined package. The launch is not the finish line. When assets, channels and measurement are disconnected, the brand can fragment as it grows."
        imageAlt="Who this is built for"
        ariaLabel="Who this is built for"
      />

      <InvestigateSection
        lead="Review brand and campaign assets, audience touchpoints, available first-party performance signals, conversion definitions, team capacity and content needs."
        body="A channel plan should not become an endless request for more content. We identify formats that can be intelligently recomposed while retaining distinctive craft. We clarify the scope of primary evidence, assumptions and client-supplied materials before recommending a direction."
        className="!pb-[60px]"
      />

      <SplitFeatureCtaSection
        imageSrc={cdnAsset('/images/homepage-cards-stack-1.webp')}
        imageAlt="The decisions that shape the work"
        imagePosition="right"
        title={
          <>
            The decisions that
            <br />
            shape the work
          </>
        }
        description="Define activation priorities, recurring creative system, testing approach, brand indicators, useful reporting intervals and ownership. We present alternatives with their rationale, trade-offs and the practical situations in which each direction would be used. Feedback should address agreed criteria rather than individual taste alone."
        className="!pt-[60px]"
        ariaLabel="The decisions that shape the work"
      />

      <DirectionDeliverablesSection
        title={
          <>
            From direction to
            <br />
            usable deliverables
          </>
        }
        points={[
          'Activation calendar, channel content system, campaign adaptations, landing-page improvements, creative testing plan, reporting narratives and recommendations.',
          'Each delivery stage has agreed outputs, review points and named approvers.',
          'Files and handover formats are matched to the actual production and publishing channels.',
        ]}
        cardsHeading={
          <>
            Where this capability is
            <br />
            especially useful
          </>
        }
        cards={[
          {
            number: '01',
            text: 'A new brand needs a coherent 90-day post-launch content rhythm.',
          },
          {
            number: '02',
            text: 'A B2B organization wants campaign learnings to inform sales collateral and site copy.',
          },
          {
            number: '03',
            text: 'A retailer needs better consistency between ads and product pages.',
          },
        ]}
      />

      <SplitFeatureCtaSection
        imageSrc={cdnAsset('/images/homepage-cards-stack-2.webp')}
        imageAlt="How we assess whether it works"
        imagePosition="left"
        downIndicatorPosition="top"
        title={
          <>
            How we assess whether
            <br />
            it works
          </>
        }
        description="The objective is a repeatable cycle of informed creative decisions, not a promise that every metric will rise."
        secondaryDescription="At review, we check work against the agreed brief, representative real-world applications and any evidence available. Actual business outcomes depend on distribution, adoption, execution and conditions outside a design engagement."
        className="!pb-[60px]"
        ariaLabel="How we assess whether it works"
      />

      <CollaborationStepsSection
        showDownIndicator
        steps={[
          {
            number: '01',
            title: 'Discover',
            description:
              'Align on objectives, context, stakeholders, evidence and constraints.',
          },
          {
            number: '02',
            title: 'Define',
            description:
              'Agree on strategic or creative direction, application priorities and review criteria.',
          },
          {
            number: '03',
            title: 'Develop',
            description:
              'Build and refine the agreed assets with representative use-case testing.',
          },
          {
            number: '04',
            title: 'Deliver',
            description:
              'Supply approved files, guidance, source documentation and next-step recommendations.',
          },
        ]}
      />

      <FrostedBannerCtaSection
        titleLines={['SCOPE AND', 'RESPONSIBILITIES']}
        description="We agree deliverables, revision stages, ownership of supplied materials, production dependencies, usage rights and handoff criteria in writing. Third-party fees, research recruitment, specialist legal/regulatory review, hosting, media spending or ongoing maintenance are included only when expressly scoped. This prevents a creative brief from quietly turning into an unsupported promise."
        ctaLabel="Lets connect"
        ctaHref="#contact"
        ariaLabel="Scope and responsibilities"
      />

      <CenteredIntroSection
        heading={
          <>
            A useful place
            <br />
            to start
          </>
        }
        text="Bring the challenge you are trying to solve, the audiences involved, where the work must appear, the likely launch date and the people who make the final decisions. We can then recommend a focused starting scope rather than selling you a list of assets you do not need."
        ctaLabel="Start a Project"
        ctaHref="#contact"
        ariaLabel="A useful place to start"
      />

      <FaqSection items={CAMPAIGNS_FAQS} />
    </>
  )
}
