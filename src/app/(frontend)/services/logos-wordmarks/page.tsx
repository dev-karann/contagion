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
    title: 'Design for the actual context',
    description:
      'We begin with the brand idea, intended audience, relevant competitors and real use cases. A mark that looks good on a presentation slide but fails at 24 pixels, on packaging or in a single color is not finished.',
  },
  {
    number: '02',
    title: 'Explore systems, not just options',
    description:
      'We investigate letterforms, proportion, geometry, optical balance, negative space, motion potential and symbol relationships where appropriate. Concept routes show why an approach fits rather than only how it looks.',
  },
  {
    number: '03',
    title: 'Deliver files people can use',
    description:
      'We define principal and alternate lockups, spacing, minimum sizes, reproduction colors and incorrect usage. Production exports are organized and accompanied by practical guidance.',
  },
]

const CAMPAIGNS_DELIVERABLES: string[][] = [
  [
    'Logo strategy and exploration',
    'Symbol and wordmark refinements',
    'Light, dark and monochrome versions',
  ],
  [
    'Vector and raster production exports',
    'Primary and alternate logo lockups',
    'Optical adjustment and scalability tests',
  ],
  [
    'Responsive and compact marks',
    'Usage specifications',
  ],
]

const CAMPAIGNS_FAQS: FaqItem[] = [
  {
    id: 'logos-faq-1',
    question: 'How many concepts will we receive?',
    answer:
      'The number of creative routes, rounds and applications is agreed in the proposal, based on complexity.',
  },
  {
    id: 'logos-faq-2',
    question: 'Will the logo work in print and digital?',
    answer:
      'Yes. We test the mark at small sizes, in one color, reversed and in motion, and supply versions for print and digital use.',
  },
  {
    id: 'logos-faq-3',
    question: 'Can we request only a logo?',
    answer:
      'Yes. A logo can be scoped on its own, though we still start from the brand idea and real use cases so the mark fits the wider identity.',
  },
  {
    id: 'logos-faq-4',
    question: 'Do you provide editable vector files?',
    answer:
      'Yes. Handover includes master artwork in vector formats plus raster exports for the agreed channels.',
  },
  {
    id: 'logos-faq-5',
    question: 'Is golden-ratio construction part of the process?',
    answer:
      'Only when it helps. We study proportion, geometry and optical balance, but legibility and recognition matter more than any single construction rule.',
  },
  {
    id: 'logos-faq-6',
    question: 'Do you check that a logo is legally unique?',
    answer:
      'We review competitor marks for visual differentiation. Legal clearance and trademark registration require qualified legal counsel.',
  },
]

export default async function LogosAndWordmarksPage() {
  const sectionsData = await getAllWebsiteSectionsAction().catch(() => null)

  return (
    <>
      <HeroBanner
        imageSrc={cdnAsset('/images/logos-wordmarks.webp')}
        mobileImageSrc={cdnAsset('/images/logos-wordmarks-resp.webp')}
        imageAlt="Campaigns"
        eyebrow="WHAT WE DO"
        subtitle="One mark."
        title={
          <>
            A WORLD
            <br />
            OF MEANING.
          </>
        }
        ctaLabel="Talk About Logos & Wordmarks"
        ctaHref="#contact"
        ctaPosition="below-title"
      />

      <LogoCarousel items={sectionsData?.hiredBy?.items} />

      <CenteredIntroSection
        text="The best logos feel simple because the thinking behind them is not. We design marks that are recognizable, technically useful and coherent with the broader identity, whether typographic, symbolic or a combination."
        ctaLabel="Talk About Logos"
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
        description="New founders, companies moving into a more competitive category, and teams replacing inconsistent marks. The engagement begins with the business decision, not with a predetermined package. A logo has to perform in the real world: on a small product label, a phone icon, a dark uniform, a social thumbnail and a large environment. A beautiful presentation is not enough."
        imageAlt="Who this is built for"
        ariaLabel="Who this is built for"
      />

      <InvestigateSection
        lead="Business and brand context, competitor symbol review, application inventory, visual differentiation opportunities, typographic directions and required output sizes."
        body="The most useful test is often not the final full-color master. It is the one-color mark at 20 pixels, the wordmark against a textured background and the relationship to the name in normal reading conditions. We clarify the scope of primary evidence, assumptions and client-supplied materials before recommending a direction."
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
        description="Choose whether the identity needs a wordmark, symbol, monogram or responsive family. Test recognition, legibility, distinctiveness and the relationship between mark and wider system. We present alternatives with their rationale, trade-offs and the practical situations in which each direction would be used. Feedback should address agreed criteria rather than individual taste alone."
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
          'Creative directions, refined master artwork, approved lockups, color variants, clear-space and minimum-size guidance, monochrome and small-format tests, and vector/raster handover.',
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
            text: 'A consumer startup needs a mark that remains readable at marketplace-thumbnail size.',
          },
          {
            number: '02',
            text: 'A portfolio business needs a logic for linking related product marks.',
          },
          {
            number: '03',
            text: 'An established B2B brand needs a respectful evolution, not a costly loss of recognition.',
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
        description="A practical identity retains its character when reduced, reversed, animated, embroidered or placed beside competing marks."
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
