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

const BRAND_STRATEGY_PRINCIPLES: PrincipleItem[] = [
  {
    number: '01',
    title: 'Discover what people actually value',
    description:
      'We bring together founder and stakeholder interviews, existing sales and customer evidence, reviews, audience conversations and category analysis. We look for common language, decision drivers, friction points, trust signals and unmet expectations. Assumptions are recorded rather than passed off as research.',
  },
  {
    number: '02',
    title: 'Build a position that can be defended',
    description:
      'Positioning is a choice about whom to serve, what problem to own, which alternatives to challenge and what proof to make visible. We develop strategic territories, stress-test differentiation and turn the chosen direction into a clear promise and reason to believe.',
  },
  {
    number: '03',
    title: 'Make strategy operational',
    description:
      'A strategy is only useful if teams can apply it. We translate it into messaging pillars, audience priorities, voice principles, creative criteria and a decision framework that supports naming, design, content and launch activity.',
  },
]

const BRAND_STRATEGY_DELIVERABLES: string[][] = [
  [
    'Discovery and stakeholder workshops',
    'Competitor and category mapping',
    'Positioning territories',
  ],
  [
    'Archetype and personality recommendations',
    'Audience and category research plan',
    'Segmentation and persona hypotheses',
  ],
  [
    'Brand promise and values',
    'Messaging pillars and strategic brief',
  ],
]

const BRAND_STRATEGY_FAQS: FaqItem[] = [
  {
    id: 'bs-faq-1',
    question: 'Do you conduct primary customer research?',
    answer:
      'We can scope interviews, surveys or moderated research when access, sample requirements and budget permit. Desk research alone is labeled accordingly.',
  },
  {
    id: 'bs-faq-2',
    question: 'Will you guarantee market fit?',
    answer:
      'No. Strategy makes choices clearer and better informed, but market results depend on product, distribution, execution and conditions outside a strategy engagement.',
  },
  {
    id: 'bs-faq-3',
    question: 'Is this a workshop or a full research project?',
    answer:
      'Either. A focused workshop can clarify direction quickly, while a larger engagement can add interviews, audits and primary research. We recommend a scope based on the decision you need to make.',
  },
  {
    id: 'bs-faq-4',
    question: 'Will you tell us which audience to target?',
    answer:
      'We recommend a primary audience and secondary tribes based on the evidence, and show the trade-offs. The final decision remains yours.',
  },
  {
    id: 'bs-faq-5',
    question: 'Do we get a document that others can use?',
    answer:
      'Yes. You receive a positioning platform, audience priorities, messaging hierarchy and a creative brief that sales, design and leadership teams can apply.',
  },
  {
    id: 'bs-faq-6',
    question: 'Can you work with research we already own?',
    answer:
      'Yes. We review existing customer evidence, sales data and past research first, and only recommend new research where gaps remain.',
  },
]

export default async function BrandStrategyPage() {
  const sectionsData = await getAllWebsiteSectionsAction().catch(() => null)

  return (
    <>
      <HeroBanner
        imageSrc={cdnAsset('/images/brand-strategy.webp')}
        mobileImageSrc={cdnAsset('/images/brand-strategy-resp.webp')}
        imageAlt="Brand Strategy"
        eyebrow="WHAT WE DO"
        subtitle="Find the"
        title={
          <>
            DIFFERENCE
            <br />
            THAT MATTERS.
          </>
        }
        ctaLabel="Talk About Brand Research"
        ctaHref="#contact"
        ctaPosition="below-title"
      />

      <LogoCarousel items={sectionsData?.hiredBy?.items} />

      <CenteredIntroSection
        text="Many businesses know what they sell but struggle to explain why their audience should care. We connect business ambitions with customer motivations, competitive realities and cultural context to define a position that can guide meaningful creative work."
        ctaLabel="Talk About Brand Research"
        ctaHref="#contact"
        hideChevronsOnMobile
        className="!pb-[60px]"
        ariaLabel="Brand strategy introduction"
      />

      <PrinciplesStackSection
        items={BRAND_STRATEGY_PRINCIPLES}
        showDownIndicator
        className="!pt-[60px] !pb-[60px]"
        ariaLabel="Brand strategy principles"
      />

      <DeliverablesTagsSection rows={BRAND_STRATEGY_DELIVERABLES} />

      <GoldFeatureSection
        title={
          <>
            Who this is
            <br />
            built for
          </>
        }
        description="A founder preparing for a launch, a CMO confronting a cluttered category, or a leadership team preparing for a repositioning. The engagement begins with the business decision, not with a predetermined package. Teams often start with competing assumptions: sales sees one audience, leadership another, and product a third. A sharper visual identity cannot resolve an unclear value proposition."
        imageAlt="Who this is built for"
        ariaLabel="Who this is built for"
      />

      <InvestigateSection
        lead="Interviews with decision-makers, review of existing customer evidence, a competitor audit, category-language mapping, audience needs and purchase occasions. Primary research such as customer interviews or surveys is scoped and approved separately."
        body="Audience interviews should distinguish what respondents say from how they actually choose. Workshop output should make disagreement visible rather than force premature consensus. We clarify the scope of primary evidence, assumptions and client-supplied materials before recommending a direction."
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
        description="Define the primary audience and secondary tribes; document category conventions worth meeting and conventions worth challenging; agree on the proposition, proof points, brand character and experience principles. We present alternatives with their rationale, trade-offs and the practical situations in which each direction would be used. Feedback should address agreed criteria rather than individual taste alone."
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
          'A positioning platform, audience priorities, messaging hierarchy, brand-story territories, architecture recommendations and a creative brief with explicit decisions and open assumptions.',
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
            text: 'A premium personal-care startup needs a position that avoids both clinical coldness and generic self-care language.',
          },
          {
            number: '02',
            text: 'A fast-growing portfolio needs a masterbrand and sub-brand relationship that customers can understand.',
          },
          {
            number: '03',
            text: 'A mature B2B provider wants to move from a feature-led description to a clearer business outcome.',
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
        description="A strategy is usable when a salesperson can explain the difference, a designer can use it to reject the wrong idea, and leadership can apply it to a real product or market decision."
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

      <FaqSection items={BRAND_STRATEGY_FAQS} />
    </>
  )
}
