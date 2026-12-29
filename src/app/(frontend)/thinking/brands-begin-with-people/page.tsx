import React from 'react'
import type { Metadata } from 'next'
import HeroBanner from '@/components/shared/HeroBanner'
import CenteredIntroSection from '@/components/shared/CenteredIntroSection'
import AiNativeExampleSection from '@/app/(frontend)/ai-native/_components/AiNativeExampleSection'
import PrinciplesStackSection, { PrincipleItem } from '@/components/shared/PrinciplesStackSection'
import AiNativeAlternatingSplitSection from '@/app/(frontend)/ai-native/_components/AiNativeAlternatingSplitSection'
import InvestigateSection from '@/components/shared/InvestigateSection'
import SplitFeatureCtaSection from '@/components/shared/SplitFeatureCtaSection'
import { LogoCarousel, FaqSection } from '@/components/shared'
import { getAllWebsiteSectionsAction } from '@/app/(admin)/_actions/websiteSectionActions'
import { cdnAsset } from '@/lib/cdn'

export const metadata: Metadata = {
  title: 'Brands Begin With People | Thinking | Contagion',
  description:
    'Explore belonging, customer behavior, community, perception and brand preference without reducing people to demographic stereotypes.',
}

const PEOPLE_PRINCIPLES: PrincipleItem[] = [
  {
    number: '01',
    title: 'Look for the moments that change a decision',
    description:
      'A good research question might be: What does this purchase say about me? What am I trying to avoid? Who introduced me to this category? Which signals reduce my uncertainty? These reveal opportunities a demographic chart can miss.',
  },
  {
    number: '02',
    title: 'Belonging changes the brief',
    description:
      'If a brand wants to earn a place in a community, it must understand shared language and unwritten expectations. That may affect a product name, imagery, packaging tone or customer-support experience.',
  },
  {
    number: '03',
    title: 'What to do next',
    description:
      'Interview customers about actual recent decisions, not only opinions. Compare what they say with observed behavior where available. Document contradictions and avoid treating one anecdote as a universal truth.',
  },
  {
    number: '04',
    title: 'A practical perspective from CONTAGION',
    description:
      'This article is an editorial viewpoint and working framework, not a claim that CONTAGION conducted a specific empirical study. Any later use of external research statistics or quoted authority must include a source and appropriate context.',
  },
]

export default async function BrandsBeginWithPeoplePage() {
  const sectionsData = await getAllWebsiteSectionsAction().catch(() => null)

  return (
    <>
      <HeroBanner
        imageSrc={cdnAsset('/images/brands-begin-with-people.webp')}
        mobileImageSrc={cdnAsset('/images/brands-begin-with-people-resp.webp')}
        imageAlt="Brands Begin With People"
        eyebrow="OUR THINKING"
        subtitle="A buyer is not a demographic."
        title={
          <>
            A TRIBE IS
            <br />
            NOT A TARGET
            <br />
            SEGMENT.
          </>
        }
        ctaLabel="Explore Our Approach"
        ctaHref="/approach"
        ctaPosition="below-title"
      />

      <LogoCarousel items={sectionsData?.hiredBy?.items} />

      <CenteredIntroSection
        text="Demographic labels can be useful operational shortcuts, but they rarely tell us why people choose, trust or advocate for a brand. Shared motivations and contexts often explain more than broad age brackets."
        ctaLabel="Lets connect"
        ctaHref="#contact"
        className="!pb-[60px]"
        ariaLabel="Brands Begin With People introduction"
      />

      <AiNativeExampleSection
        title={
          <>
            The trap of
            <br />
            convenient categories
          </>
        }
        description="When we describe someone only as a millennial, parent or professional, we risk treating an entire group as though it thinks alike. Real buying decisions occur inside routines, constraints, identities, social relationships and aspirations."
        ctaLabel="Lets connect"
        ctaHref="#contact"
      />

      <PrinciplesStackSection
        items={PEOPLE_PRINCIPLES}
        showDownIndicator
        className="!pt-[60px] !pb-[60px]"
        ariaLabel="Brands begin with people principles"
      />

      <AiNativeAlternatingSplitSection
        items={[
          {
            id: 'demographic-starting-coordinate',
            title: (
              <>
                The demographic is a
                <br />
                starting coordinate,
                <br />
                not an explanation
              </>
            ),
            description:
              'Age and geography can help define a media audience, but they do not tell us why people choose, what they fear, who influences their decision or what the purchase means to them. A brand for first-time homeowners, for example, may be shaped more by uncertainty, pride and practical confidence than by an age bracket. Start with a real human task and the context around it.',
            image: '/images/homepage-cards-stack-1.webp',
            imageAlt: 'The demographic is a starting coordinate, not an explanation',
            imagePosition: 'right',
          },
          {
            id: 'tribes-shared-meaning',
            title: (
              <>
                Tribes are formed
                <br />
                around shared
                <br />
                meaning
              </>
            ),
            description:
              'A tribe does not need to be a social-media community. It may be a professional group, a shared hobby, a family stage, a belief, a place or an aspiration. The relevant question is what connects those people and why the brand deserves a place in their interactions. We should not assume that every brand can or should manufacture a community.',
            image: '/images/homepage-cards-stack-2.webp',
            imageAlt: 'Tribes are formed around shared meaning',
            imagePosition: 'left',
          },
        ]}
      />

      <section className="w-full bg-white py-[80px] md:py-[100px]" aria-label="Research principles">
        <div className="wrap">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
            <article className="bg-[#FAFAFA] p-8 md:p-10 flex flex-col">
              <div className="w-12 h-12 rounded-full border border-[#CFCFCF] flex items-center justify-center text-[28px] font-normal text-black mb-6">
                1
              </div>
              <h2 className="text-[24px] font-normal text-black leading-snug mb-4">
                Listen beyond the
                <br />
                customer interview
              </h2>
              <p className="txt">
                Interviews reveal language and perception, but people do not always predict their
                own behavior. Combine interviews where possible with actual journey evidence, search
                terms, support questions, reviews and observations of the purchase environment. Note
                the difference between a recurring theme and an isolated quote.
              </p>
            </article>

            <article className="bg-[#FAFAFA] p-8 md:p-10 flex flex-col">
              <div className="w-12 h-12 rounded-full border border-[#CFCFCF] flex items-center justify-center text-[28px] font-normal text-black mb-6">
                2
              </div>
              <h2 className="text-[24px] font-normal text-black leading-snug mb-4">
                Turn understanding into
                <br />
                a creative decision
              </h2>
              <p className="txt">
                A useful audience insight changes what gets made. It might suggest simpler product
                names, a warmer service tone, better onboarding, packaging that foregrounds
                reassurance or a campaign that reflects a shared experience. If the insight does
                not guide a decision, it remains an interesting observation.
              </p>
            </article>

            <article className="bg-[#FAFAFA] p-8 md:p-10 flex flex-col">
              <div className="w-12 h-12 rounded-full border border-[#CFCFCF] flex items-center justify-center text-[28px] font-normal text-black mb-6">
                3
              </div>
              <h2 className="text-[24px] font-normal text-black leading-snug mb-4">
                A five-question
                <br />
                starting exercise
              </h2>
              <p className="txt">
                Ask: Who is the person in this moment? What are they trying to accomplish? What
                alternatives do they consider? What makes them hesitate? What would make a
                recommendation feel natural? Write answers as hypotheses and mark the evidence you
                still need.
              </p>
            </article>
          </div>
        </div>
      </section>

      <InvestigateSection
        eyebrow="CONNECTION IS NOT THE SAME AS UNIVERSAL APPEAL"
        leadClassName="d1 text-black"
        lead={
          <>
            Strong brands
            <br />
            make choices.
          </>
        }
        body="They often connect deeply with some people while being less relevant to others. The goal is not to make everyone love a brand, but to be meaningfully useful and recognizable to people the business can genuinely serve."
        ctaLabel="Lets connect"
        ctaHref="#contact"
        showDownIndicator={false}
        ariaLabel="Connection is not the same as universal appeal"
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
            id: 'brands-begin-with-people-faq-1',
            question: 'Why look beyond demographics?',
            answer:
              'Age and location can define a media audience, but they rarely explain why people choose, trust or recommend a brand. Shared motivations and context usually explain more.',
          },
          {
            id: 'brands-begin-with-people-faq-2',
            question: 'What is a tribe?',
            answer:
              'A group of people connected by something meaningful, such as a profession, hobby, life stage, belief, place or aspiration. It does not have to be a social-media community.',
          },
          {
            id: 'brands-begin-with-people-faq-3',
            question: 'How do you research audiences?',
            answer:
              'We combine interviews about real recent decisions with journey evidence, search terms, support questions, reviews and observation, and we separate recurring themes from single quotes.',
          },
          {
            id: 'brands-begin-with-people-faq-4',
            question: 'What makes an audience insight useful?',
            answer:
              'It changes what gets made, for example a product name, a service tone, the packaging hierarchy or a campaign idea. If it guides no decision, it is only an observation.',
          },
        ]}
      />
    </>
  )
}
