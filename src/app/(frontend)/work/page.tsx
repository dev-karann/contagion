import React from 'react'
import Image from 'next/image'
import { LogoCarousel, FaqSection } from '@/components/shared'
import HeroBanner from '@/components/shared/HeroBanner'
import OurWorkSection, { WorkShowcaseItem } from '@/components/shared/OurWorkSection'
import PrinciplesStackSection, { PrincipleItem } from '@/components/shared/PrinciplesStackSection'
import DeliverablesStackSection, { DeliverableItem } from '@/components/shared/DeliverablesStackSection'
import SplitFeatureCtaSection from '@/components/shared/SplitFeatureCtaSection'
import WorkIntroSection from './_components/WorkIntroSection'
import ExploreByMadeSection from './_components/ExploreByMadeSection'
import { getAllWebsiteSectionsAction } from '@/app/(admin)/_actions/websiteSectionActions'
import { cdnAsset } from '@/lib/cdn'

const WORK_ITEMS: WorkShowcaseItem[] = [
  {
    id: 'work-1',
    title: 'Atomique',
    href: '/work',
    image: '/images/homepage-cards-stack-1.webp',
    alt: 'Selected project 1',
  },
  {
    id: 'work-2',
    title: 'Crystal Botanica',
    href: '/work',
    image: '/images/homepage-cards-stack-2.webp',
    alt: 'Selected project 2',
  },
  {
    id: 'work-3',
    title: 'Nexglam',
    href: '/work',
    image: '/images/homepage-cards-stack-3.webp',
    alt: 'Selected project 3',
  },
  {
    id: 'work-4',
    title: 'Carino',
    href: '/work',
    image: '/images/homepage-cards-stack-4.webp',
    alt: 'Selected project 4',
  },
  {
    id: 'work-5',
    title: 'Project 5',
    href: '/work',
    image: '/images/homepage-cards-stack-1.webp',
    alt: 'Selected project 5',
  },
  {
    id: 'work-6',
    title: 'Project 6',
    href: '/work',
    image: '/images/homepage-cards-stack-2.webp',
    alt: 'Selected project 6',
  },
]

const WORK_CONTEXT_ITEMS: PrincipleItem[] = [
  {
    number: '01',
    title: 'Different formats, one clear standard',
    description:
      'Look beyond the thumbnail. See wordmarks at different sizes, identities in motion, product lines across SKUs, packaging on shelf, campaign adaptations and usable digital screens.',
  },
  {
    number: '02',
    title: 'Selected concepts',
    description:
      'Experimental work and self-initiated concepts may appear as clearly labeled explorations. Their role is to demonstrate thinking and craft, not to masquerade as client work.',
  },
  {
    number: '03',
    title: 'How to browse',
    description:
      'Filters: All Work, Brand Strategy, Identity, Logos & Typography, Packaging, Campaigns, Film & Motion, Digital, AI-Native, Concepts. Each project can carry multiple tags.',
  },
]

const DELIVERABLE_ICON = (
  <Image
    src="/icons/Vector.svg"
    alt=""
    width={25}
    height={25}
    className="w-[25px] h-[25px] object-contain"
  />
)

const WORK_DELIVERABLES: DeliverableItem[] = [
  { id: 'project-title', text: 'Project title and real client attribution', icon: DELIVERABLE_ICON },
  { id: 'research-insight', text: 'Research and strategic insight', icon: DELIVERABLE_ICON },
  { id: 'applications', text: 'Applications and deliverables', icon: DELIVERABLE_ICON },
  { id: 'collaborators', text: 'Credited collaborators', icon: DELIVERABLE_ICON },
  { id: 'context-challenge', text: 'Context and challenge', icon: DELIVERABLE_ICON },
  { id: 'concept-rationale', text: 'Concept rationale', icon: DELIVERABLE_ICON },
  { id: 'approved-imagery', text: 'Approved imagery and video', icon: DELIVERABLE_ICON },
  { id: 'verified-results', text: 'Verified results if available', icon: DELIVERABLE_ICON },
]

export default async function WorkPage() {
  const sectionsData = await getAllWebsiteSectionsAction().catch(() => null)

  return (
    <>
      <HeroBanner
        imageSrc={cdnAsset('/images/Work.webp')}
        mobileImageSrc={cdnAsset('/images/Work-resp.webp')}
        imageAlt="Our Work"
        eyebrow="OUR WORK"
        subtitle="Not just what we made."
        title={
          <>
            WHY IT
            <br />
            MATTERS.
          </>
        }
        ctaLabel="Have a Brief Like This?"
        ctaHref="#contact"
        ctaPosition="below-title"
      />

      <LogoCarousel items={sectionsData?.hiredBy?.items} />

      <WorkIntroSection />

      <OurWorkSection items={WORK_ITEMS} />

      <PrinciplesStackSection
        headerTitle={
          <>
            A gallery
            <br />
            with context
          </>
        }
        headerDescription="Every published client project should identify the challenge, audience, creative direction, actual work delivered and approved outcome evidence. We do not use imagined performance numbers or imply a concept was commissioned."
        items={WORK_CONTEXT_ITEMS}
        showDownIndicator
        className="!pb-[60px]"
        ariaLabel="A gallery with context"
      />

      <DeliverablesStackSection
        title={
          <>
            What
            <br />
            we deliver
          </>
        }
        items={WORK_DELIVERABLES}
      />

      <ExploreByMadeSection />

      <SplitFeatureCtaSection
        imageSrc={cdnAsset('/images/homepage-cards-stack-4.webp')}
        imageAlt="Only display approved commissioned projects as client work"
        eyebrow="COMMISSIONED WORK AND CONCEPTS ARE DIFFERENT"
        title={
          <>
            Only display approved
            <br />
            commissioned projects
            <br />
            as client work.
          </>
        }
        description="Credit delivery company and contributors correctly, including Qquench where relevant. Clearly identify conceptual explorations, illustrative mockups and reference imagery. No fabricated outcomes, testimonials or awards."
        ctaTitle={
          <>
            Make your
            <br />
            business contagious.
          </>
        }
        ctaSubtitle="Start with a short conversation about your brand."
        ctaLabel="Have a Brief Like This?"
        ctaHref="#contact"
        ariaLabel="Commissioned work and concepts"
      />

      <FaqSection
        items={[
          {
            id: 'work-faq-1',
            question: 'Are all projects commissioned client work?',
            answer:
              'No. Any self-initiated concept must be clearly labeled and separated from approved commissioned projects.',
          },
        ]}
      />
    </>
  )
}
