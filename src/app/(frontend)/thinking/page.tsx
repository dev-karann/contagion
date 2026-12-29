import React from 'react'
import type { Metadata } from 'next'
import HeroBanner from '@/components/shared/HeroBanner'
import CenteredIntroSection from '@/components/shared/CenteredIntroSection'
import PrinciplesStackSection, { PrincipleItem } from '@/components/shared/PrinciplesStackSection'
import AiNativeExampleSection from '@/app/(frontend)/ai-native/_components/AiNativeExampleSection'
import ThinkingArticlesGridSection from './_components/ThinkingArticlesGridSection'
import DownIndicator from '@/components/ui/DownIndicator'
import { LogoCarousel, FaqSection } from '@/components/shared'
import { getAllWebsiteSectionsAction } from '@/app/(admin)/_actions/websiteSectionActions'
import { cdnAsset } from '@/lib/cdn'

export const metadata: Metadata = {
  title: 'Thinking | Contagion',
  description: 'Perspectives, essays, and practical frameworks on brand, digital, and AI-native systems.',
}

const THINKING_PRINCIPLES: PrincipleItem[] = [
  {
    number: '01',
    title: 'People and tribes',
    description:
      'Explore belonging, customer behavior, community, perception and brand preference without reducing people to demographic stereotypes.',
  },
  {
    number: '02',
    title: 'Brand strategy and identity',
    description:
      'Examine positioning, naming, identity systems, brand architecture, distinctiveness and the real work of implementing an identity.',
  },
  {
    number: '03',
    title: 'Packaging and commerce',
    description:
      'Discuss range design, shelf behavior, product naming, e-commerce imagery and consistency across growing portfolios.',
  },
  {
    number: '04',
    title: 'AI-native creativity',
    description:
      'Consider human direction, production systems, rights, intelligence, conversational experiences and the operational impact of emerging tools.',
  },
]

export default async function ThinkingPage() {
  const sectionsData = await getAllWebsiteSectionsAction().catch(() => null)

  return (
    <>
      <HeroBanner
        imageSrc={cdnAsset('/images/Thinking.webp')}
        mobileImageSrc={cdnAsset('/images/Thinking-resp.webp')}
        imageAlt="Thinking"
        eyebrow="THINKING"
        subtitle="The question is where the"
        title={
          <>
            INTERESTING
            <br />
            WORK BEGINS.
          </>
        }
        ctaLabel="Explore All Articles"
        ctaHref="#articles"
        ctaPosition="below-title"
      />

      <LogoCarousel items={sectionsData?.hiredBy?.items} />

      <CenteredIntroSection
        text="Ideas, observations and practical thinking about people, identity, creative work, packaging, digital experiences and intelligent technology. We publish perspectives that can help founders, marketing leaders and product teams make better decisions."
        ctaLabel="Lets connect"
        ctaHref="#contact"
        className="!pb-[60px]"
        ariaLabel="Thinking introduction"
      />

      <PrinciplesStackSection
        items={THINKING_PRINCIPLES}
        showDownIndicator
        className="!pt-[60px] !pb-[60px]"
        ariaLabel="Thinking themes"
      />

      <AiNativeExampleSection
        title={
          <>
            Questions
            <br />
            worth exploring
            <br />
            in public
          </>
        }
        description="Our thinking section should be a useful reference for brand owners, founders, marketers and creative leaders. We publish practical frameworks, carefully argued perspectives and evidence that readers can evaluate, not generic keyword articles. Every final article needs a named author, review date and sources for external factual claims."
        ctaLabel="Lets connect"
        ctaHref="#contact"
      />

      <ThinkingArticlesGridSection />

      <div className="w-full bg-white pt-[40px] flex justify-center">
        <DownIndicator />
      </div>

      <CenteredIntroSection
        heading={
          <>
            How to choose
            <br />
            a starting point
          </>
        }
        text="If you know the deliverable, start with that service. If the business challenge is more complex, begin with a solution pathway or an exploratory conversation. We will not recommend a full rebrand where a narrower, evidence-led intervention is more useful."
        ctaLabel="Discuss Your Brief"
        ctaHref="#contact"
        className="!pt-[40px]"
        ariaLabel="How to choose a starting point"
      />

      <FaqSection
        items={[
          {
            id: 'thinking-faq-1',
            question: 'Who is the Thinking section written for?',
            answer:
              'Brand owners, founders, marketing leaders, product teams and creative leaders who want practical frameworks and carefully argued perspectives to help them make better decisions.',
          },
          {
            id: 'thinking-faq-2',
            question: 'Are the articles based on CONTAGION research studies?',
            answer:
              'No. The articles are editorial viewpoints and working frameworks. Any external research or statistics we cite include a source and context.',
          },
          {
            id: 'thinking-faq-3',
            question: 'Which topics do you write about?',
            answer:
              'People and tribes, brand strategy and identity, packaging and commerce, and AI-native creativity.',
          },
          {
            id: 'thinking-faq-4',
            question: 'Who writes and reviews the articles?',
            answer:
              'Every final article carries a named author, a review date and sources for external factual claims.',
          },
        ]}
      />
    </>
  )
}
