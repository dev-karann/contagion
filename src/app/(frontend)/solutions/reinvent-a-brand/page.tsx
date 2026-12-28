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
  title: 'Reinvent a Brand | Solutions | Contagion',
  description:
    'Change what needs changing, keep what works. Reinvent your brand with clarity and purpose.',
}

export default async function ReinventABrandPage() {
  const sectionsData = await getAllWebsiteSectionsAction().catch(() => null)

  return (
    <>
      <HeroBanner
        imageSrc={cdnAsset('/images/Home_Banner.webp')}
        imageAlt="Reinvent a Brand"
        eyebrow="SOLUTIONS"
        subtitle="Change what needs changing,"
        title="KEEP WHAT WORKS."
        ctaLabel="Discuss Reinvent a Brand"
        ctaHref="#contact"
        ctaPosition="below-title"
      />

      <LogoCarousel items={sectionsData?.hiredBy?.items} />

      <CenteredIntroSection
        text="Your brand may have drifted from the business, the market or the people it serves. We find out what still carries meaning, what is holding you back and what must change, so the relaunch builds on real equity instead of starting from zero."
        ctaLabel="Discuss Reinventing Your Brand"
        ctaHref="#contact"
        hideChevronsOnMobile
        className="!pb-[60px]"
        ariaLabel="Reinvent a Brand introduction"
      />

      <AiNativeExampleSection
        title={
          <>
            The real
            <br />
            challenge
          </>
        }
        description="Reinvention is easy to treat as a fresh start. But customers, staff and partners already carry memories of the brand. Change too little and nothing moves. Change too much and you lose the recognition you have already paid for."
        ctaLabel="Explore AI-Native"
        ctaHref="/ai-native"
      />

      <InvestigateSection
        eyebrow="HOW WE APPROACH IT"
        lead="We use SENSE to research how the brand is seen today, THINK to decide what to keep, evolve or retire, MAKE to rebuild the identity and its tools, and SPREAD to relaunch it inside and outside the business."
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
        description="The outcome is a brand that feels new and still familiar: a clear reason for every change, a refreshed system people can apply, and a rollout plan that brings staff and customers along."
        ariaLabel="What a successful engagement looks like"
      />

      <DeliverablesTagsSection
        title="What we deliver"
        rows={[
          ['Brand audit', 'Equity research', 'Relaunch campaign'],
          ['Repositioning', 'Identity refresh'],
        ]}
        className="!pb-[60px]"
      />

      <div className="w-full bg-white pb-[60px] flex justify-center">
        <DownIndicator />
      </div>

      <InvestigateSection
        eyebrow="WHAT IS REALLY AT STAKE"
        lead="Your brand may have recognition, loyal customers and years of investment, yet it no longer reflects what the business does or where it is going. The risk is either ignoring the gap or throwing away equity that still works."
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
          { label: 'Brand and perception audit', href: '#contact' },
          { label: 'Voice and messaging refresh', href: '#contact' },
          { label: 'Website and touchpoint update', href: '#contact' },
          { label: 'Repositioning and brand story', href: '#contact' },
          { label: 'Identity evolution and visual system', href: '#contact' },
          { label: 'Internal and external relaunch plan', href: '#contact' },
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
              'An established regional food company might find its packaging and voice feel dated next to newer competitors. A reinvention would test which cues customers still recognise, refresh the identity around them and plan a staged relaunch across packs, retail and social.',
            image: '/images/homepage-cards-stack-1.webp',
            imageAlt: 'An illustrative scenario',
            imagePosition: 'right',
          },
          {
            id: 'result-trying-to-create',
            title: (
              <>
                The result we are trying
                <br />
                to create
              </>
            ),
            description:
              'The business can explain what changed and why, customers still recognise the brand, and every team has the tools to apply it consistently. We assess the work against user clarity, brand recognition, operational usability and the agreed objectives. We do not promise a commercial outcome without a defined measurement plan and real post-launch evidence.',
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
            id: 'reinvent-a-brand-faq-1',
            question: 'Can this be delivered in phases?',
            answer:
              'Yes. We usually define a critical first release and subsequent phases around launch dependencies.',
          },
          {
            id: 'reinvent-a-brand-faq-2',
            question: 'What should I prepare before our first call?',
            answer:
              'A short description of what you want to achieve, who you need to reach, your timing, an approximate budget range and any existing research or assets.',
          },
          {
            id: 'reinvent-a-brand-faq-3',
            question: 'Do we need all the services listed?',
            answer:
              'No. We recommend only what the brief needs, and can start with a focused first stage.',
          },
          {
            id: 'reinvent-a-brand-faq-4',
            question: 'Can we use existing research and assets?',
            answer:
              'Yes. We review what you already have first and build on it where it is still useful.',
          },
          {
            id: 'reinvent-a-brand-faq-5',
            question: 'Can we launch in stages?',
            answer:
              'Yes. We define a critical first release and plan later applications around evidence and feedback.',
          },
          {
            id: 'reinvent-a-brand-faq-6',
            question: 'What should our team provide?',
            answer:
              'Access to decision-makers, existing research and brand assets, product or service information, and timely feedback at agreed review points.',
          },
        ]}
      />
    </>
  )
}
