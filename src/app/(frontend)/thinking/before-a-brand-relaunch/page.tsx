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
  title: 'Before a Brand Relaunch | Thinking | Contagion',
  description:
    'Before you change the identity, discover what you cannot afford to lose.',
}

const ARTICLE_POINTS: ArticlePointItem[] = [
  {
    number: '01',
    title: (
      <>
        Ask what is changing
        <br />
        in the business
      </>
    ),
    description:
      'New audiences, categories, leadership, markets or channels can create very different reasons to relaunch. The design task should respond to that reason.',
  },
  {
    number: '02',
    title: (
      <>
        Audit recognition
        <br />
        and friction
      </>
    ),
    description:
      'Review customer associations, current visual assets, purchase cues, channel consistency, competitor context and internal usability.',
  },
  {
    number: '03',
    title: (
      <>
        Choose the
        <br />
        scale of change
      </>
    ),
    description:
      'Some businesses need repositioning. Others need an identity refresh, architecture repair or rollout discipline. These are not equivalent scopes.',
  },
  {
    number: '04',
    title: (
      <>
        Plan migration
        <br />
        as carefully as reveal
      </>
    ),
    description:
      'Packaging inventory, URLs, search visibility, customer communications, sales documents and employee tools need a practical transition plan.',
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
    title: (
      <>
        The temptation to
        <br />
        start with a new logo
      </>
    ),
    description:
      'A visual redesign offers visible momentum, but it may hide a deeper issue in product value, customer experience or positioning. Before commissioning concepts, define the actual change the business wants to make.',
  },
  {
    number: '07',
    title: (
      <>
        Look for
        <br />
        existing equity
      </>
    ),
    description:
      'Find what loyal customers recognize and value. This may be a color, product experience, tone, service ritual, distinctive name or relationship. Not every asset must be preserved, but a change should be deliberate.',
  },
  {
    number: '08',
    title: (
      <>
        Map whose
        <br />
        perception is changing
      </>
    ),
    description:
      'Longstanding customers, new prospects, employees, distributors and investors may perceive the brand differently. A relaunch that works for a new audience can confuse existing supporters unless the transition is carefully explained.',
  },
  {
    number: '09',
    title: (
      <>
        Set degrees
        <br />
        of change
      </>
    ),
    description:
      'Refresh, evolution, repositioning and full rebrand are different interventions. Write down what changes at each level: messaging, design system, product architecture, customer journey and corporate identity.',
  },
  {
    number: '10',
    title: (
      <>
        Plan the transition
        <br />
        as an experience
      </>
    ),
    description:
      'Review old-stock packaging, search results, websites, sales collateral, account communications and signage. A rollout that changes everything overnight may not be operationally realistic or desirable.',
  },
  {
    number: '11',
    title: (
      <>
        How to evaluate
        <br />
        the relaunch
      </>
    ),
    description:
      'Compare the result with the original purpose: clarity, recognition, audience understanding, rollout completion and actual business outcomes where data is available. Avoid declaring success solely because the new identity was widely shared on launch day.',
  },
]

export default async function BeforeABrandRelaunchPage() {
  const sectionsData = await getAllWebsiteSectionsAction().catch(() => null)

  return (
    <>
      <HeroBanner
        imageSrc={cdnAsset('/images/Before a Brand Relaunch.webp')}
        mobileImageSrc={cdnAsset('/images/Before a Brand Relaunch-resp.webp')}
        imageAlt="Before a Brand Relaunch"
        eyebrow="OUR THINKING"
        subtitle="Before you change the identity, discover what you"
        title={
          <>
            CANNOT
            <br />
            AFFORD TO
            <br />
            LOSE.
          </>
        }
        ctaLabel="Explore Our Approach"
        ctaHref="/approach"
        ctaPosition="below-title"
      />

      <LogoCarousel items={sectionsData?.hiredBy?.items} />

      <CenteredIntroSection
        text="A rebrand is tempting when a business wants a fresh start. But some existing recognition is valuable, and changing everything may destroy the very cues customers trust."
        ctaLabel="Lets connect"
        ctaHref="#contact"
        className="!pb-[60px]"
        ariaLabel="Before a Brand Relaunch introduction"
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
            id: 'before-relaunch-faq-1',
            question: 'How do we know if we need a full rebrand?',
            answer:
              'Start by defining the change the business wants to make. Refresh, evolution, repositioning and full rebrand are different interventions, and many businesses need a narrower one.',
          },
          {
            id: 'before-relaunch-faq-2',
            question: 'What should we keep from our current brand?',
            answer:
              'Find what loyal customers recognize and value, such as a color, tone, name or service ritual. Not every asset must be preserved, but every change should be deliberate.',
          },
          {
            id: 'before-relaunch-faq-3',
            question: 'How should a relaunch be rolled out?',
            answer:
              'Plan the transition across packaging stock, websites, search results, sales materials and customer communications. Changing everything overnight is often neither realistic nor desirable.',
          },
          {
            id: 'before-relaunch-faq-4',
            question: 'How do we judge whether the relaunch worked?',
            answer:
              'Compare the result with the original purpose: clarity, recognition, audience understanding, rollout completion and business outcomes where data is available, not launch-day attention alone.',
          },
        ]}
      />
    </>
  )
}
