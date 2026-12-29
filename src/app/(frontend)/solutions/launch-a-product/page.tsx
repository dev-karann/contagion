import React from 'react'
import type { Metadata } from 'next'
import HeroBanner from '@/components/shared/HeroBanner'
import CenteredIntroSection from '@/components/shared/CenteredIntroSection'
import AiNativeExampleSection from '@/app/(frontend)/ai-native/_components/AiNativeExampleSection'
import InvestigateSection from '@/components/shared/InvestigateSection'
import SplitFeatureCtaSection from '@/components/shared/SplitFeatureCtaSection'
import DeliverablesTagsSection from '@/components/shared/DeliverablesTagsSection'
import DownIndicator from '@/components/ui/DownIndicator'
import AmbitionSection from '@/app/(frontend)/_components/AmbitionSection'
import AiNativeSpecialistCapabilitiesSection from '@/app/(frontend)/ai-native/_components/AiNativeSpecialistCapabilitiesSection'
import AiNativeAlternatingSplitSection from '@/app/(frontend)/ai-native/_components/AiNativeAlternatingSplitSection'
import { LogoCarousel, FaqSection } from '@/components/shared'
import { getAllWebsiteSectionsAction } from '@/app/(admin)/_actions/websiteSectionActions'
import { cdnAsset } from '@/lib/cdn'

export const metadata: Metadata = {
  title: 'Launch a Product | Solutions | Contagion',
  description:
    'Make a product worth choosing. Proposition, identity, and launch systems that perform across shopping, social, and product discovery moments.',
}

export default async function LaunchAProductPage() {
  const sectionsData = await getAllWebsiteSectionsAction().catch(() => null)

  return (
    <>
      <HeroBanner
        imageSrc={cdnAsset('/images/launch-a-product.webp')}
        mobileImageSrc={cdnAsset('/images/launch-a-product-resp.webp')}
        imageAlt="Launch a Product"
        eyebrow="SOLUTIONS"
        subtitle="Make a"
        title={
          <>
            PRODUCT WORTH
            <br />
            CHOOSING.
          </>
        }
        ctaLabel="Discuss Launch a Product"
        ctaHref="#contact"
        ctaPosition="below-title"
      />

      <LogoCarousel items={sectionsData?.hiredBy?.items} />

      <CenteredIntroSection
        text="New products need a proposition people understand, an identity they can recognize and a launch system that performs across shopping, social and product discovery moments."
        ctaLabel="Discuss Launch a Product"
        ctaHref="#contact"
        hideChevronsOnMobile
        className="!pb-[60px]"
        ariaLabel="Launch a Product introduction"
      />

      <AiNativeExampleSection
        title={
          <>
            The real
            <br />
            challenge
          </>
        }
        description="New products need a proposition people understand, an identity they can recognize and a launch system that performs across shopping, social and product discovery moments. We begin by identifying what is known, where evidence is missing and what must change for the audience or team."
        ctaLabel="Explore AI-Native"
        ctaHref="/ai-native"
      />

      <InvestigateSection
        eyebrow="HOW WE APPROACH IT"
        lead="We use SENSE to research context, THINK to establish direction, MAKE to create the necessary assets and experiences, and SPREAD to support launch and learning. This is adapted to your timeline, stakeholders and production requirements."
        body=""
        ctaLabel="Lets connect"
        ctaHref="#contact"
        showDownIndicator
        ariaLabel="How we approach it"
      />

      <SplitFeatureCtaSection
        imageSrc={cdnAsset('/images/homepage-cards-stack-4.webp')}
        imageAlt="What a successful engagement looks like"
        imagePosition="left"
        downIndicatorPosition="none"
        title={
          <>
            What a successful
            <br />
            engagement looks like
          </>
        }
        description="The outcome is not simply a folder of creative files. It is a usable decision framework and a coherent set of assets that can be applied to the real situations your business faces."
        ariaLabel="What a successful engagement looks like"
      />

      <DeliverablesTagsSection
        title="What we deliver"
        rows={[
          ['Naming', 'Packaging', 'Campaign content and activation'],
          ['Proposition', 'Product pages'],
        ]}
        className="!pb-[60px]"
      />

      <div className="w-full bg-white pb-[60px] flex justify-center">
        <DownIndicator />
      </div>

      <InvestigateSection
        eyebrow="WHAT IS REALLY AT STAKE"
        lead="Product teams often coordinate ingredients, manufacturing, pricing and distribution well before agreeing on the story a customer will see. Packaging and campaigns then become disconnected tasks. The risk is not simply that the brand looks wrong. It is that teams invest in disconnected production before the crucial decisions are made. Our role is to create a sequence that turns uncertainty into decisions people can use."
        body=""
        ctaLabel="Lets connect"
        ctaHref="#contact"
        showDownIndicator={false}
        ariaLabel="What is really at stake"
      />

      <AmbitionSection
        title="How the engagement unfolds"
        titleClassName="text-[clamp(26px,3.2vw,40px)] font-medium text-white leading-tight"
        subtitle=""
        wordClassName="!text-[clamp(44px,9vw,120px)] whitespace-nowrap"
        rows={[
          {
            id: 'first-decision',
            word: 'FIRST DECISION',
            caption: 'A strong beginning starts with a clear choice.',
            side: 'left',
          },
          {
            id: 'second-decision',
            word: 'SECOND DECISION',
            caption: 'Change what needs changing. Keep what people love.',
            side: 'right',
          },
          {
            id: 'third-decision',
            word: 'THIRD DECISION',
            caption: 'Make a product worth choosing.',
            side: 'left',
            highlight: true,
          },
        ]}
      />

      <AiNativeSpecialistCapabilitiesSection
        variant="bullets"
        title={
          <>
            A practical
            <br />
            scope might
            <br />
            include
          </>
        }
        items={[
          { label: 'Product proposition and audience scenarios', href: '#contact' },
          { label: 'Packaging system and production artwork', href: '#contact' },
          { label: 'Launch creative and campaign adaptations', href: '#contact' },
          { label: 'Name and variant language', href: '#contact' },
          { label: 'Product visuals and photography direction', href: '#contact' },
          { label: 'Product page and e-commerce content', href: '#contact' },
        ]}
        showDownIndicator={false}
        ariaLabel="A practical scope might include"
      />

      <AiNativeAlternatingSplitSection
        items={[
          {
            id: 'illustrative-scenario',
            title: (
              <>
                An illustrative
                <br />
                scenario
              </>
            ),
            description:
              'A wellness company introducing a new supplement line may need to differentiate ingredients and usage occasions while ensuring regulatory claims receive proper specialist approval. This example describes a possible brief, not a claim about a completed CONTAGION project.',
            image: '/images/homepage-cards-stack-1.webp',
            imageAlt: 'An illustrative scenario',
            imagePosition: 'right',
          },
          {
            id: 'result-we-try-to-create',
            title: (
              <>
                The result we are trying
                <br />
                to create
              </>
            ),
            description:
              'The product is recognizable wherever it appears, and its packaging, claim hierarchy and campaign communicate one proposition. We assess the work against user clarity, brand recognition, operational usability and the agreed objectives. We do not promise a commercial outcome without a defined measurement plan and real post-launch evidence.',
            image: '/images/homepage-cards-stack-2.webp',
            imageAlt: 'The result we are trying to create',
            imagePosition: 'left',
          },
        ]}
      />

      <CenteredIntroSection
        heading="Next step"
        text="Discuss this challenge"
        ctaLabel="Discuss this challenge"
        ctaHref="#contact"
        ariaLabel="Next step"
      />

      <FaqSection
        items={[
          {
            id: 'launch-a-product-faq-1',
            question: 'Can this be delivered in phases?',
            answer:
              'Yes. We usually define a critical first release and subsequent phases around launch dependencies.',
          },
          {
            id: 'launch-a-product-faq-2',
            question: 'What should I prepare before our first call?',
            answer:
              'A short description of what you want to achieve, who you need to reach, your timing, an approximate budget range and any existing research or assets.',
          },
          {
            id: 'launch-a-product-faq-3',
            question: 'Do we need all the services listed?',
            answer:
              'No. We recommend only what the brief needs, and can start with a focused first stage.',
          },
          {
            id: 'launch-a-product-faq-4',
            question: 'Can we use existing research and assets?',
            answer:
              'Yes. We review what you already have first and build on it where it is still useful.',
          },
          {
            id: 'launch-a-product-faq-5',
            question: 'Can we launch in stages?',
            answer:
              'Yes. We define a critical first release and plan later applications around evidence and feedback.',
          },
          {
            id: 'launch-a-product-faq-6',
            question: 'What should our team provide?',
            answer:
              'Access to decision-makers, existing research and brand assets, product or service information, and timely feedback at agreed review points.',
          },
        ]}
      />
    </>
  )
}
