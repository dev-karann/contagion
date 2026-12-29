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

const CAMPAIGNS_PRINCIPLES: PrincipleItem[] = [
  {
    number: '01',
    title: 'Understand intentions and friction',
    description:
      'We study important audiences, entry points, search behavior, tasks, content needs, navigation and conversion barriers. That leads to a prioritized experience architecture instead of a decorative homepage.',
  },
  {
    number: '02',
    title: 'Build an expressive, usable interface',
    description:
      'We translate identity into a responsive component system with readable typography, clear contrast, keyboard support, predictable interaction and well-structured content.',
  },
  {
    number: '03',
    title: 'Support growth and maintenance',
    description:
      'Depending on scope, we define CMS models, SEO-ready templates, analytics events, content governance, performance goals and handoff documentation so the website can evolve.',
  },
]

const CAMPAIGNS_DELIVERABLES: string[][] = [
  [
    'User research and content architecture',
    'Responsive UI and design systems',
    'E-commerce experiences',
  ],
  [
    'CMS and content models',
    'UX flows and wireframes',
    'Brand websites and campaign microsites',
  ],
  [
    'Accessible interaction specifications',
    'SEO, analytics and performance foundations',
  ],
]

const CAMPAIGNS_FAQS: FaqItem[] = [
  {
    id: 'web-digital-faq-1',
    question: 'Do you develop as well as design?',
    answer:
      'We can scope development separately or together with design, depending on the selected technology and support model.',
  },
  {
    id: 'web-digital-faq-2',
    question: 'Will the site meet accessibility guidelines?',
    answer:
      'We design for readable typography, clear contrast, keyboard support and predictable interaction. The target standard and testing are agreed in the scope.',
  },
  {
    id: 'web-digital-faq-3',
    question: 'Do you design and build the website?',
    answer:
      'We can. Design and development can be scoped together or separately, depending on the selected technology and support model.',
  },
  {
    id: 'web-digital-faq-4',
    question: 'Can you work with our developers?',
    answer:
      'Yes. We provide components, responsive specifications, accessible interaction notes and implementation support for your development team.',
  },
  {
    id: 'web-digital-faq-5',
    question: 'Is accessibility included?',
    answer:
      'Yes. Accessibility is part of the design process from the start, not an afterthought. Formal audits can be added where required.',
  },
  {
    id: 'web-digital-faq-6',
    question: 'How will the website be found?',
    answer:
      'We consider search behavior from the start and can define SEO-ready templates, content structure and analytics events within the agreed scope.',
  },
]

export default async function WebsitesAndDigitalPage() {
  const sectionsData = await getAllWebsiteSectionsAction().catch(() => null)

  return (
    <>
      <HeroBanner
        imageSrc={cdnAsset('/images/web-digital.webp')}
        mobileImageSrc={cdnAsset('/images/web-digital-resp.webp')}
        imageAlt="Campaigns"
        eyebrow="WHAT WE DO"
        subtitle="Your brand has to work when"
        title={
          <>
            people
            <br />
            use it.
          </>
        }
        ctaLabel="Talk About Websites, UX"
        ctaHref="#contact"
        ctaPosition="below-title"
      />

      <LogoCarousel items={sectionsData?.hiredBy?.items} />

      <CenteredIntroSection
        text="A remarkable digital experience makes a clear impression and then helps someone accomplish what they came to do. We design websites and journeys that combine expressive brand identity with accessible information architecture and useful interaction."
        ctaLabel="Talk About Websites, UX"
        ctaHref="#contact"
        hideChevronsOnMobile
        className="!pb-[60px]"
        ariaLabel="Campaigns introduction"
      />

      <PrinciplesStackSection
        items={CAMPAIGNS_PRINCIPLES}
        showDownIndicator
        className="!pt-[60px] !pb-[60px]"
        ariaLabel="Campaigns principles"
      />

      <DeliverablesTagsSection rows={CAMPAIGNS_DELIVERABLES} />

      <GoldFeatureSection
        title={
          <>
            Who this is
            <br />
            built for
          </>
        }
        description="Brands whose website or product must feel exceptional and help real users complete meaningful tasks. The engagement begins with the business decision, not with a predetermined package. An impressive homepage is not a digital strategy. Poor information architecture, accessibility gaps, slow loading and unclear journeys can undermine the brand promise."
        imageAlt="Who this is built for"
        ariaLabel="Who this is built for"
      />

      <InvestigateSection
        lead="User tasks, customer journey evidence, content inventory, analytics where available, accessibility needs, product requirements and SEO/search behavior."
        body="We protect the interaction model from decorative motion. A reduced-motion preference and simple keyboard path must remain useful without losing brand character. We clarify the scope of primary evidence, assumptions and client-supplied materials before recommending a direction."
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
        description="Set navigation principles, content priorities, page architecture, design system, interaction patterns and measurable conversion paths. We present alternatives with their rationale, trade-offs and the practical situations in which each direction would be used. Feedback should address agreed criteria rather than individual taste alone."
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
          'Research insights, sitemap, user flows, wireframes, visual design, components, responsive specifications, accessible interaction notes, implementation support and QA.',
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
            text: 'A consumer company needs an e-commerce experience that makes its range easy to compare.',
          },
          {
            number: '02',
            text: 'A digital product needs a component system that developers can maintain across releases.',
          },
          {
            number: '03',
            text: 'A B2B company needs service depth without turning the homepage into a brochure.',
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
        description="Users should understand the proposition, navigate with keyboard or touch, locate relevant proof and reach a suitable next action without unnecessary friction."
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

      <FaqSection items={CAMPAIGNS_FAQS} />
    </>
  )
}
