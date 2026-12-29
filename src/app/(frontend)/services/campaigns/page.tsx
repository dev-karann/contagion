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
    title: 'Find the creative tension',
    description:
      'We define the audience, desired behavior, central proposition, cultural and competitive context, media constraints and proof. Strong campaign ideas expose a useful truth, surprise or tension rather than relying on decoration.',
  },
  {
    number: '02',
    title: 'Build a coherent campaign world',
    description:
      'We develop concept routes, copy platforms, art direction, key visuals and treatments for priority channels. The concept must remain identifiable as it shifts from an outdoor poster to a social video or product launch.',
  },
  {
    number: '03',
    title: 'Launch, learn and iterate',
    description:
      'Depending on scope, we prepare an asset matrix, production specifications, localization rules and creative testing recommendations. Performance depends on media, targeting and offer as well as the work itself.',
  },
]

const CAMPAIGNS_DELIVERABLES: string[][] = [
  [
    'Campaign platform and creative strategy',
    'Advertising copy and key visuals',
    'Outdoor, digital and print applications',
  ],
  [
    'Creative versioning and localization',
    'Big idea and concept routes',
    'Social and performance assets',
  ],
  [
    'Launch content and production guides',
    'Testing and optimization recommendations',
  ],
]

const CAMPAIGNS_FAQS: FaqItem[] = [
  {
    id: 'camp-faq-1',
    question: 'Do you buy media?',
    answer:
      'Media planning and buying can be included where agreed or coordinated with an appointed partner.',
  },
  {
    id: 'camp-faq-2',
    question: 'Do you offer ongoing creative support?',
    answer:
      'Yes. We can support a campaign after launch with adaptations and new assets as a separately scoped ongoing engagement.',
  },
  {
    id: 'camp-faq-3',
    question: 'Do you handle campaign strategy and production?',
    answer:
      'Yes. We develop the central idea, copy platform, art direction and key visuals, and can produce launch assets and adaptations within the agreed scope.',
  },
  {
    id: 'camp-faq-4',
    question: 'Can you adapt campaigns for different countries?',
    answer:
      'Yes. We prepare localization rules and adaptation guidance, and work with local language reviewers so the idea stays recognizable in each market.',
  },
  {
    id: 'camp-faq-5',
    question: 'Will you guarantee reach or virality?',
    answer:
      'No. Reach depends on media, targeting, offer and timing as well as the creative. We focus on an idea that is recognizable and worth engaging with.',
  },
  {
    id: 'camp-faq-6',
    question: 'Can AI help with adaptations?',
    answer:
      'Yes, where it is safe. Controlled systems can support size, format and language variations, with editorial and visual checks before release.',
  },
]

export default async function CampaignsPage() {
  const sectionsData = await getAllWebsiteSectionsAction().catch(() => null)

  return (
    <>
      <HeroBanner
        imageSrc={cdnAsset('/images/Campaigns.webp')}
        mobileImageSrc={cdnAsset('/images/Campaigns-resp.webp')}
        imageAlt="Campaigns"
        eyebrow="WHAT WE DO"
        subtitle="Give the idea a life"
        title={
          <>
            BEYOND
            <br />
            THE BRIEF.
          </>
        }
        ctaLabel="Talk About Creative Campaigns"
        ctaHref="#contact"
        ctaPosition="below-title"
      />

      <LogoCarousel items={sectionsData?.hiredBy?.items} />

      <CenteredIntroSection
        text="A campaign should make the brand recognizable, the message understandable and the creative worth engaging with. We develop a central idea with the flexibility to work across channels without losing its point of view."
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
        description="Brands with a product launch, repositioning, seasonal platform or always-on marketing challenge. The engagement begins with the business decision, not with a predetermined package. A campaign can generate impressions while leaving no recognizable idea behind. Frequent disconnected assets may make the brand louder but not more memorable."
        imageAlt="Who this is built for"
        ariaLabel="Who this is built for"
      />

      <InvestigateSection
        lead="Audience and occasion insights, brand strategy, commercial objective, channel context, existing campaign performance and available media formats."
        body="Distinctiveness is not an excuse for ambiguity: the viewer should understand the proposition even if they do not know the brand yet. We clarify the scope of primary evidence, assumptions and client-supplied materials before recommending a direction."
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
        description="Develop and select a central creative proposition, visual language, message hierarchy, asset map and measurement assumptions. We present alternatives with their rationale, trade-offs and the practical situations in which each direction would be used. Feedback should address agreed criteria rather than individual taste alone."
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
          'Campaign concept boards, key visuals, copy system, launch assets, social and display variations, print/outdoor artwork, film/motion direction and adaptation guidance.',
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
            text: 'A product launch uses one distinctive creative territory across shelf, social and digital.',
          },
          {
            number: '02',
            text: 'A B2B category leader needs a provocative but clear idea for a complex offering.',
          },
          {
            number: '03',
            text: 'A hospitality brand needs an editorial campaign that sells the atmosphere without overpromising the experience.',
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
        description="A campaign idea should work as a film, a social post, an outdoor line and a landing-page message without being reinvented in each medium."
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
