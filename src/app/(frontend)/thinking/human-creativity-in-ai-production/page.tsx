import React from 'react'
import type { Metadata } from 'next'
import HeroBanner from '@/components/shared/HeroBanner'
import CenteredIntroSection from '@/components/shared/CenteredIntroSection'
import ThinkingArticlePointsSection, {
  ArticlePointItem,
} from '../_components/ThinkingArticlePointsSection'
import AiNativeAlternatingSplitSection from '@/app/(frontend)/ai-native/_components/AiNativeAlternatingSplitSection'
import InvestigateSection from '@/components/shared/InvestigateSection'
import SplitFeatureCtaSection from '@/components/shared/SplitFeatureCtaSection'
import { LogoCarousel, FaqSection } from '@/components/shared'
import { getAllWebsiteSectionsAction } from '@/app/(admin)/_actions/websiteSectionActions'
import { cdnAsset } from '@/lib/cdn'

export const metadata: Metadata = {
  title: 'Human Creativity in AI Production | Thinking | Contagion',
  description:
    'The new production question is not what AI can make. It is what is worth making.',
}

const ARTICLE_POINTS: ArticlePointItem[] = [
  {
    number: '01',
    title: (
      <>
        The idea should
        <br />
        lead the tool
      </>
    ),
    description:
      'Begin with an audience truth, message and desired response. Choose a visual technique only after the creative intent is clear.',
  },
  {
    number: '02',
    title: (
      <>
        Build controls
        <br />
        into the workflow
      </>
    ),
    description:
      'Character consistency, art direction, product accuracy, claim review, provenance and permissions matter at every stage. High output volume without governance becomes expensive rework.',
  },
  {
    number: '03',
    title: (
      <>
        Use AI where it
        <br />
        improves the outcome
      </>
    ),
    description:
      'Exploration, scene prototyping, adaptation and localization may benefit. Some projects still require conventional filming, illustration or photography.',
  },
  {
    number: '04',
    title: (
      <>
        Measure
        <br />
        the real gain
      </>
    ),
    description:
      'Speed alone is not enough. Consider approval time, consistency, quality, revision effort, creative performance and downstream usability.',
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
        Speed is not the
        <br />
        same as originality
      </>
    ),
    description:
      'Generative tools can create options quickly, but abundance is not necessarily direction. A concept still needs a clear proposition, audience insight, aesthetic judgment and reason to exist.',
  },
  {
    number: '07',
    title: (
      <>
        Choose the production
        <br />
        method after choosing the idea
      </>
    ),
    description:
      'Some stories need an authentic person and real location. Some need animation or crafted typography. Some may benefit from generated environments, compositing, variations or rough prototypes. The tool should not dictate the campaign.',
  },
  {
    number: '08',
    title: (
      <>
        Build a governed
        <br />
        creative pipeline
      </>
    ),
    description:
      'Define the source materials, asset rights, approved model or vendor, review responsibilities, versioning, accessibility requirements and release gates. Record where generated content was used so clients understand provenance and limitations.',
  },
]

export default async function HumanCreativityInAiProductionPage() {
  const sectionsData = await getAllWebsiteSectionsAction().catch(() => null)

  return (
    <>
      <HeroBanner
        imageSrc={cdnAsset('/images/Human Creativity in AI Production.webp')}
        mobileImageSrc={cdnAsset('/images/Human Creativity in AI Production-resp.webp')}
        imageAlt="Human Creativity in AI Production"
        eyebrow="OUR THINKING"
        subtitle="The new production question is not what AI can make."
        title={
          <>
            IT IS WHAT
            <br />
            IS WORTH
            <br />
            MAKING.
          </>
        }
        ctaLabel="Explore Our Approach"
        ctaHref="/approach"
        ctaPosition="below-title"
      />

      <LogoCarousel items={sectionsData?.hiredBy?.items} />

      <CenteredIntroSection
        text="AI-assisted generation can produce abundant visual options. Abundance does not guarantee originality, relevance, rights clearance or a campaign idea. The real advantage comes from creative direction and disciplined production."
        ctaLabel="Lets connect"
        ctaHref="#contact"
        className="!pb-[60px]"
        ariaLabel="Human Creativity in AI Production introduction"
      />

      <ThinkingArticlePointsSection items={ARTICLE_POINTS} showDownIndicator />

      <AiNativeAlternatingSplitSection
        items={[
          {
            id: 'factual-legal-risks',
            title: (
              <>
                Treat factual and
                <br />
                legal risks as design
                <br />
                constraints
              </>
            ),
            description:
              'Synthetic visuals may raise issues around likeness, protected marks, copyrighted material, product accuracy and disclosure. Generated product visuals should not imply features that the actual product does not possess.',
            image: '/images/homepage-cards-stack-1.webp',
            imageAlt: 'Treat factual and legal risks as design constraints',
            imagePosition: 'right',
          },
          {
            id: 'automation-where-repetition-is-real',
            title: (
              <>
                Use automation
                <br />
                where repetition
                <br />
                is real
              </>
            ),
            description:
              'Caption formatting, controlled aspect ratios, file organization and approved localization workflows can be good candidates. High-level concepts, cultural nuance and client-sensitive messaging should stay under creative and human oversight.',
            image: '/images/homepage-cards-stack-2.webp',
            imageAlt: 'Use automation where repetition is real',
            imagePosition: 'left',
          },
        ]}
      />

      <InvestigateSection
        eyebrow="A BETTER QUESTION FOR THE INDUSTRY"
        leadClassName="text-[28px] md:text-[34px] font-light text-black leading-snug"
        lead={
          <>
            Instead of asking whether AI will replace a creative team, ask{' '}
            <span className="font-medium">which creative decisions deserve more time</span> once
            repetitive production work is handled intelligently.
          </>
        }
        body="That is a more useful direction for both brand quality and business operations."
        ctaLabel="Lets connect"
        ctaHref="#contact"
        showDownIndicator={false}
        ariaLabel="A better question for the industry"
      />

      <SplitFeatureCtaSection
        imageSrc={cdnAsset('/images/homepage-cards-stack-3.webp')}
        imageAlt="A practical exercise for your next brief"
        imagePosition="left"
        downIndicatorPosition="none"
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
            id: 'human-creativity-ai-faq-1',
            question: 'Will AI replace creative teams?',
            answer:
              'We think the better question is which creative decisions deserve more time once repetitive production is handled well. Ideas, cultural nuance and sensitive messages stay under human oversight.',
          },
          {
            id: 'human-creativity-ai-faq-2',
            question: 'Where does AI help most in production?',
            answer:
              'Exploration, scene prototyping, adaptation, localization, caption formatting and controlled aspect ratios are good candidates. Some projects still need filming, illustration or photography.',
          },
          {
            id: 'human-creativity-ai-faq-3',
            question: 'What are the risks of synthetic visuals?',
            answer:
              'Likeness, protected marks, copyrighted material, product accuracy and disclosure. Generated product visuals must not imply features the real product does not have.',
          },
          {
            id: 'human-creativity-ai-faq-4',
            question: 'How do you keep AI production governed?',
            answer:
              'We define source materials, rights, approved tools, review owners, versioning and release gates, and we record where generated content was used.',
          },
        ]}
      />
    </>
  )
}
