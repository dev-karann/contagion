import React from 'react'
import type { Metadata } from 'next'
import HeroBanner from '@/components/shared/HeroBanner'
import CenteredIntroSection from '@/components/shared/CenteredIntroSection'
import PrinciplesStackSection, { PrincipleItem } from '@/components/shared/PrinciplesStackSection'
import DownIndicator from '@/components/ui/DownIndicator'
import AiNativeExampleSection from '../_components/AiNativeExampleSection'
import InvestigateSection from '@/components/shared/InvestigateSection'
import SplitFeatureCtaSection from '@/components/shared/SplitFeatureCtaSection'
import CollaborationStepsSection from '@/components/shared/CollaborationStepsSection'
import DeliverablesTagsSection from '@/components/shared/DeliverablesTagsSection'
import DirectionDeliverablesSection from '@/components/shared/DirectionDeliverablesSection'
import FrostedBannerCtaSection from '@/components/shared/FrostedBannerCtaSection'
import { LogoCarousel, FaqSection } from '@/components/shared'
import { getAllWebsiteSectionsAction } from '@/app/(admin)/_actions/websiteSectionActions'
import { cdnAsset } from '@/lib/cdn'

export const metadata: Metadata = {
  title: 'Conversational AI and Agents | AI-Native | Contagion',
  description:
    'The conversation should feel useful, not automated. Helpful, transparent, well-governed intelligent assistants.',
}

const CONVERSATIONAL_PRINCIPLES: PrincipleItem[] = [
  {
    number: '01',
    title: 'Start with real user questions',
    description:
      'We analyze recurring inquiries, product complexity, content gaps and escalation needs. The most useful agent has a clearly defined role and source of truth.',
  },
  {
    number: '02',
    title: 'Design the experience, not only the prompt',
    description:
      'Conversation flows, fallback messages, handoffs, tone, disclosures, privacy and accessibility shape trust. Tool integrations and retrieval must be designed around a bounded set of tasks.',
  },
  {
    number: '03',
    title: 'Test failure as carefully as success',
    description:
      'We test ambiguous questions, incorrect assumptions, unsafe requests, knowledge gaps and handoff paths. Monitoring and ongoing maintenance are part of an effective deployment.',
  },
]

export default async function ConversationalAiAndAgentsPage() {
  const sectionsData = await getAllWebsiteSectionsAction().catch(() => null)

  return (
    <>
      <HeroBanner
        imageSrc={cdnAsset('/images/Home_Banner.webp')}
        imageAlt="Conversational AI and Agents"
        eyebrow="WHAT WE DO"
        subtitle="The conversation should feel"
        title={
          <>
            USEFUL, NOT
            <br />
            AUTOMATED.
          </>
        }
        ctaLabel="Talk About Conversational AI"
        ctaHref="#contact"
        ctaPosition="below-title"
      />

      <LogoCarousel items={sectionsData?.hiredBy?.items} />

      <CenteredIntroSection
        text="An intelligent assistant can help people understand an offering, navigate products, prepare inquiries and find relevant information. The goal is not to imitate a human; it is to give visitors helpful, transparent, well-governed assistance."
        ctaLabel="Talk About Conversational AI"
        ctaHref="#contact"
        className="!pb-[60px]"
        ariaLabel="Brand Workflow Automation introduction"
      />

      <div className="w-full bg-white pt-[60px] pb-[60px] flex justify-center">
        <DownIndicator />
      </div>

      <PrinciplesStackSection
        items={CONVERSATIONAL_PRINCIPLES}
        showDownIndicator
        className="!pt-[20px] !pb-[60px]"
        ariaLabel="Conversational AI principles"
      />

      <DeliverablesTagsSection
        title="What we deliver"
        rows={[
          ['Agent purpose and conversation design', 'Voice and text experience patterns'],
          ['Tool and CRM integration requirements', 'Evaluation and analytics plan'],
          ['Knowledge-base and retrieval planning', 'Lead qualification and product guidance flows'],
          ['Human handoff and guardrails', 'Operations and maintenance documentation'],
        ]}
      />

      <AiNativeExampleSection
        title={
          <>
            Who this is
            <br />
            built for
          </>
        }
        description="Businesses that receive repetitive inquiries, have complex product/service information, or need more helpful customer guidance. The engagement begins with the business decision, not with a predetermined package. A conversational interface fails when it confidently invents facts or sends people in circles. It must understand its knowledge boundaries and have a useful human handoff."
      />

      <InvestigateSection
        eyebrow="WHAT WE INVESTIGATE"
        lead="Map common requests, approved information sources, personal-data flows, service policies, multilingual requirements and human escalation rules."
        body="An agent is a service behavior, not an animated avatar. Its credibility comes from scope, reliable information and transparent limitations. We clarify the scope of primary evidence, assumptions and client-supplied materials before recommending a direction."
        ctaLabel="Lets connect"
        ctaHref="#contact"
        showDownIndicator
      />

      <SplitFeatureCtaSection
        imageSrc={cdnAsset('/images/homepage-cards-stack-3.webp')}
        imageAlt="The decisions that shape the work"
        imagePosition="right"
        title={
          <>
            The decisions that
            <br />
            shape the work
          </>
        }
        description="Choose the supported tasks, tools, retrieval method, consent and privacy requirements, logging rules, failure paths and evaluation cases. We present alternatives with their rationale, trade-offs and the practical situations in which each direction would be used. Feedback should address agreed criteria rather than individual taste alone."
        ariaLabel="The decisions that shape the work"
      />

      <DirectionDeliverablesSection
        title={
          <>
            From direction to
            <br />
            usable deliverables
          </>
        }
        points={[
          'Conversation flows, knowledge integration plan, retrieval configuration, controlled tool workflows, human escalation, testing scripts, analytics and operational documentation.',
          'Each delivery stage has agreed outputs, review points and named approvers.',
          'Files and handover formats are matched to the actual production and publishing channels.',
        ]}
        cardsHeading={
          <>
            Where this capability is
            <br />
            especially useful
          </>
        }
        cards={[
          {
            number: '01',
            text: 'A product site helps buyers compare ranges using approved catalog content.',
          },
          {
            number: '02',
            text: 'A B2B services site qualifies initial inquiries without inventing pricing or project promises.',
          },
          {
            number: '03',
            text: 'A hospitality website guides booking questions and escalates exceptions.',
          },
        ]}
      />

      <SplitFeatureCtaSection
        imageSrc={cdnAsset('/images/homepage-cards-stack-4.webp')}
        imageAlt="How we assess whether it works"
        eyebrow="HOW WE ASSESS WHETHER IT WORKS"
        title="The agent should answer supported questions accurately, admit uncertainty, transfer sensitive cases and help users reach a useful outcome."
        description="At review, we check work against the agreed brief, representative real-world applications and any evidence available. Actual business outcomes depend on distribution, adoption, execution and conditions outside a design engagement."
        ctaTitle={
          <>
            Start with the
            <br />
            opportunity
          </>
        }
        ctaSubtitle="Tell us which part of the experience or production workflow is not working well today, which systems are involved and which outcomes matter. We will propose a responsible starting scope."
        ctaLabel="Explore an AI-Native Project"
        ctaHref="#contact"
        ariaLabel="How we assess whether it works"
      />

      <CollaborationStepsSection
        showDownIndicator
        steps={[
          {
            number: '01',
            title: 'Discover',
            description: 'Align on objectives, context, stakeholders, evidence and constraints.',
          },
          {
            number: '02',
            title: 'Define',
            description:
              'Agree on strategic or creative direction, application priorities and review criteria.',
          },
          {
            number: '03',
            title: 'Develop',
            description:
              'Build and refine the agreed assets with representative use-case testing.',
          },
          {
            number: '04',
            title: 'Deliver',
            description:
              'Supply approved files, guidance, source documentation and next-step recommendations.',
          },
        ]}
      />

      <FrostedBannerCtaSection
        imageSrc={cdnAsset('/images/Home_Banner.webp')}
        imageAlt="Scope and responsibilities"
        titleLines={['SCOPE AND', 'RESPONSIBILITIES']}
        description="We agree deliverables, revision stages, ownership of supplied materials, production dependencies, usage rights and handoff criteria in writing. Third-party fees, research recruitment, specialist legal/regulatory review, hosting, media spending or ongoing maintenance are included only when expressly scoped. This prevents a creative brief from quietly turning into an unsupported promise."
        ctaLabel="Lets connect"
        ctaHref="#contact"
      />

      <CenteredIntroSection
        heading={
          <>
            A useful place
            <br />
            to start
          </>
        }
        text="Bring the challenge you are trying to solve, the audiences involved, where the work must appear, the likely launch date and the people who make the final decisions. We can then recommend a focused starting scope rather than selling you a list of assets you do not need."
        ctaLabel="Start a Project"
        ctaHref="#contact"
        ariaLabel="A useful place to start"
      />

      <FaqSection
        items={[
          {
            id: 'conversational-ai-agents-faq-1',
            question: 'Can an agent answer everything?',
            answer:
              'No. We define clear boundaries and require appropriate handoff when confidence or permissions are insufficient.',
          },
          {
            id: 'conversational-ai-agents-faq-2',
            question: 'Can it integrate with our systems?',
            answer:
              'Where your systems allow and it is scoped, yes. Integrations are designed around a bounded set of tasks with clear access rules.',
          },
          {
            id: 'conversational-ai-agents-faq-3',
            question: 'Will the agent replace customer support?',
            answer:
              'No. A good agent handles routine questions and hands off to your team when a case needs a person.',
          },
          {
            id: 'conversational-ai-agents-faq-4',
            question: 'Can it access our systems?',
            answer:
              'Only what is authorized. We define exactly what the agent may access, with consent, privacy and logging rules agreed first.',
          },
          {
            id: 'conversational-ai-agents-faq-5',
            question: 'What keeps answers accurate?',
            answer:
              'A defined source of truth, testing against realistic questions before launch, and ongoing monitoring. The agent should admit uncertainty rather than invent answers.',
          },
          {
            id: 'conversational-ai-agents-faq-6',
            question: 'How are personal details protected?',
            answer:
              'We map personal-data flows, consent and privacy requirements before building, and keep data access to what the task needs.',
          },
        ]}
      />
    </>
  )
}
