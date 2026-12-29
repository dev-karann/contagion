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
    title: 'Begin with the moment of choice',
    description:
      'We review the competitive shelf, customer expectations, price position, usage occasion, product claims and sales channels. We identify what must be understood instantly, what creates desire and what earns trust.',
  },
  {
    number: '02',
    title: 'Design a system that scales',
    description:
      'Range logic matters. We organize masterbrand, sub-brand, flavor or variant names, mandatory information, illustrations and distinct identifiers so new SKUs can grow without damaging brand recognition.',
  },
  {
    number: '03',
    title: 'Respect production reality',
    description:
      'We coordinate artwork against supplied dielines and manufacturing specifications, including print processes, finishes and material considerations. Regulatory claims and legal labeling require client or qualified specialist approval.',
  },
]

const CAMPAIGNS_DELIVERABLES: string[][] = [
  [
    'Packaging strategy and category analysis',
    'Labels, cartons, sleeves and flexible pack graphics',
    'Product imagery and mockups',
  ],
  [
    'Retail and e-commerce application views',
    'Product range and SKU architecture',
    'Dieline artwork and production files',
  ],
  [
    'Print color and finish direction',
    'Packaging refresh and line extension rules',
  ],
]

const CAMPAIGNS_FAQS: FaqItem[] = [
  {
    id: 'packaging-faq-1',
    question: 'Do you also design packaging structure?',
    answer:
      'We can develop structural concepts and coordinate with specialist packaging engineers or vendors; detailed engineering is scoped separately.',
  },
  {
    id: 'packaging-faq-2',
    question: 'Do you check regulatory copy?',
    answer:
      'We organize mandatory information in the artwork, but regulatory claims and legal labeling must be approved by the client or a qualified specialist.',
  },
  {
    id: 'packaging-faq-3',
    question: 'Can you handle a large SKU range?',
    answer:
      'Yes. We create range logic for masterbrand, sub-brand and variant names, so new SKUs can be added without damaging recognition.',
  },
  {
    id: 'packaging-faq-4',
    question: 'Can you create packaging structures and dielines?',
    answer:
      'We develop structural concepts and adapt artwork to supplied dielines. Detailed structural engineering is scoped separately with specialist partners.',
  },
  {
    id: 'packaging-faq-5',
    question: 'Who is responsible for legal labeling?',
    answer:
      'The client, or a qualified specialist appointed by the client, approves legal labeling and regulatory claims. We place approved information in the artwork.',
  },
  {
    id: 'packaging-faq-6',
    question: 'Will the artwork be ready for printing?',
    answer:
      'Yes. We prepare print-ready files against supplied dielines and manufacturing specifications, including print processes and finishes.',
  },
]

export default async function PackagingPage() {
  const sectionsData = await getAllWebsiteSectionsAction().catch(() => null)

  return (
    <>
      <HeroBanner
        imageSrc={cdnAsset('/images/packaging.webp')}
        mobileImageSrc={cdnAsset('/images/packaging-resp.webp')}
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
        ctaLabel="Talk About Packaging"
        ctaHref="#contact"
        ctaPosition="below-title"
      />

      <LogoCarousel items={sectionsData?.hiredBy?.items} />

      <CenteredIntroSection
        text="Packaging needs to tell the right story at the right distance, on the right shelf and on the right screen. We combine consumer understanding, category distinction and production-aware design to make product ranges recognizable and easy to navigate."
        ctaLabel="Talk About Packaging"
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
        description="Consumer brands launching a product, refreshing shelf presence or expanding from a handful of SKUs to a wider range. The engagement begins with the business decision, not with a predetermined package. Packaging is simultaneously brand communication, information architecture, a physical object and a production file. Optimizing only for a portfolio image ignores the actual moment of choice."
        imageAlt="Who this is built for"
        ariaLabel="Who this is built for"
      />

      <InvestigateSection
        lead="Store and marketplace context, audience shopping behavior, competitive pack review, physical format constraints, claim hierarchy, print limitations, SKU count and future variants."
        body="Online thumbnails and physical shelves require different viewing distances. We stress-test both, paying attention to hierarchy before decorative details. We clarify the scope of primary evidence, assumptions and client-supplied materials before recommending a direction."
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
        description="Establish the dominant recognition cues, masterbrand/variant relationship, image and illustration style, claim hierarchy, navigation system and material/finish direction. We present alternatives with their rationale, trade-offs and the practical situations in which each direction would be used. Feedback should address agreed criteria rather than individual taste alone."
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
          'Packaging concepts, master and variant artwork, labels and cartons, approved dieline adaptations, digital mockups, retail/e-commerce views, print-ready file handoff and extension rules.',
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
            text: 'A condiment brand adds six flavors without losing its masterbrand on shelf.',
          },
          {
            number: '02',
            text: 'A private-label range must distinguish good, better and best without confusing shoppers.',
          },
          {
            number: '03',
            text: 'A premium skin-care line needs an identity that works on jars, cartons and digital thumbnails.',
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
        description="A buyer should be able to recognize the range, distinguish the variant and understand the core offer without reading every word."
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
