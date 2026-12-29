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
    title: 'Find credible signals',
    description:
      'We clarify the sources, coverage, sampling limitations, languages and time window. Online sentiment is not a representative census of customers; the methodology must be explicit.',
  },
  {
    number: '02',
    title: 'Interpret, do not merely count',
    description:
      'Themes, unmet needs, moments of delight, recurring language and sources of confusion matter more than a single positive or negative score. Human review is essential for sarcasm, cultural nuance and context.',
  },
  {
    number: '03',
    title: 'Connect insight to action',
    description:
      'We translate patterns into potential messaging refinements, product content improvements, campaign hypotheses and research questions for further testing.',
  },
]

const CAMPAIGNS_DELIVERABLES: string[][] = [
  [
    'Listening brief and source mapping',
    'Sentiment taxonomy and limitations',
    'Audience question mapping',
  ],
  [
    'Creative recommendation backlog',
    'Review and feedback theme analysis',
    'Competitor and category language analysis',
  ],
  [
    'Insight summaries and visual reporting',
    'Monitoring and governance model',
  ],
]

const CAMPAIGNS_FAQS: FaqItem[] = [
  {
    id: 'sentiment-faq-1',
    question: 'Can you analyze private customer data?',
    answer:
      'Only where authorized, legally appropriate and securely scoped. We agree on handling, retention and access requirements first.',
  },
  {
    id: 'sentiment-faq-2',
    question: 'Is sentiment analysis accurate?',
    answer:
      'It is useful but not perfect. We state sources, sampling limits and confidence levels, and use human review for sarcasm, cultural nuance and context.',
  },
  {
    id: 'sentiment-faq-3',
    question: 'Do you scrape private customer data?',
    answer:
      'No. We work only with authorized, legally appropriate sources and agree on privacy limits, handling and retention first.',
  },
  {
    id: 'sentiment-faq-4',
    question: 'Does AI understand sentiment reliably?',
    answer:
      'Not on its own. AI can group themes at scale, but human review is essential for sarcasm, multilingual nuance and context.',
  },
  {
    id: 'sentiment-faq-5',
    question: 'Can we use our existing CRM feedback?',
    answer:
      'Yes, where it is authorized and securely scoped. We agree handling, retention and access requirements before any analysis.',
  },
  {
    id: 'sentiment-faq-6',
    question: 'Can you predict our brand reputation?',
    answer:
      'No. We show what people are discussing and where perceptions may be shifting, and we keep evidence, inference and recommendation separate.',
  },
]

export default async function AudienceAndBrandIntelligencePage() {
  const sectionsData = await getAllWebsiteSectionsAction().catch(() => null)

  return (
    <>
      <HeroBanner
        imageSrc={cdnAsset('/images/sentiment-intelligence.webp')}
        mobileImageSrc={cdnAsset('/images/sentiment-intelligence-resp.webp')}
        imageAlt="Campaigns"
        eyebrow="WHAT WE DO"
        subtitle="Listen for what the"
        title={
          <>
            NUMBERS
            <br />
            CANNOT EXPLAIN.
          </>
        }
        ctaLabel="Talk About Creative Campaigns"
        ctaHref="#contact"
        ctaPosition="below-title"
      />

      <LogoCarousel items={sectionsData?.hiredBy?.items} />

      <CenteredIntroSection
        text="Public conversation, direct customer feedback, review patterns and business data can reveal how a brand is understood. We help turn suitable evidence into questions, hypotheses and practical creative decisions."
        ctaLabel="Talk About Creative Campaigns"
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
        description="Brand teams trying to understand what people are saying, why perceptions change and which signals merit action. The engagement begins with the business decision, not with a predetermined package. A single sentiment score can hide important context. Sarcasm, multilingual nuance, sampling bias and platform mix can distort a simplistic positive/negative chart."
        imageAlt="Who this is built for"
        ariaLabel="Who this is built for"
      />

      <InvestigateSection
        lead="Agree business questions, accessible data sources, historical comparison, channel scope, privacy limits, taxonomy and sampling approach."
        body="A dashboard must make the difference between evidence, inference and recommendation explicit so decisions do not rest on an unexplained score. We clarify the scope of primary evidence, assumptions and client-supplied materials before recommending a direction."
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
        description="Separate observed language from interpretation. Define themes, confidence levels, exceptions, audience/market lenses and a repeatable review cadence. We present alternatives with their rationale, trade-offs and the practical situations in which each direction would be used. Feedback should address agreed criteria rather than individual taste alone."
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
          'Listening framework, structured theme analysis, clustering and summary outputs, representative anonymized examples, dashboard design and action recommendations.',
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
            text: 'A packaging refresh team wants to understand common confusion in product reviews.',
          },
          {
            number: '02',
            text: 'A brand leader compares perception themes before and after an approved campaign.',
          },
          {
            number: '03',
            text: 'A hospitality operator studies repeated experience complaints across public feedback.',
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
        description="A useful report explains not merely whether sentiment moved but what people discussed, where the evidence came from and where conclusions remain uncertain."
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
