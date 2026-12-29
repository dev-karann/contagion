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
  title: 'A Brand Voice That Holds Together | Thinking | Contagion',
  description:
    'Your brand should sound like itself even when different people speak for it.',
}

const ARTICLE_POINTS: ArticlePointItem[] = [
  {
    number: '01',
    title: (
      <>
        Begin with beliefs
        <br />
        and relationships
      </>
    ),
    description:
      'Decide what the brand believes, how it treats people, which category habits it rejects and how much explanation it owes a newcomer.',
  },
  {
    number: '02',
    title: (
      <>
        Use contrasting
        <br />
        examples
      </>
    ),
    description:
      'Instead of saying "playful but professional," show an actual headline, an onboarding message, an apology and a product description.',
  },
  {
    number: '03',
    title: (
      <>
        Set boundaries,
        <br />
        not only adjectives
      </>
    ),
    description:
      'Document where humor is inappropriate, how claims are substantiated, when directness matters and how language adapts across markets.',
  },
  {
    number: '04',
    title: (
      <>
        Make the voice
        <br />
        usable with AI systems
      </>
    ),
    description:
      'Approved examples and explicit guardrails can help a supervised content workflow, but every generated statement still requires checking for truth and tone.',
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
        Voice is a
        <br />
        system of choices
      </>
    ),
    description:
      'A brand voice is not just three adjectives. "Bold, playful and human" does not tell a customer-service writer how to explain a delay or a product manager how to describe a technical limitation. Translate personality into observable writing decisions.',
  },
  {
    number: '07',
    title: (
      <>
        Separate voice
        <br />
        from tone
      </>
    ),
    description:
      'Voice is what stays recognizable. Tone adapts to context. A brand can be provocative in a campaign and calm in a security notice without becoming two different organizations.',
  },
  {
    number: '08',
    title: (
      <>
        Build a vocabulary
        <br />
        that belongs to the brand
      </>
    ),
    description:
      'List preferred words, terms that need explanation and phrases to avoid. Replace vague superlatives with real product or service facts. Create examples that demonstrate judgment rather than demanding robotic repetition.',
  },
  {
    number: '09',
    title: (
      <>
        Write for the point
        <br />
        of the interaction
      </>
    ),
    description:
      'A navigation label should help someone move. An article should explain an idea. A product description should make a choice easier. A form error should tell someone how to recover. Personality should never obscure these tasks.',
  },
  {
    number: '10',
    title: (
      <>
        Test with
        <br />
        difficult examples
      </>
    ),
    description:
      'Write a headline, an invoice reminder, a complaint response, a launch email and an accessibility statement. If the supposed voice only works in advertising, the rules are not complete.',
  },
  {
    number: '11',
    title: 'Make it maintainable',
    description:
      'Use a living guide with examples, review ownership, approved terminology and a process for proposing changes. AI-assisted drafts may help with initial variants, but accountable editors still need to approve factual and sensitive messages.',
  },
]

export default async function ABrandVoiceThatHoldsTogetherPage() {
  const sectionsData = await getAllWebsiteSectionsAction().catch(() => null)

  return (
    <>
      <HeroBanner
        imageSrc={cdnAsset('/images/A Brand Voice That Holds Together.webp')}
        mobileImageSrc={cdnAsset('/images/A Brand Voice That Holds Together-resp.webp')}
        imageAlt="A Brand Voice That Holds Together"
        eyebrow="OUR THINKING"
        subtitle="Your brand should sound like itself even when"
        title={
          <>
            DIFFERENT
            <br />
            PEOPLE SPEAK
            <br />
            FOR IT.
          </>
        }
        ctaLabel="Explore Our Approach"
        ctaHref="/approach"
        ctaPosition="below-title"
      />

      <LogoCarousel items={sectionsData?.hiredBy?.items} />

      <CenteredIntroSection
        text="A useful voice system does not demand that every sentence sound identical. It defines a character that survives different situations: advertising, support, investor communication and product guidance."
        ctaLabel="Lets connect"
        ctaHref="#contact"
        className="!pb-[60px]"
        ariaLabel="A Brand Voice That Holds Together introduction"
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
            id: 'brand-voice-faq-1',
            question: 'What is the difference between voice and tone?',
            answer:
              'Voice is what stays recognizable. Tone adapts to the situation, so a brand can be bold in a campaign and calm in a security notice without becoming two organizations.',
          },
          {
            id: 'brand-voice-faq-2',
            question: 'Why are three adjectives not enough?',
            answer:
              'Words like bold or playful do not tell a writer how to explain a delay or describe a limitation. A voice system needs real examples and clear guardrails.',
          },
          {
            id: 'brand-voice-faq-3',
            question: 'How do we test whether our voice works?',
            answer:
              'Write a headline, an invoice reminder, a complaint response, a launch email and an accessibility statement. If the voice only works in advertising, the rules are incomplete.',
          },
          {
            id: 'brand-voice-faq-4',
            question: 'Can AI tools write in our brand voice?',
            answer:
              'Approved examples and guardrails can support AI-assisted drafts, but accountable editors still check every statement for truth and tone.',
          },
        ]}
      />
    </>
  )
}
