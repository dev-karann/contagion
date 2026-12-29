import React from 'react'
import { LogoCarousel, FaqSection } from '@/components/shared'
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

const BRAND_IDENTITY_PRINCIPLES: PrincipleItem[] = [
  {
    number: '01',
    title: 'Make the concept visible',
    description:
      'We develop creative territories from a clearly articulated strategic idea. The design language is tested across real touchpoints so the chosen direction feels coherent rather than decorative.',
  },
  {
    number: '02',
    title: 'Create a flexible visual grammar',
    description:
      'We define how the identity behaves when space is limited, when a product family expands, when campaign content needs variety or when a partner applies the brand. Consistency should not mean sameness.',
  },
  {
    number: '03',
    title: 'Plan for adoption',
    description:
      'We prepare design assets and usage principles that a marketing team, production vendor or developer can interpret. Where needed, we translate the identity into motion, templates and digital components.',
  },
]

const BRAND_IDENTITY_DELIVERABLES: string[][] = [
  [
    'Brand concept and art direction',
    'Typography hierarchy and pairing',
    'Photography and illustration direction',
  ],
  [
    'Stationery and collateral applications',
    'Logo and visual identity system',
    'Color and accessibility guidance',
  ],
  [
    'Graphic patterns and iconography',
    'Templates, motion principles and handoff assets',
  ],
]

export default async function BrandIdentityPage() {
  const sectionsData = await getAllWebsiteSectionsAction().catch(() => null)

  return (
    <>
      <HeroBanner
        imageSrc={cdnAsset('/images/brand-identity.webp')}
        mobileImageSrc={cdnAsset('/images/brand-identity-resp.webp')}
        imageAlt="Brand Identity"
        eyebrow="WHAT WE DO"
        subtitle="Look like nobody else."
        title={
          <>
            FEEL
            <br />
            UNMISTAKABLY
            <br />
            YOU.
          </>
        }
        ctaLabel="Talk About Brand Identity"
        ctaHref="#contact"
        ctaPosition="below-title"
      />

      <LogoCarousel items={sectionsData?.hiredBy?.items} />

      <CenteredIntroSection
        text="An identity is not one mark repeated everywhere. It is a system of typography, image-making, color, motion, composition and voice that creates recognition while adapting to different environments."
        ctaLabel="Talk About Brand Identity"
        ctaHref="#contact"
        hideChevronsOnMobile
        className="!pb-[60px]"
        ariaLabel="Brand identity introduction"
      />

      <PrinciplesStackSection
        items={BRAND_IDENTITY_PRINCIPLES}
        showDownIndicator
        className="!pt-[60px] !pb-[60px]"
        ariaLabel="Brand identity principles"
      />

      <DeliverablesTagsSection rows={BRAND_IDENTITY_DELIVERABLES} />

      <GoldFeatureSection
        title={
          <>
            Who this is
            <br />
            built for
          </>
        }
        description="Organizations whose quality, ambition or market position is no longer reflected in how they look and communicate. The engagement begins with the business decision, not with a predetermined package. When every touchpoint uses a different visual language, advertising, packaging, websites and sales materials fail to accumulate recognition."
        imageAlt="Who this is built for"
        ariaLabel="Who this is built for"
      />

      <InvestigateSection
        lead="Existing asset audit, audience and position review, application mapping, visual territory explorations, typography tests and representative digital/physical mockups."
        body="We explore both expressive and restrained applications so the identity has an emotional range, rather than a single dramatic mockup that is impossible to use consistently. We clarify the scope of primary evidence, assumptions and client-supplied materials before recommending a direction."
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
        description="Select a coherent language of marks, type, color, composition, image treatment, graphic elements and motion rules. Separate fixed identity elements from flexible expressive elements. We present alternatives with their rationale, trade-offs and the practical situations in which each direction would be used. Feedback should address agreed criteria rather than individual taste alone."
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
          'Identity concepts, approved visual system, typography and color specifications, imagery direction, stationery, key applications, accessible digital considerations and rollout guidelines.',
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
            text: 'A premium food brand needs excitement in packaging and confidence in investor materials.',
          },
          {
            number: '02',
            text: 'A multichannel brand needs enough flexibility for social, film, retail and events.',
          },
          {
            number: '03',
            text: 'A SaaS company needs its product interface and communications to feel like one company.',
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
        description="The system should accommodate a sophisticated presentation, a loud campaign, a small product label and a calm information page without losing its identity."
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

      <FaqSection
        items={[
          {
            id: 'brand-identity-faq-1',
            question: 'Can you refresh only part of our identity?',
            answer:
              'Yes, when there is a clear diagnosis of what must stay and what must change.',
          },
          {
            id: 'brand-identity-faq-2',
            question: 'Do you build guidelines too?',
            answer:
              'Yes. We prepare usage principles and rollout guidelines that a marketing team, production vendor or developer can interpret. A full living playbook can be scoped as Brand Playbooks.',
          },
          {
            id: 'brand-identity-faq-3',
            question: 'Do you create every application in the first phase?',
            answer:
              'Not necessarily. We agree on application priorities and build representative applications first. Further touchpoints can follow in later, separately scoped phases.',
          },
          {
            id: 'brand-identity-faq-4',
            question: 'Will the result be accessible?',
            answer:
              'We include accessible digital considerations such as contrast, legibility and readable typography, and test the system across representative applications. Formal accessibility audits are scoped separately where required.',
          },
          {
            id: 'brand-identity-faq-5',
            question: 'Can we keep part of our existing identity?',
            answer:
              'Yes. We audit existing assets and separate what should stay from what must change, so a refresh can protect the recognition you have already built.',
          },
          {
            id: 'brand-identity-faq-6',
            question: 'Can you train our internal team?',
            answer:
              'Yes, where it is scoped. Handover can include rollout training and guidance so your team can apply the identity with confidence.',
          },
        ]}
      />
    </>
  )
}
