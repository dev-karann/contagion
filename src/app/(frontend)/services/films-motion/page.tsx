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
import OriginalsSection from '../../_components/OriginalsSection'
import { getAllWebsiteSectionsAction } from '@/app/(admin)/_actions/websiteSectionActions'
import { cdnAsset } from '@/lib/cdn'

const FILM_MOTION_PRINCIPLES: PrincipleItem[] = [
  {
    number: '01',
    title: 'Give the film a reason to exist',
    description:
      'We begin with the role of the film: introduce a brand, explain a product, launch a campaign, create consideration or make a compelling emotional connection. Narrative, format and distribution determine the treatment.',
  },
  {
    number: '02',
    title: 'Design a recognizable motion language',
    description:
      'Typography, transitions, composition, sound, pacing and visual style should express the brand consistently. A single film can inform a modular family of short and long edits.',
  },
  {
    number: '03',
    title: 'Choose production techniques deliberately',
    description:
      'Live action, animation, motion graphics, AI-assisted generation or hybrid production can be considered based on creative quality, rights, privacy, feasibility and budget. Human direction and review remain essential.',
  },
]

const FILM_MOTION_DELIVERABLES: string[][] = [
  [
    'Creative concepts and scripts',
    '2D and 3D motion direction',
    'Social and campaign edits',
  ],
  [
    'Localization and format adaptation',
    'Storyboards and visual treatments',
    'Explainer and product films',
  ],
  [
    'AI-assisted and hybrid films',
    'Delivery formats and production specifications',
  ],
]

const FILM_MOTION_FAQS: FaqItem[] = [
  {
    id: 'fm-faq-1',
    question: 'Can we use AI-generated imagery or footage?',
    answer:
      'Yes, when a tool is appropriate and rights, consent, brand fit and review requirements are addressed.',
  },
  {
    id: 'fm-faq-2',
    question: 'Can one production yield multiple formats?',
    answer:
      'Yes. We plan aspect ratios, cutdowns and frame-safe areas from the start, so a single production can deliver a family of short and long edits.',
  },
  {
    id: 'fm-faq-3',
    question: 'Do you create both live-action and AI-assisted films?',
    answer:
      'Yes. Live action, animation, motion graphics, AI-assisted generation or a hybrid are chosen based on creative quality, rights, feasibility and budget, with human direction throughout.',
  },
  {
    id: 'fm-faq-4',
    question: 'Can we repurpose one film across formats?',
    answer:
      'Yes, when it is planned for. Captions, readable title durations and alternate aspect ratios are built into the plan so the film adapts across channels.',
  },
  {
    id: 'fm-faq-5',
    question: 'Who owns the footage and music?',
    answer:
      'Ownership and usage rights for footage, music, talent and assets are agreed in writing before production. Third-party licenses follow their own terms.',
  },
  {
    id: 'fm-faq-6',
    question: 'Can we use synthetic people or voices?',
    answer:
      'Only where consent, rights, disclosure and brand fit are addressed, and after human review. We do not use them as a shortcut around permissions.',
  },
]

export default async function FilmAndMotionPage() {
  const sectionsData = await getAllWebsiteSectionsAction().catch(() => null)

  return (
    <>
      <HeroBanner
        imageSrc={cdnAsset('/images/films-motion.webp')}
        mobileImageSrc={cdnAsset('/images/films-motion-resp.webp')}
        imageAlt="Film and Motion"
        eyebrow="WHAT WE DO"
        subtitle="Move people,"
        title={
          <>
            NOT JUST
            <br />
            <span className="text-primary">PIXELS.</span>
          </>
        }
      />

      <LogoCarousel items={sectionsData?.hiredBy?.items} />

      <CenteredIntroSection
        text="Film and motion can make a complex idea instantly felt. We blend concept, writing, art direction, animation and production to create distinctive stories in the formats where audiences encounter them."
        ctaLabel="Talk About Film, Motion"
        ctaHref="#contact"
        hideChevronsOnMobile
        className="!pb-[60px]"
        ariaLabel="Film and motion introduction"
      />

      <PrinciplesStackSection
        items={FILM_MOTION_PRINCIPLES}
        showDownIndicator
        className="!pt-[60px] !pb-[60px]"
        ariaLabel="Film and motion principles"
      />

      <DeliverablesTagsSection rows={FILM_MOTION_DELIVERABLES} />

      <GoldFeatureSection
        title={
          <>
            Who this is
            <br />
            built for
          </>
        }
        description="Brands that need an idea to move, explain, entertain or communicate across fast-changing media. The engagement begins with the business decision, not with a predetermined package. A technically impressive video without a convincing idea is expensive decoration. The format must follow the audience, message, duration and placement."
        imageAlt="Who this is built for"
        ariaLabel="Who this is built for"
      />

      <OriginalsSection />

      <InvestigateSection
        lead="Select a storytelling approach, visual treatment, production pathway, motion language, sound direction and deliverable ratios."
        body="We present alternatives with their rationale, trade-offs and the practical situations in which each direction would be used. Feedback should address agreed criteria rather than individual taste alone."
        className="!pt-[60px] !pb-[60px]"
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
        description="Select a storytelling approach, visual treatment, production pathway, motion language, sound direction and deliverable ratios. We present alternatives with their rationale, trade-offs and the practical situations in which each direction would be used. Feedback should address agreed criteria rather than individual taste alone."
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
          'Concept and storyboard, script, animatic where useful, production plan, art direction, editing, motion, subtitles, accessibility versions and approved master exports.',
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
            text: 'A launch film introduces an unfamiliar product with one clear human problem.',
          },
          {
            number: '02',
            text: 'A service business needs an explainer that does not resemble a generic stock montage.',
          },
          {
            number: '03',
            text: 'A premium brand needs motion principles for titles, transitions and recurring social expressions.',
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
        description="The film should have a purpose, a recognizable brand character and an efficient set of cutdowns without becoming a jumble of unrelated clips."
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

      <FaqSection items={FILM_MOTION_FAQS} />
    </>
  )
}
