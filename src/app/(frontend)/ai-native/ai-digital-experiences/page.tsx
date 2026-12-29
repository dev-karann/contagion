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
  title: 'AI-Ready Digital Experiences | AI-Native | Contagion',
  description:
    'A useful digital experience can now respond. Clear navigation, reliable information, and accessible interaction enhanced by contextual intelligence.',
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
      'Consumer catalogs, B2B product discovery, knowledge-heavy services and digital products with complex navigation or repetitive customer questions. We define the actual decision or task before selecting a tool or specifying a model. A visually impressive demonstration is not evidence that a production system will be reliable.',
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
  { id: 'del-1', text: 'User journey and service blueprint', icon: DELIVERABLE_ICON },
  { id: 'del-2', text: 'Relevant AI opportunity assessment', icon: DELIVERABLE_ICON },
  { id: 'del-3', text: 'Conversational interaction design', icon: DELIVERABLE_ICON },
  { id: 'del-4', text: 'Knowledge and retrieval architecture', icon: DELIVERABLE_ICON },
  { id: 'del-5', text: 'Accessibility and privacy review', icon: DELIVERABLE_ICON },
  { id: 'del-6', text: 'Prototype and evaluation scenarios', icon: DELIVERABLE_ICON },
  { id: 'del-7', text: 'Human escalation and fallback UI', icon: DELIVERABLE_ICON },
  { id: 'del-8', text: 'Technical implementation specification', icon: DELIVERABLE_ICON },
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
  { label: 'Support keyboard, screen-reader and reduced-motion experiences.' },
  { label: 'Make it visible when people interact with an AI system.' },
  { label: 'Provide a non-AI path for core tasks where appropriate.' },
  { label: 'Never invent transaction outcomes or account facts.' },
]

export default async function AiCreativeProductionAndFilmsPage() {
  const sectionsData = await getAllWebsiteSectionsAction().catch(() => null)

  return (
    <>
      <HeroBanner
        imageSrc={cdnAsset('/images/ai-digital-experiences.webp')}
        mobileImageSrc={cdnAsset('/images/ai-digital-experiences-resp.webp')}
        imageAlt="AI-Ready Digital Experiences"
        eyebrow="AI-NATIVE"
        subtitle="A useful digital experience"
        title={
          <>
            CAN NOW
            <br />
            RESPOND.
          </>
        }
        ctaLabel="Explore an AI-Native Project"
        ctaHref="#contact"
        ctaPosition="below-title"
      />

      <LogoCarousel items={sectionsData?.hiredBy?.items} />

      <CenteredIntroSection
        text="AI can make a website or product more contextual, but a useful experience still starts with clear navigation, reliable information and accessible interaction. We identify where intelligence reduces friction and where an ordinary interface is more appropriate."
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
            id: 'ai-ready-digital-experiences-faq-1',
            question: 'Can you guarantee speed or cost savings?',
            answer:
              'No. Any efficiency estimate must be based on the actual workflow, quality requirements and observed pilot results. We do not publish unsupported percentages.',
          },
          {
            id: 'ai-ready-digital-experiences-faq-2',
            question: 'Will human specialists still review the work?',
            answer:
              'Yes. Every release has a named owner for creative direction, factual accuracy, rights and approval. We never use automation to bypass necessary review.',
          },
          {
            id: 'ai-ready-digital-experiences-faq-3',
            question: 'Can this be delivered in phases?',
            answer:
              'Yes. We usually define a focused first release or pilot with agreed test criteria, then extend it based on real evidence.',
          },
        ]}
      />
    </>
  )
}
