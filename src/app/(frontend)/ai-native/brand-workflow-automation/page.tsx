import React from 'react'
import type { Metadata } from 'next'
import Image from 'next/image'
import HeroBanner from '@/components/shared/HeroBanner'
import CenteredIntroSection from '@/components/shared/CenteredIntroSection'
import DownIndicator from '@/components/ui/DownIndicator'
import OriginalsSection, { OriginalFilmItem } from '@/app/(frontend)/_components/OriginalsSection'
import AiNativeAlternatingSplitSection, {
  AlternatingSplitItem,
} from '../_components/AiNativeAlternatingSplitSection'
import DeliverablesStackSection, { DeliverableItem } from '@/components/shared/DeliverablesStackSection'
import IndustryDecisionsSection, {
  BrandDecisionItem,
} from '@/app/(frontend)/industries/_components/IndustryDecisionsSection'
import AiNativeExampleSection from '../_components/AiNativeExampleSection'
import AiNativeSafeguardsSection, {
  SafeguardItem,
} from '../_components/AiNativeSafeguardsSection'
import SplitFeatureCtaSection from '@/components/shared/SplitFeatureCtaSection'
import { LogoCarousel, FaqSection } from '@/components/shared'
import { getAllWebsiteSectionsAction } from '@/app/(admin)/_actions/websiteSectionActions'
import { cdnAsset } from '@/lib/cdn'

export const metadata: Metadata = {
  title: 'Brand Workflow Automation | AI-Native | Contagion',
  description:
    'Less repetitive work. More room for the idea. Map recurring tasks, identify safe automation opportunities, and build reliable journeys from brief to approved asset.',
}

const VIDEO_WALL_FILMS: OriginalFilmItem[] = [
  {
    id: 'eat-happy',
    status: 'FILM',
    title: 'Eat Happy restaurant identity',
    description: 'Replace with video poster and file',
    poster: '/images/Home_Banner.webp',
    featured: true,
  },
  {
    id: 'geometric-founder-cards',
    status: 'FILM',
    title: 'Geometric founder cards',
    description: 'Replace with video poster and file',
    poster: '/images/homepage-cards-stack-3.webp',
  },
  {
    id: 'florist-stationery',
    status: 'FILM',
    title: 'Florist stationery',
    description: 'Replace with video poster and file',
    poster: '/images/homepage-cards-stack-4.webp',
  },
]

const SPLIT_SECTIONS: AlternatingSplitItem[] = [
  {
    id: 'where-it-makes-sense',
    title: (
      <>
        Where this service
        <br />
        makes sense
      </>
    ),
    description:
      'Teams producing many approved assets across campaigns, regions, vendors or departments, especially when approval and source-of-truth problems create rework. We define the actual decision or task before selecting a tool or specifying a model. A visually impressive demonstration is not evidence that a production system will be reliable.',
    image: '/images/homepage-cards-stack-1.webp',
    imageAlt: 'Where this service makes sense',
    imagePosition: 'right',
  },
  {
    id: 'what-we-investigate-first',
    title: (
      <>
        What we
        <br />
        investigate first
      </>
    ),
    description:
      'We review the intended audience, creative standards, existing brand assets, user or operator workflow, input data, publishing channels, known failure cases, security requirements and quality expectations. We distinguish work that must be performed by people from tasks that can reasonably be assisted by models or deterministic automation. Where a pilot is appropriate, we agree test criteria before building.',
    image: '/images/homepage-cards-stack-2.webp',
    imageAlt: 'What we investigate first',
    imagePosition: 'left',
  },
]

const DELIVERABLE_ICON = (
  <Image
    src="/icons/Vector.svg"
    alt=""
    width={25}
    height={25}
    className="w-[25px] h-[25px] object-contain"
  />
)

const ENGAGEMENT_DELIVERABLES: DeliverableItem[] = [
  { id: 'del-1', text: 'Creative operations audit', icon: DELIVERABLE_ICON },
  { id: 'del-2', text: 'Workflow and approval mapping', icon: DELIVERABLE_ICON },
  { id: 'del-3', text: 'Content and asset taxonomy', icon: DELIVERABLE_ICON },
  { id: 'del-4', text: 'Data and tool access assessment', icon: DELIVERABLE_ICON },
  { id: 'del-5', text: 'Pilot workflow design', icon: DELIVERABLE_ICON },
  { id: 'del-6', text: 'Human-in-the-loop checkpoints', icon: DELIVERABLE_ICON },
  { id: 'del-7', text: 'Error handling and logs', icon: DELIVERABLE_ICON },
  { id: 'del-8', text: 'Maintenance and ownership documentation', icon: DELIVERABLE_ICON },
]

const HOW_WE_WORK_ITEMS: BrandDecisionItem[] = [
  {
    title: 'SENSE',
    description: 'Understand audience needs, source materials, production context and risk.',
  },
  {
    title: 'THINK',
    description: 'Define the experience or creative system and its boundaries.',
  },
  {
    title: 'MAKE',
    description: 'Prototype, test, refine and document approved outputs or workflows.',
  },
  {
    title: 'SPREAD',
    description: 'Support release, maintenance and learning where ongoing services are contracted.',
  },
  {
    title: '',
    description:
      'Every release should have a named owner for creative direction, factual accuracy, rights and approval. We never use automation as a reason to bypass necessary review.',
  },
]

const PRODUCTION_SAFEGUARDS: SafeguardItem[] = [
  { label: 'Automations must have an explicit owner and rollback path.' },
  { label: 'Do not expose confidential client information to unapproved tools.' },
  { label: 'Document error scenarios and human escalation.' },
  { label: 'Evaluate each integration against supported APIs and permissions.' },
]

export default async function AiCreativeProductionAndFilmsPage() {
  const sectionsData = await getAllWebsiteSectionsAction().catch(() => null)

  return (
    <>
      <HeroBanner
        imageSrc={cdnAsset('/images/Home_Banner.webp')}
        imageAlt="Brand Workflow Automation"
        eyebrow="AI-NATIVE"
        subtitle="Less repetitive work."
        title={
          <>
            MORE ROOM FOR
            <br />
            THE IDEA.
          </>
        }
        ctaLabel="Explore an AI-Native Project"
        ctaHref="#contact"
        ctaPosition="below-title"
      />

      <LogoCarousel items={sectionsData?.hiredBy?.items} />

      <CenteredIntroSection
        text="Creative operations often contain valuable expertise trapped inside file folders, spreadsheets, old emails and informal approvals. We help map recurring tasks, identify safe automation opportunities and build more reliable journeys from brief to approved asset."
        ctaLabel="Explore an AI-Native Project"
        ctaHref="#contact"
        className="!pb-[60px]"
        ariaLabel="Brand Workflow Automation introduction"
      />

      <div className="w-full bg-white pt-[60px] pb-[60px] flex justify-center">
        <DownIndicator />
      </div>

      <AiNativeAlternatingSplitSection items={SPLIT_SECTIONS} />

      <div className="w-full bg-white pt-[60px] flex justify-center">
        <DownIndicator />
      </div>

      <DeliverablesStackSection
        title={
          <>
            What the
            <br />
            engagement
            <br />
            can include
          </>
        }
        items={ENGAGEMENT_DELIVERABLES}
      />

      <IndustryDecisionsSection heading="How we work" items={HOW_WE_WORK_ITEMS} />

      <AiNativeExampleSection
        title={
          <>
            A practical
            <br />
            example
          </>
        }
        description="This scenario is illustrative, not a representation of completed client work or a quantified business result."
      />

      <AiNativeSafeguardsSection items={PRODUCTION_SAFEGUARDS} />

      <SplitFeatureCtaSection
        imageSrc={cdnAsset('/images/homepage-cards-stack-4.webp')}
        imageAlt="What success means"
        eyebrow="WHAT SUCCESS MEANS"
        title="The appropriate outcome is a specific, usable improvement: a better controlled content workflow, a stronger visual release, a clearer digital interaction or less duplicated manual handling."
        description="We agree how to observe quality and performance during discovery, and report measured results only when actual evidence exists."
        ctaTitle={
          <>
            Start with the
            <br />
            opportunity
          </>
        }
        ctaSubtitle="Tell us which part of the experience or production workflow is not working well today, which systems are involved and which outcomes matter. We will propose a responsible starting scope."
        ctaLabel="Explore an AI-Native Project"
        ctaHref="#contact"
        ariaLabel="What success means"
      />

      <FaqSection
        items={[
          {
            id: 'brand-workflow-automation-faq-1',
            question: 'Can you guarantee speed or cost savings?',
            answer:
              'No. Any efficiency estimate must be based on the actual workflow, quality requirements and observed pilot results. We do not publish unsupported percentages.',
          },
          {
            id: 'brand-workflow-automation-faq-2',
            question: 'Will human specialists still review the work?',
            answer:
              'Yes. Every release has a named owner for creative direction, factual accuracy, rights and approval. We never use automation to bypass necessary review.',
          },
          {
            id: 'brand-workflow-automation-faq-3',
            question: 'Can this be delivered in phases?',
            answer:
              'Yes. We usually define a focused first release or pilot with agreed test criteria, then extend it based on real evidence.',
          },
        ]}
      />
    </>
  )
}
