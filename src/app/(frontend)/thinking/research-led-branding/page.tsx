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
  title: 'Research-Led Branding | Thinking | Contagion',
  description:
    'The best creative decision is not necessarily the safest one.',
}

const ARTICLE_POINTS: ArticlePointItem[] = [
  {
    number: '01',
    title: 'Research creates clarity, not a design by committee',
    description:
      'Good discovery reveals priorities, trade-offs and the audience context. It cannot tell you the one correct color or logo. That remains a creative judgment guided by evidence and application.',
  },
  {
    number: '02',
    title: 'Separate observations from hypotheses',
    description:
      'A customer complaint is evidence of a lived experience. A claim that every customer feels the same way is a hypothesis. Documenting the distinction makes strategy more honest and more useful.',
  },
  {
    number: '03',
    title: 'Test the important assumptions',
    description:
      'Instead of asking which concept people like most, test recognition, comprehension, difference, navigation and trust where possible. Clear criteria support better creative choices.',
  },
  {
    number: '04',
    title: 'The result is confidence to be distinctive',
    description:
      'A research-led approach makes it easier to explain not merely what we chose but why, what it solves and which risks remain.',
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
    title: 'Document the decision trail',
    description:
      'Customer preferences matter, but asking people which logo they like can reduce strategy to taste. A better approach distinguishes the business objective, the customer job, the competitive context and the specific design decision being tested.',
  },
  {
    number: '07',
    title: 'Begin with a falsifiable question',
    description:
      'Instead of "How do we make our brand premium?", ask "Do buyers currently interpret our packaging as entry level because of information hierarchy, material cues or the way price is presented?" Such a question creates concrete research tasks.',
  },
  {
    number: '08',
    title: 'Use the right method for the uncertainty',
    description:
      'Desk research helps map category signals. Interviews help uncover language and motivation. Observational studies show real friction. A structured concept review tests whether a direction communicates its intended message. Not every project needs every method.',
  },
  {
    number: '09',
    title: 'Do not mistake consensus for clarity',
    description:
      'Stakeholders may agree on a safe route because it resembles everything they already know. Research should reveal risks and opportunities, not eliminate the possibility of bold work. A distinctive idea still requires craft and judgment.',
  },
  {
    number: '10',
    title: 'Document the decision trail',
    description:
      'For each major recommendation, record the question, evidence, interpretation, proposed action and unresolved risk. This gives the team a basis for revisiting decisions as markets and products evolve.',
  },
  {
    number: '11',
    title: 'Use what the research cannot tell you',
    description:
      'Research rarely predicts the future with certainty. Creative ambition matters when a brand needs to move beyond existing conventions. The role of evidence is to make those experiments more intelligent, not less imaginative.',
  },
]

export default async function ResearchLedBrandingPage() {
  const sectionsData = await getAllWebsiteSectionsAction().catch(() => null)

  return (
    <>
      <HeroBanner
        imageSrc={cdnAsset('/images/research-led-branding.webp')}
        mobileImageSrc={cdnAsset('/images/research-led-branding-resp.webp')}
        imageAlt="Research-Led Branding"
        eyebrow="OUR THINKING"
        subtitle="The best creative decision is not necessarily"
        title={
          <>
            THE
            <br />
            SAFEST ONE.
          </>
        }
        ctaLabel="Explore Our Approach"
        ctaHref="/approach"
        ctaPosition="below-title"
      />

      <LogoCarousel items={sectionsData?.hiredBy?.items} />

      <CenteredIntroSection
        text="Research should not turn creativity into a vote or produce an average of what competitors already do. It should help a team understand the problem well enough to take a purposeful creative risk."
        ctaLabel="Lets connect"
        ctaHref="#contact"
        className="!pb-[60px]"
        ariaLabel="Research-Led Branding introduction"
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
            id: 'research-led-branding-faq-1',
            question: 'Does research make creative work safer or blander?',
            answer:
              'It should not. Good research helps a team understand the problem well enough to take a purposeful creative risk, not average out what competitors already do.',
          },
          {
            id: 'research-led-branding-faq-2',
            question: 'Should we ask customers which logo they prefer?',
            answer:
              'Preference alone can reduce strategy to taste. We test recognition, comprehension, difference, navigation and trust against clear criteria.',
          },
          {
            id: 'research-led-branding-faq-3',
            question: 'Which research methods do you use?',
            answer:
              'Desk research, interviews, observation and structured concept reviews, chosen to fit the decision. Not every project needs every method.',
          },
          {
            id: 'research-led-branding-faq-4',
            question: 'How are research findings recorded?',
            answer:
              'For each major recommendation we note the question, evidence, interpretation, proposed action and remaining risk, so decisions can be revisited later.',
          },
        ]}
      />
    </>
  )
}
