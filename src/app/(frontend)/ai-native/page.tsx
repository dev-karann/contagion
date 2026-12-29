import React from 'react'
import type { Metadata } from 'next'
import { LogoCarousel, StackingCardsSection, StackingCardItem, FaqSection } from '@/components/shared'
import HeroBanner from '@/components/shared/HeroBanner'
import CenteredIntroSection from '@/components/shared/CenteredIntroSection'
import PrinciplesStackSection, { PrincipleItem } from '@/components/shared/PrinciplesStackSection'
import AiNativeDeliverablesSection from './_components/AiNativeDeliverablesSection'
import AiNativeFrameworkGridSection from './_components/AiNativeFrameworkGridSection'
import InvestigateSection from '@/components/shared/InvestigateSection'
import AiNativeExampleSection from './_components/AiNativeExampleSection'
import AiNativeSpecialistCapabilitiesSection from './_components/AiNativeSpecialistCapabilitiesSection'
import IndustryDecisionsSection, {
  BrandDecisionItem,
} from '@/app/(frontend)/industries/_components/IndustryDecisionsSection'
import { getAllWebsiteSectionsAction } from '@/app/(admin)/_actions/websiteSectionActions'
import { cdnAsset } from '@/lib/cdn'

export const metadata: Metadata = {
  title: 'AI-Native | Contagion',
  description:
    'The future is not automated. It is directed. Human-led creative direction for AI-enabled systems.',
}

const AI_NATIVE_PRINCIPLES: PrincipleItem[] = [
  {
    number: '01',
    title: 'AI-assisted creative production',
    description:
      'Explore creative territories, generate or adapt approved imagery, produce motion and short-form film assets, and accelerate iteration without surrendering originality, consent, rights review or production standards. We choose tools and methods according to the brief.',
  },
  {
    number: '02',
    title: 'Intelligent campaign production',
    description:
      'Develop a master creative idea, then use controlled systems for size, placement, product, language and audience variations. A scalable workflow requires templates, content rules, approvals, quality checks and asset traceability.',
  },
  {
    number: '03',
    title: 'Conversational customer experiences',
    description:
      'Design helpful website and product agents that guide discovery, answer bounded questions, qualify inquiries and escalate when needed. Good agents know their limits and support human teams rather than invent answers.',
  },
  {
    number: '04',
    title: 'Brand intelligence',
    description:
      'Organize authorized reviews, audience feedback and market signals into recurring themes, useful questions and creative recommendations. We distinguish observation, inference and validation.',
  },
]

const AI_NATIVE_STACK_CARDS: StackingCardItem[] = [
  {
    id: 'ai-stack-1',
    title: 'Living brand systems and automation',
    description:
      'Connect brand guidance, approved assets and content operations. Over time, this can reduce repetitive production and support consistent work across teams. Scope depends on the client technology, governance and integration needs.',
    image: '/images/homepage-cards-stack-1.webp',
    imageAlt: 'Living brand systems and automation',
  },
  {
    id: 'ai-stack-2',
    title: 'Responsible by design',
    description:
      'Every AI-enabled project considers rights, confidentiality, consent, data access, security, evaluation and human approval. We do not promise that generation is error-free, or that all workflows should be automated.',
    image: '/images/homepage-cards-stack-2.webp',
    imageAlt: 'Responsible by design',
  },
]

const AI_NATIVE_HUMAN_REVIEW: BrandDecisionItem[] = [
  {
    title: 'Brief and boundaries',
    description: 'What may the system create or decide? What data may it use?',
  },
  {
    title: 'Approved source material',
    description: 'Brand, product and policy information supplied with usage rights.',
  },
  {
    title: 'Creative control',
    description: 'Human concept selection, art direction, editing and quality review.',
  },
  {
    title: 'Risk review',
    description:
      'Permissions, licenses, privacy, claims, sensitive topics, cultural context and accessibility.',
  },
  {
    title: 'Evaluation and handoff',
    description:
      'Test actual outputs and failure cases, document exceptions and agree ownership for ongoing changes.',
  },
]

export default async function AiNativePage() {
  const sectionsData = await getAllWebsiteSectionsAction().catch(() => null)

  return (
    <>
      <HeroBanner
        imageSrc={cdnAsset('/images/ai-native.webp')}
        mobileImageSrc={cdnAsset('/images/ai-native-resp.webp')}
        imageAlt="AI-Native"
        eyebrow="AI-NATIVE / HUMAN-LED"
        subtitle="The future is not automated."
        title={
          <>
            IT IS
            <br />
            DIRECTED.
          </>
        }
        ctaLabel="Discuss an AI-Native Brief"
        ctaHref="#contact"
        ctaPosition="below-title"
      />

      <LogoCarousel items={sectionsData?.hiredBy?.items} />

      <CenteredIntroSection
        text="New tools can change how fast we explore, produce, adapt, learn and serve customers. What they cannot replace is the responsibility to understand people and make original creative decisions. CONTAGION brings human-led creative direction to AI-enabled systems that have a clear business purpose."
        ctaLabel="Lets connect"
        ctaHref="#contact"
        className="!pb-[60px]"
        ariaLabel="AI-Native introduction"
      />

      <PrinciplesStackSection
        items={AI_NATIVE_PRINCIPLES}
        showDownIndicator
        className="!pt-[60px] !pb-[60px]"
        ariaLabel="AI-Native capabilities"
      />

      <StackingCardsSection cards={AI_NATIVE_STACK_CARDS} />

      <AiNativeDeliverablesSection />

      <AiNativeFrameworkGridSection />

      <InvestigateSection
        eyebrow="WHAT WE CAN RESPONSIBLY PROMISE"
        leadClassName="text-[28px] md:text-[34px] font-light text-black leading-snug"
        lead={
          <>
            We can propose services that draw on our creative team,{' '}
            <span className="font-medium">
              Qquench AI practice and suitable production partners.
            </span>
          </>
        }
        body="A specific feature, model, system integration, level of autonomy, rights position or delivery schedule is a project requirement to be validated, not an implied off-the-shelf product. We distinguish a working capability, a scoped custom implementation and an exploratory concept in proposals."
        ctaLabel="Lets connect"
        ctaHref="#contact"
        showDownIndicator={false}
        ariaLabel="What we can responsibly promise"
      />

      <IndustryDecisionsSection
        heading={
          <>
            How human
            <br />
            review is built into
            <br />
            the system
          </>
        }
        items={AI_NATIVE_HUMAN_REVIEW}
      />

      <AiNativeExampleSection />

      <AiNativeSpecialistCapabilitiesSection />

      <CenteredIntroSection
        heading={
          <>
            Make your
            <br />
            business contagious.
          </>
        }
        text="Start with a short conversation about your brand."
        ctaLabel="Discuss an AI-Native Brief"
        ctaHref="#contact"
        className="!pt-[60px]"
        ariaLabel="Make your business contagious"
      />

      <FaqSection
        items={[
          {
            id: 'ai-native-faq-1',
            question: 'Will AI replace our creative team?',
            answer:
              'Our approach keeps human responsibility for the idea, brand judgment and approval. We use automation to support defined tasks.',
          },
          {
            id: 'ai-native-faq-2',
            question: 'Can we commission AI-native services without a rebrand?',
            answer:
              'Yes. AI-native services can work with your existing brand, guidance and approved assets.',
          },
          {
            id: 'ai-native-faq-3',
            question: 'Are all these capabilities already productized?',
            answer:
              'No. We distinguish working capabilities, scoped custom implementations and exploratory concepts in every proposal.',
          },
          {
            id: 'ai-native-faq-4',
            question: 'Is everything produced with AI?',
            answer:
              'No. We choose tools and methods according to the brief. The core idea, creative direction and approval remain human.',
          },
          {
            id: 'ai-native-faq-5',
            question: 'Who approves what the system creates?',
            answer:
              'Named people approve every meaningful release. Brand leads, reviewers and compliance owners are agreed before anything goes live.',
          },
          {
            id: 'ai-native-faq-6',
            question: 'Will you build a custom agent or workflow?',
            answer:
              'Where the brief needs it, yes. A custom implementation is proposed only after technical discovery and proof of feasibility.',
          },
          {
            id: 'ai-native-faq-7',
            question: 'Can you guarantee that AI content is free from rights or factual risk?',
            answer:
              'No. We reduce risk through rights review, approved source material and human checks, but we do not promise that generation is error-free.',
          },
          {
            id: 'ai-native-faq-8',
            question: 'Will automation eliminate our creative team?',
            answer:
              'No. Automation supports defined, repetitive tasks. Human judgment, creative direction and accountability remain at the center.',
          },
        ]}
      />
    </>
  )
}
