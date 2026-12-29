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
  title: 'AI Creative Production & Films | AI-Native | Contagion',
  description:
    'Explore creative territories, generate or adapt approved imagery, and produce motion and short-form film assets with human-led creative direction.',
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
      'A marketing team wants premium creative variations at different ratios; a startup needs to test several approved visual territories; or a brand wants a concept film before committing to a major physical production. We define the actual decision or task before selecting a tool or specifying a model. A visually impressive demonstration is not evidence that a production system will be reliable.',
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
  { id: 'del-1', text: 'Brief and brand audit', icon: DELIVERABLE_ICON },
  { id: 'del-2', text: 'Storyboard and script development', icon: DELIVERABLE_ICON },
  { id: 'del-3', text: 'Human-led editing and compositing', icon: DELIVERABLE_ICON },
  { id: 'del-4', text: 'Captioning, accessibility and QA versions', icon: DELIVERABLE_ICON },
  { id: 'del-5', text: 'Creative idea and visual-treatment options', icon: DELIVERABLE_ICON },
  { id: 'del-6', text: 'Production-method recommendation', icon: DELIVERABLE_ICON },
  { id: 'del-7', text: 'Aspect-ratio and channel adaptations', icon: DELIVERABLE_ICON },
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
  { label: 'Do not imply that synthetic images are documentary evidence.' },
  { label: 'Review product features, logos, trademarks, talent, voice and music rights.' },
  { label: 'Establish whether client assets may be processed by third-party models.' },
  { label: 'Record approval and source-provenance decisions.' },
]

export default async function AiCreativeProductionAndFilmsPage() {
  const sectionsData = await getAllWebsiteSectionsAction().catch(() => null)

  return (
    <>
      <HeroBanner
        imageSrc={cdnAsset('/images/AI Creative Production and Films.webp')}
        mobileImageSrc={cdnAsset('/images/AI Creative Production and Films-resp.webp')}
        imageAlt="AI Creative Production & Films"
        eyebrow="AI-NATIVE"
        subtitle="Original ideas."
        title={
          <>
            NEW
            <br />
            PRODUCTION
            <br />
            POSSIBILITIES.
          </>
        }
        ctaLabel="Explore an AI-Native Project"
        ctaHref="#contact"
        ctaPosition="below-title"
      />

      <LogoCarousel items={sectionsData?.hiredBy?.items} />

      <CenteredIntroSection
        text="AI-assisted imagery, films and motion are most valuable when they serve an original creative concept instead of becoming the concept. We use the brief, audience and brand system to select a suitable production approach, and maintain human supervision across storytelling, art direction, editing and final quality."
        ctaLabel="Lets connect"
        ctaHref="#contact"
        className="!pb-[60px]"
        ariaLabel="AI Creative Production & Films introduction"
      />

      <div className="w-full bg-white pt-[60px] pb-[60px] flex justify-center">
        <DownIndicator />
      </div>

      <OriginalsSection
        title="Video wall"
        subtitle="Brand films, product films, reels and motion. Stills stand in until videos are uploaded."
        ctaLabel="See all work"
        ctaHref="/work"
        films={VIDEO_WALL_FILMS}
      />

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
            id: 'ai-creative-production-faq-1',
            question: 'Can you guarantee speed or cost savings?',
            answer:
              'No. Any efficiency estimate must be based on the actual workflow, quality requirements and observed pilot results. We do not publish unsupported percentages.',
          },
          {
            id: 'ai-creative-production-faq-2',
            question: 'Will human specialists still review the work?',
            answer:
              'Yes. Every release has a named owner for creative direction, factual accuracy, rights and approval. We never use automation to bypass necessary review.',
          },
          {
            id: 'ai-creative-production-faq-3',
            question: 'Can this be delivered in phases?',
            answer:
              'Yes. We usually define a focused first release or pilot with agreed test criteria, then extend it based on real evidence.',
          },
        ]}
      />
    </>
  )
}
