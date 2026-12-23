import React from 'react'
import type { Metadata } from 'next'
import HeroBanner from '@/components/shared/HeroBanner'
import CenteredIntroSection from '@/components/shared/CenteredIntroSection'
import AiNativeExampleSection from '@/app/(frontend)/ai-native/_components/AiNativeExampleSection'
import InvestigateSection from '@/components/shared/InvestigateSection'
import SplitFeatureCtaSection from '@/components/shared/SplitFeatureCtaSection'
import AiNativeAlternatingSplitSection from '@/app/(frontend)/ai-native/_components/AiNativeAlternatingSplitSection'
import DeliverablesTagsSection from '@/components/shared/DeliverablesTagsSection'
import AmbitionSection from '@/app/(frontend)/_components/AmbitionSection'
import AiNativeSpecialistCapabilitiesSection from '@/app/(frontend)/ai-native/_components/AiNativeSpecialistCapabilitiesSection'
import AmbitionSection from '@/app/(frontend)/_components/AmbitionSection'
import AiNativeSpecialistCapabilitiesSection from '@/app/(frontend)/ai-native/_components/AiNativeSpecialistCapabilitiesSection'
import DownIndicator from '@/components/ui/DownIndicator'
import { LogoCarousel } from '@/components/shared'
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

      <DownIndicator className="my-10" />

      <InvestigateSection
        eyebrow="HOW WE APPROACH IT"
        description="We use SENSE to research how the brand is seen today, THINK to decide what to keep, evolve or retire, MAKE to rebuild the identity and its tools, and SPREAD to relaunch it inside and outside the business."
        ctaLabel="Lets connect"
        ctaHref="#contact"
      />

      <AiNativeAlternatingSplitSection
        items={[
          {
            id: 'reinvent-outcome',
            title: 'What a successful engagement looks like',
            description:
              'The outcome is a brand that feels new and still familiar: a clear reason for every change, a refreshed system people can apply, and a rollout plan that brings staff and customers along.',
            imageSrc: cdnAsset('/images/Home_Banner.webp'),
            imageAlt: 'What a successful engagement looks like',
            imagePosition: 'left',
          },
        ]}
      />

      <DeliverablesTagsSection
        title="What we deliver"
        items={[
          { id: 'brand-audit', label: 'Brand audit' },
          { id: 'equity-research', label: 'Equity research' },
          { id: 'relaunch-campaign', label: 'Relaunch campaign' },
          { id: 'repositioning', label: 'Repositioning' },
          { id: 'identity-refresh', label: 'Identity refresh' },
        ]}
      />

      <DownIndicator className="my-10" />

      <InvestigateSection
        eyebrow="WHAT IS REALLY AT STAKE"
        description="Your brand may have recognition, loyal customers and years of investment, yet it no longer reflects what the business does or where it is going. The risk is either ignoring the gap or throwing away equity that still works."
        ctaLabel="Lets connect"
        ctaHref="#contact"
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
            subtext: 'A strong beginning starts with a clear choice.',
            subtextPosition: 'left',
          },
          {
            id: 'second-decision',
            word: 'SECOND DECISION',
            subtext: 'Change what needs changing. Keep what people love.',
            subtextPosition: 'right',
          },
          {
            id: 'third-decision',
            word: 'THIRD DECISION',
            subtext: 'Make a product worth choosing.',
            subtextPosition: 'left',
            accent: true,
          },
        ]}
      />

      <AiNativeSpecialistCapabilitiesSection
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
          { id: 'brand-perception-audit', label: 'Brand and perception audit' },
          { id: 'voice-messaging-refresh', label: 'Voice and messaging refresh' },
          { id: 'website-touchpoint-update', label: 'Website and touchpoint update' },
          { id: 'repositioning-brand-story', label: 'Repositioning and brand story' },
          { id: 'identity-evolution', label: 'Identity evolution and visual system' },
          { id: 'relaunch-plan', label: 'Internal and external relaunch plan' },
        ]}
      />

      <AiNativeAlternatingSplitSection
        items={[
          {
            id: 'illustrative-scenario',
            title: 'An illustrative scenario',
            description:
              'An established regional food company might find its packaging and voice feel dated next to newer competitors. A reinvention would test which cues customers still recognise, refresh the identity around them and plan a staged relaunch across packs, retail and social.',
            imageSrc: cdnAsset('/images/Home_Banner.webp'),
            imageAlt: 'An illustrative scenario',
            imagePosition: 'right',
          },
          {
            id: 'result-trying-to-create',
            title: 'The result we are trying to create',
            description:
              'The business can explain what changed and why, customers still recognise the brand, and every team has the tools to apply it consistently.\n\nWe assess the work against user clarity, brand recognition, operational usability and the agreed objectives. We do not promise a commercial outcome without a defined measurement plan and real post-launch evidence.',
            imageSrc: cdnAsset('/images/Home_Banner.webp'),
            imageAlt: 'The result we are trying to create',
            imagePosition: 'left',
          },
        ]}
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
            subtext: 'A strong beginning starts with a clear choice.',
            subtextPosition: 'left',
          },
          {
            id: 'second-decision',
            word: 'SECOND DECISION',
            subtext: 'Change what needs changing. Keep what people love.',
            subtextPosition: 'right',
          },
          {
            id: 'third-decision',
            word: 'THIRD DECISION',
            subtext: 'Make a product worth choosing.',
            subtextPosition: 'left',
            accent: true,
          },
        ]}
      />

      <AiNativeSpecialistCapabilitiesSection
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
          { id: 'brand-perception-audit', label: 'Brand and perception audit' },
          { id: 'voice-messaging-refresh', label: 'Voice and messaging refresh' },
          { id: 'website-touchpoint-update', label: 'Website and touchpoint update' },
          { id: 'repositioning-brand-story', label: 'Repositioning and brand story' },
          { id: 'identity-evolution', label: 'Identity evolution and visual system' },
          { id: 'relaunch-plan', label: 'Internal and external relaunch plan' },
        ]}
      />

      <AiNativeAlternatingSplitSection
        items={[
          {
            id: 'illustrative-scenario',
            title: 'An illustrative scenario',
            description:
              'An established regional food company might find its packaging and voice feel dated next to newer competitors. A reinvention would test which cues customers still recognise, refresh the identity around them and plan a staged relaunch across packs, retail and social.',
            imageSrc: cdnAsset('/images/Home_Banner.webp'),
            imageAlt: 'An illustrative scenario',
            imagePosition: 'right',
          },
          {
            id: 'result-trying-to-create',
            title: 'The result we are trying to create',
            description:
              'The business can explain what changed and why, customers still recognise the brand, and every team has the tools to apply it consistently.\n\nWe assess the work against user clarity, brand recognition, operational usability and the agreed objectives. We do not promise a commercial outcome without a defined measurement plan and real post-launch evidence.',
            imageSrc: cdnAsset('/images/Home_Banner.webp'),
            imageAlt: 'The result we are trying to create',
            imagePosition: 'left',
          },
        ]}
      />

      <SplitFeatureCtaSection
        title="Next step"
        subtitle="Discuss this challenge"
        ctaLabel="Discuss this challenge"
        ctaHref="#contact"
      />
    </>
  )
}
