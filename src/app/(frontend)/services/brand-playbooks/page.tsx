import React from 'react'
import { LogoCarousel, FaqSection, FaqItem } from '@/components/shared'
import HeroBanner from '@/components/shared/HeroBanner'
import CenteredIntroSection from '@/components/shared/CenteredIntroSection'
import PrinciplesStackSection, { PrincipleItem } from '@/components/shared/PrinciplesStackSection'
import DeliverablesTagsSection from '@/components/shared/DeliverablesTagsSection'
import GoldFeatureSection from '@/components/shared/GoldFeatureSection'
import InvestigateSection from '@/components/shared/InvestigateSection'
import SplitFeatureCtaSection from '@/components/shared/SplitFeatureCtaSection'
import DirectionDeliverablesSection from '@/components/shared/DirectionDeliverablesSection'
import CollaborationStepsSection from '@/components/shared/CollaborationStepsSection'
import FrostedBannerCtaSection from '@/components/shared/FrostedBannerCtaSection'
import { getAllWebsiteSectionsAction } from '@/app/(admin)/_actions/websiteSectionActions'
import { cdnAsset } from '@/lib/cdn'

const BRAND_PLAYBOOKS_PRINCIPLES: PrincipleItem[] = [
  {
    number: '01',
    title: 'Turn choices into usable rules',
    description:
      'We document brand foundations, voice, typography, grids, colors, imagery, logo behavior and common applications. Each rule is paired with a reason and a real example.',
  },
  {
    number: '02',
    title: 'Make it useful for different teams',
    description:
      'Marketing needs campaign templates. Product teams need UI rules. Sales teams need decks and documentation. External partners need source files and a dependable approval process. A playbook can serve each without becoming an unmanageable document.',
  },
  {
    number: '03',
    title: 'Prepare to evolve',
    description:
      'Where appropriate we establish versioning, ownership, change controls and a feedback loop so a living identity can grow while preserving its core.',
  },
]

const BRAND_PLAYBOOKS_DELIVERABLES: string[][] = [
  [
    'Visual and verbal guidelines',
    'Digital and print usage rules',
    'Campaign and social production rules',
  ],
  [
    'Governance and approval workflow',
    'Source asset organization',
    'Templates and brand kits',
  ],
  [
    'Accessibility and contrast examples',
    'Living playbook content structure',
  ],
]

const BRAND_PLAYBOOKS_FAQS: FaqItem[] = [
  {
    id: 'pb-faq-1',
    question: 'Is a brand book a PDF or an online system?',
    answer:
      'Either. We choose the format based on who uses it, how often it changes and the agreed implementation scope.',
  },
  {
    id: 'pb-faq-2',
    question: 'Can AI tools use the playbook?',
    answer:
      'Yes, where appropriate. Playbooks can be structured so approved templates, tone rules and asset libraries can support AI-assisted workflows, with human review kept in place.',
  },
  {
    id: 'pb-faq-3',
    question: 'Do you provide only a brand book?',
    answer:
      'We can, but most teams need more than a document. A playbook can also include editable templates, component examples, governance checklists and rollout training.',
  },
  {
    id: 'pb-faq-4',
    question: 'Can our team update the guidance?',
    answer:
      'Yes. We establish versioning, ownership and change controls so your team can grow the system while preserving its core.',
  },
  {
    id: 'pb-faq-5',
    question: 'Can AI help enforce the rules?',
    answer:
      'In some cases. Automated checks are proposed only after technical discovery and proof of feasibility, and human approval stays in place for meaningful releases.',
  },
  {
    id: 'pb-faq-6',
    question: 'Can you maintain it for us?',
    answer:
      'Yes, if ongoing support is contracted. Maintenance, updates and governance support are scoped separately from the initial playbook.',
  },
]

export default async function BrandPlaybooksPage() {
  const sectionsData = await getAllWebsiteSectionsAction().catch(() => null)

  return (
    <>
      <HeroBanner
        imageSrc={cdnAsset('/images/brand-playbooks.webp')}
        mobileImageSrc={cdnAsset('/images/brand-playbooks-resp.webp')}
        imageAlt="Brand Playbooks"
        eyebrow="WHAT WE DO"
        subtitle="A brand is only consistent when people know how"
        title={
          <>
            TO
            <br />
            USE IT.
          </>
        }
        ctaLabel="Talk About Brand Guidelines"
        ctaHref="#contact"
        ctaPosition="below-title"
      />

      <LogoCarousel items={sectionsData?.hiredBy?.items} />

      <CenteredIntroSection
        text="Most organizations do not struggle to approve a new identity. They struggle to apply it a hundred different ways. We convert the creative system into accessible guidance, assets and decision rules."
        ctaLabel="Talk About Brand Guidelines"
        ctaHref="#contact"
        hideChevronsOnMobile
        className="!pb-[60px]"
        ariaLabel="Brand playbooks introduction"
      />

      <PrinciplesStackSection
        items={BRAND_PLAYBOOKS_PRINCIPLES}
        showDownIndicator
        className="!pt-[60px] !pb-[60px]"
        ariaLabel="Brand playbooks principles"
      />

      <DeliverablesTagsSection rows={BRAND_PLAYBOOKS_DELIVERABLES} />

      <GoldFeatureSection
        title={
          <>
            Who this is
            <br />
            built for
          </>
        }
        description="Growing organizations with several teams, vendors, markets or content creators working from one identity. The engagement begins with the business decision, not with a predetermined package. A PDF that nobody uses does not protect consistency. The real challenge is turning brand rules into daily decisions without stopping creative expression."
        imageAlt="Who this is built for"
        ariaLabel="Who this is built for"
      />

      <InvestigateSection
        lead="Inventory current assets, frequent content types, approval bottlenecks, localization needs, production roles and recurring mistakes."
        body="A living system needs governance: version ownership, source-of-truth files, approved exceptions and a practical way for a new employee to request the right asset. We clarify the scope of primary evidence, assumptions and client-supplied materials before recommending a direction."
        className="!pb-[60px]"
      />

      <SplitFeatureCtaSection
        imageSrc={cdnAsset('/images/homepage-cards-stack-1.webp')}
        imageAlt="The decisions that shape the work"
        imagePosition="right"
        title={
          <>
            The decisions that
            <br />
            shape the work
          </>
        }
        description="Define which decisions are fixed, where controlled flexibility is allowed, who approves exceptions and how updates are communicated. We present alternatives with their rationale, trade-offs and the practical situations in which each direction would be used. Feedback should address agreed criteria rather than individual taste alone."
        className="!pt-[60px]"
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
          'Editable brand playbook, identity rules, component examples, voice guidance, application templates, photography and motion standards, governance checklist and rollout training.',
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
            text: 'A retail brand must keep 60 product images consistent across vendors.',
          },
          {
            number: '02',
            text: 'A growing company wants templates that preserve creative quality rather than flatten it.',
          },
          {
            number: '03',
            text: 'A multi-market team needs localization without accidental redesign.',
          },
        ]}
      />

      <SplitFeatureCtaSection
        imageSrc={cdnAsset('/images/homepage-cards-stack-2.webp')}
        imageAlt="How we assess whether it works"
        imagePosition="left"
        downIndicatorPosition="top"
        title={
          <>
            How we assess whether
            <br />
            it works
          </>
        }
        description="The test is whether a new team member can prepare an on-brand piece of communication with fewer avoidable revisions."
        secondaryDescription="At review, we check work against the agreed brief, representative real-world applications and any evidence available. Actual business outcomes depend on distribution, adoption, execution and conditions outside a design engagement."
        className="!pb-[60px]"
        ariaLabel="How we assess whether it works"
      />

      <CollaborationStepsSection
        showDownIndicator
        steps={[
          {
            number: '01',
            title: 'Discover',
            description:
              'Align on objectives, context, stakeholders, evidence and constraints.',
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
        titleLines={['SCOPE AND', 'RESPONSIBILITIES']}
        description="We agree deliverables, revision stages, ownership of supplied materials, production dependencies, usage rights and handoff criteria in writing. Third-party fees, research recruitment, specialist legal/regulatory review, hosting, media spending or ongoing maintenance are included only when expressly scoped. This prevents a creative brief from quietly turning into an unsupported promise."
        ctaLabel="Lets connect"
        ctaHref="#contact"
        ariaLabel="Scope and responsibilities"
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

      <FaqSection items={BRAND_PLAYBOOKS_FAQS} />
    </>
  )
}
