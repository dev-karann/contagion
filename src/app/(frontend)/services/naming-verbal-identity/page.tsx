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
    title: 'Start with the strategic territory',
    description:
      'We clarify brand architecture, audience language, category conventions, pronunciation needs, geographic context and the role of the name before generating options. A distinctive name must also be usable.',
  },
  {
    number: '02',
    title: 'Explore, evaluate and refine',
    description:
      'Name territories are assessed against meaning, memorability, potential confusion, tone, linguistic sensitivity and basic digital availability checks. Trademark screening is preliminary and is not legal clearance.',
  },
  {
    number: '03',
    title: 'Build a living voice',
    description:
      'We define narrative themes, tone characteristics, headline patterns, examples and language conventions. Teams need examples for a website, sales message, social campaign and customer support, not a list of abstract adjectives.',
  },
]

const CAMPAIGNS_DELIVERABLES: string[][] = [
  [
    'Naming brief and naming territories',
    'Preliminary availability screening',
    'Brand narrative and story architecture',
  ],
  [
    'Headline and microcopy library',
    'Shortlisted name options and rationale',
    'Tagline and messaging exploration',
  ],
  [
    'Voice and tone principles',
    'Verbal identity usage guide',
  ],
]

const CAMPAIGNS_FAQS: FaqItem[] = [
  {
    id: 'naming-faq-1',
    question: 'Do you register or clear trademarks?',
    answer:
      'We can organize preliminary checks and support handoff to qualified legal counsel. Final clearance and registration are legal services.',
  },
  {
    id: 'naming-faq-2',
    question: 'Can you develop a voice without renaming us?',
    answer:
      'Yes. Verbal identity work such as tone, narrative and messaging can be scoped without changing your name.',
  },
  {
    id: 'naming-faq-3',
    question: 'Do you guarantee trademark availability?',
    answer:
      'No. We run preliminary checks only. Trademark availability and registration must be confirmed by qualified legal counsel.',
  },
  {
    id: 'naming-faq-4',
    question: 'Can you work with a name we already have?',
    answer:
      'Yes. We can build the narrative, tagline territories and voice around your existing name, or advise on naming architecture for new products.',
  },
  {
    id: 'naming-faq-5',
    question: 'Will you write website copy too?',
    answer:
      'Yes, where it is scoped. We can write key pages or provide copy principles and examples your team can follow.',
  },
  {
    id: 'naming-faq-6',
    question: 'How do you keep different writers consistent?',
    answer:
      'We define voice dimensions, headline patterns and real examples for each channel, so every writer can sound recognizably like the same company.',
  },
]

export default async function NamingAndVerbalIdentityPage() {
  const sectionsData = await getAllWebsiteSectionsAction().catch(() => null)

  return (
    <>
      <HeroBanner
        imageSrc={cdnAsset('/images/naming-verbal-identity.webp')}
        mobileImageSrc={cdnAsset('/images/naming-verbal-identity-resp.webp')}
        imageAlt="Campaigns"
        eyebrow="WHAT WE DO"
        subtitle="Give your brand a name"
        title={
          <>
            PEOPLE
            <br />
            CAN CARRY
          </>
        }
        ctaLabel="Talk About Creative Campaigns"
        ctaHref="#contact"
        ctaPosition="below-title"
      />

      <LogoCarousel items={sectionsData?.hiredBy?.items} />

      <CenteredIntroSection
        text="A name, a voice and a clear story help people understand who you are before they experience the rest of the brand. We create verbal systems that work in conversation, search results, product descriptions, pitches and campaigns."
        ctaLabel="Talk About Naming"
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
        description="A new venture seeking a name, a product family expanding into new categories, or an established organization changing its positioning. The engagement begins with the business decision, not with a predetermined package. A clever name is not necessarily easy to say, distinctive in context, culturally appropriate or extendable across future products. Voice becomes inconsistent when each channel invents its own rules."
        imageAlt="Who this is built for"
        ariaLabel="Who this is built for"
      />

      <InvestigateSection
        lead="Name exploration criteria, phonetic and linguistic considerations, market/category conventions, audience associations, international usage requirements and a review of naming constraints supplied by the client."
        body="A name should be evaluated in a realistic sentence, on a product label and in a spoken recommendation, not only as a beautifully typeset word on a slide. We clarify the scope of primary evidence, assumptions and client-supplied materials before recommending a direction."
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
        description="Create distinct naming territories and assess them against memorability, clarity, character, extensibility and likely misunderstandings. Shortlist names for independent legal and domain checks. We present alternatives with their rationale, trade-offs and the practical situations in which each direction would be used. Feedback should address agreed criteria rather than individual taste alone."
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
          'Naming routes and rationale, shortlisted candidates, naming architecture, tagline territories, brand narrative, elevator messages, voice dimensions, example headlines and channel-specific copy principles.',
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
            text: 'A beauty brand needs a name that travels well beyond one ingredient or product.',
          },
          {
            number: '02',
            text: 'A hospitality concept needs a distinct tone that carries from signage to confirmation email.',
          },
          {
            number: '03',
            text: 'An enterprise platform needs a naming framework for modules without turning every feature into a separate brand.',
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
        description="An effective verbal identity helps a founder pitch, a product team label features, a support agent respond and a campaign writer sound recognizably like the same company."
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
