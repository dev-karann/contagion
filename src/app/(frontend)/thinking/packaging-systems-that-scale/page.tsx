import React from 'react'
import type { Metadata } from 'next'
import HeroBanner from '@/components/shared/HeroBanner'
import CenteredIntroSection from '@/components/shared/CenteredIntroSection'
import ThinkingArticlePointsSection, {
  ArticlePointItem,
} from '../_components/ThinkingArticlePointsSection'
import SplitFeatureCtaSection from '@/components/shared/SplitFeatureCtaSection'
import { LogoCarousel, FaqSection } from '@/components/shared'
import { getAllWebsiteSectionsAction } from '@/app/(admin)/_actions/websiteSectionActions'
import { cdnAsset } from '@/lib/cdn'

export const metadata: Metadata = {
  title: 'Packaging Systems That Scale | Thinking | Contagion',
  description:
    'A product range should feel like a family, not a photocopy.',
}

const ARTICLE_POINTS: ArticlePointItem[] = [
  {
    number: '01',
    title: 'Define recognition at the masterbrand level',
    description:
      'Keep distinctive assets, name hierarchy and visual logic recognizable even when individual variants change color, imagery or benefit messaging.',
  },
  {
    number: '02',
    title: 'Make variants easy to understand',
    description:
      'Shelf and thumbnail legibility can require different emphases. Important signals must survive a small product card as well as a large physical pack.',
  },
  {
    number: '03',
    title: 'Build for production from the beginning',
    description:
      'Dieline zones, print processes, mandatory information and supplier capabilities can change the visual hierarchy. Include these considerations early.',
  },
  {
    number: '04',
    title: 'Set rules for future products',
    description:
      'A system succeeds when the next SKU can be developed without reopening every fundamental design decision.',
  },
  {
    number: '05',
    title: (
      <>
        A practical perspective
        <br />
        from CONTAGION
      </>
    ),
    description:
      'This article is an editorial viewpoint and working framework, not a claim that CONTAGION conducted a specific empirical study. Any later use of external research statistics or quoted authority must include a source and appropriate context.',
  },
  {
    number: '06',
    title: 'Design for the next ten products',
    description:
      'A customer looking for a specific flavor, size or benefit needs to recognize both the product family and the exact variant. The architecture should make those tasks easier instead of asking the shopper to decode a complicated art direction.',
  },
  {
    number: '07',
    title: 'Separate what stays fixed from what can change',
    description:
      'Fixed cues might include mark placement, package architecture, hierarchy and typography. Flexible cues might include color, illustration, ingredient imagery and variant naming. Too much rigidity makes products indistinguishable; too much variation destroys the family.',
  },
  {
    number: '08',
    title: 'Design for the next ten products',
    description:
      'A good packaging system should anticipate line extensions. Test a hypothetical new SKU with an unusually long name, a different pack format and a special claim. If the design breaks, revise the rules before rolling out the current range.',
  },
  {
    number: '09',
    title: 'The shelf and thumbnail are different tests',
    description:
      "A carton seen at arm's length and a product image shown as a small marketplace thumbnail place different demands on hierarchy. Evaluate recognition and clarity under both conditions rather than relying on large, beautiful mockups.",
  },
  {
    number: '10',
    title: 'Production needs a system too',
    description:
      'File naming, approved copy, printer specifications, color handling, dieline versioning and signoff ownership are operational design. The greatest risk may appear not in the first hero pack but in the fifteenth extension completed under pressure.',
  },
  {
    number: '11',
    title: 'An example without an invented result',
    description:
      'Consider a six-flavor beverage collection. Start by identifying masterbrand cues, then assign a readable variant system and verify each label at its likely viewing size. Build one shared production template but retain enough visual distinction for navigation. This is a framework, not a claim about a completed client project.',
  },
]

export default async function PackagingSystemsThatScalePage() {
  const sectionsData = await getAllWebsiteSectionsAction().catch(() => null)

  return (
    <>
      <HeroBanner
        imageSrc={cdnAsset('/images/Packaging Systems That Scale.webp')}
        mobileImageSrc={cdnAsset('/images/Packaging Systems That Scale-resp.webp')}
        imageAlt="Packaging Systems That Scale"
        eyebrow="OUR THINKING"
        subtitle="A product range should feel like a family,"
        title={
          <>
            NOT A
            <br />
            PHOTOCOPY.
          </>
        }
        ctaLabel="Explore Our Approach"
        ctaHref="/approach"
        ctaPosition="below-title"
      />

      <LogoCarousel items={sectionsData?.hiredBy?.items} />

      <CenteredIntroSection
        text="Every new flavor, format or line extension creates a choice: what stays consistent, and what communicates difference? A strong packaging system can answer both questions."
        ctaLabel="Lets connect"
        ctaHref="#contact"
        className="!pb-[60px]"
        ariaLabel="Packaging Systems That Scale introduction"
      />

      <ThinkingArticlePointsSection items={ARTICLE_POINTS} />

      <SplitFeatureCtaSection
        imageSrc={cdnAsset('/images/homepage-cards-stack-3.webp')}
        imageAlt="A practical exercise for your next brief"
        imagePosition="right"
        downIndicatorPosition="top"
        title={
          <>
            A practical exercise for
            <br />
            your next brief
          </>
        }
        description="Before commissioning the next visual execution, write one sentence describing the decision you need to make, one sentence describing the person whose behavior or experience matters, and three things you know with evidence. Then write down the assumptions you still need to test. This simple separation keeps creative ambition connected to reality."
        ariaLabel="A practical exercise for your next brief"
      />

      <CenteredIntroSection
        heading={
          <>
            Make your
            <br />
            business contagious.
          </>
        }
        text="Start with a short conversation about your brand."
        ctaLabel="Explore Our Approach"
        ctaHref="/approach"
        ariaLabel="Make your business contagious"
      />

      <FaqSection
        items={[
          {
            id: 'packaging-systems-faq-1',
            question: 'What should stay fixed across a range?',
            answer:
              'Usually the mark placement, pack architecture, hierarchy and typography. Color, imagery and variant naming can flex so each product stays easy to find.',
          },
          {
            id: 'packaging-systems-faq-2',
            question: 'How do we know a packaging system will scale?',
            answer:
              'Test a hypothetical new SKU with a long name, a different format and a special claim. If the design breaks, fix the rules before rolling out the range.',
          },
          {
            id: 'packaging-systems-faq-3',
            question: 'Does packaging need to work online as well as on shelf?',
            answer:
              "Yes. A carton at arm's length and a small marketplace thumbnail need different emphasis, so we check recognition and clarity in both.",
          },
          {
            id: 'packaging-systems-faq-4',
            question: 'What production details matter most?',
            answer:
              'File naming, approved copy, printer specifications, color handling, dieline versions and signoff ownership. Risk often appears in later extensions done under pressure.',
          },
        ]}
      />
    </>
  )
}
