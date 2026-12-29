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
  title: 'Automate Customer Engagement | Solutions | Contagion',
  description: 'Make the right response easier with governed conversational AI and customer engagement systems.',
}

export default async function AutomateCustomerEngagementPage() {
  const sectionsData = await getAllWebsiteSectionsAction().catch(() => null)

  return (
    <>
      <HeroBanner
        imageSrc={cdnAsset('/images/automate-engagement.webp')}
        mobileImageSrc={cdnAsset('/images/automate-engagement-resp.webp')}
        imageAlt="Automate Customer Engagement"
        eyebrow="SOLUTIONS"
        subtitle="Make the"
        title={
          <>
            RIGHT
            <br />
            RESPONSE
            <br />
            EASIER.
          </>
        }
        ctaLabel="Discuss Automate Customer Engagement"
        ctaHref="#contact"
        ctaPosition="below-title"
      />

      <LogoCarousel items={sectionsData?.hiredBy?.items} />

      <CenteredIntroSection
        text="When customers need guidance at scale, intelligent systems can reduce friction. We map useful questions, design trustworthy conversations and connect them to authorized knowledge and human teams."
        ctaLabel="Discuss Automate Customer Engagement"
        ctaHref="#contact"
        hideChevronsOnMobile
        className="!pb-[60px]"
        ariaLabel="Automate Customer Engagement introduction"
      />

      <AiNativeExampleSection
        title={
          <>
            The real
            <br />
            challenge
          </>
        }
        description="When customers need guidance at scale, intelligent systems can reduce friction. We map useful questions, design trustworthy conversations and connect them to authorized knowledge and human teams. We begin by identifying what is known, where evidence is missing and what must change for the audience or team."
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
          ['Agent strategy', 'Conversation design', 'Guardrails and measurement'],
          ['Knowledge planning', 'Integrations'],
        ]}
        className="!pb-[60px]"
      />

      <div className="w-full bg-white pb-[60px] flex justify-center">
        <DownIndicator />
      </div>

      <InvestigateSection
        eyebrow="WHAT IS REALLY AT STAKE"
        lead="Customers expect useful answers, not another confusing menu. Businesses need to respond consistently without pretending that automation can safely handle every situation. The risk is not simply that the brand looks wrong. It is that teams invest in disconnected production before the crucial decisions are made. Our role is to create a sequence that turns uncertainty into decisions people can use."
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
          { label: 'Conversation and service blueprint', href: '#contact' },
          { label: 'Agent experience and interface design', href: '#contact' },
          { label: 'Human escalation paths', href: '#contact' },
          { label: 'Approved knowledge-base preparation', href: '#contact' },
          { label: 'Tool and workflow integration plan', href: '#contact' },
          { label: 'Testing, monitoring and refinement', href: '#contact' },
        ]}
        variant="bullets"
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
              'A product company may use a carefully scoped catalog assistant to guide visitors to the right product family, with explicit handoff for orders, refunds or medical claims. This example describes a possible brief, not a claim about a completed CONTAGION project.',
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
              'Routine questions become easier to navigate while people retain a direct path to a responsible human when needed. We assess the work against user clarity, brand recognition, operational usability and the agreed objectives. We do not promise a commercial outcome without a defined measurement plan and real post-launch evidence.',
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
            id: 'automate-engagement-faq-1',
            question: 'Can this be delivered in phases?',
            answer:
              'Yes. We usually define a critical first release and subsequent phases around launch dependencies.',
          },
          {
            id: 'automate-engagement-faq-2',
            question: 'What should I prepare before our first call?',
            answer:
              'A short description of what you want to achieve, who you need to reach, your timing, an approximate budget range and any existing research or assets.',
          },
          {
            id: 'automate-engagement-faq-3',
            question: 'Do we need all the services listed?',
            answer:
              'No. We recommend only what the brief needs, and can start with a focused first stage.',
          },
          {
            id: 'automate-engagement-faq-4',
            question: 'Can we use existing research and assets?',
            answer:
              'Yes. We review what you already have first and build on it where it is still useful.',
          },
          {
            id: 'automate-engagement-faq-5',
            question: 'Can we launch in stages?',
            answer:
              'Yes. We define a critical first release and plan later applications around evidence and feedback.',
          },
          {
            id: 'automate-engagement-faq-6',
            question: 'What should our team provide?',
            answer:
              'Access to decision-makers, existing research and brand assets, product or service information, and timely feedback at agreed review points.',
          },
        ]}
      />
    </>
  )
}
