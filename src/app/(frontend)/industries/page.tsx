import React from 'react'
import type { Metadata } from 'next'
import { LogoCarousel, FaqSection } from '@/components/shared'
import HeroBanner from '@/components/shared/HeroBanner'
import CenteredIntroSection from '@/components/shared/CenteredIntroSection'
import IndustriesGridSection from './_components/IndustriesGridSection'
import { getAllWebsiteSectionsAction } from '@/app/(admin)/_actions/websiteSectionActions'
import { cdnAsset } from '@/lib/cdn'

export const metadata: Metadata = {
  title: 'Industries | Contagion',
  description: 'Industries we partner with.',
}

export default async function IndustriesPage() {
  const sectionsData = await getAllWebsiteSectionsAction().catch(() => null)

  return (
    <>
      <HeroBanner
        imageSrc={cdnAsset('/images/Home_Banner.webp')}
        imageAlt="Industries"
        eyebrow="INDUSTRIES"
        subtitle="Different worlds."
        title={
          <>
            THE SAME
            <br />
            CURIOSITY
            <br />
            ABOUT PEOPLE.
          </>
        }
        ctaLabel="Tell Us About Your Market"
        ctaHref="#contact"
        ctaPosition="below-title"
      />

      <LogoCarousel items={sectionsData?.hiredBy?.items} />

      <CenteredIntroSection
        text="We apply a human-centered creative method across consumer, lifestyle, experience and selected B2B markets. Each category has its own purchase moments, language, production realities and opportunities for distinction."
        ctaLabel="Tell Us About Your Market"
        ctaHref="#contact"
        className="!pb-[60px]"
        ariaLabel="Industries introduction"
      />

      <IndustriesGridSection />

      <CenteredIntroSection
        heading={
          <>
            How to choose
            <br />
            a starting point
          </>
        }
        text="If you know the deliverable, start with that service. If the business challenge is more complex, begin with a solution pathway or an exploratory conversation. We will not recommend a full rebrand where a narrower, evidence-led intervention is more useful."
        ctaLabel="Discuss Your Brief"
        ctaHref="#contact"
        className="!pt-[60px]"
        ariaLabel="How to choose a starting point"
      />

      <FaqSection />
    </>
  )
}
