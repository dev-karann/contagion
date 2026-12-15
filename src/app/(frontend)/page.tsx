import React from 'react'
import { LogoCarousel, StackingCardsSection, FaqSection } from '@/components/shared'
import HeroBanner from '@/components/shared/HeroBanner'
import WhatWeBelieveSection from './_components/WhatWeBelieveSection'
import ConnectTribesSection from './_components/ConnectTribesSection'
import OurWorkSection from '@/components/shared/OurWorkSection'
import OriginalsSection from './_components/OriginalsSection'
import CapabilitiesSection from './_components/CapabilitiesSection'
import AiNativeSection from './_components/AiNativeSection'
import AmbitionSection from './_components/AmbitionSection'
import PassItOnSection from '@/components/shared/PassItOnSection'
import { getAllWebsiteSectionsAction } from '@/app/(admin)/_actions/websiteSectionActions'
import { cdnAsset } from '@/lib/cdn'

const PALETTE_SWATCHES = [
  { name: 'Primary (Mint)', hex: '#00E1A0', className: 'bg-primary text-navy' },
  { name: 'Secondary (Flame)', hex: '#ED6123', className: 'bg-secondary text-white' },
  { name: 'Navy', hex: '#1A2A55', className: 'bg-navy text-white' },
  { name: 'Teal', hex: '#29BDC1', className: 'bg-teal text-white' },
  { name: 'Gold', hex: '#F4D40F', className: 'bg-gold text-navy' },
  { name: 'Terracotta', hex: '#DC6A37', className: 'bg-terracotta text-white' },
  { name: 'Charcoal', hex: '#323232', className: 'bg-charcoal text-white' },
  { name: 'Muted', hex: '#707070', className: 'bg-muted text-white' },
  { name: 'Surface', hex: '#F5F2F2', className: 'bg-surface text-charcoal border border-line-2' },
  { name: 'Black', hex: '#000000', className: 'bg-black text-white' },
]

export default async function HomePage() {
  const sectionsData = await getAllWebsiteSectionsAction().catch(() => null)

  return (
    <>
      {/* SECTION 0: FULL-WIDTH HERO BANNER */}
      <HeroBanner
        imageSrc={cdnAsset('/images/Home_Banner.webp')}
        mobileImageSrc={cdnAsset('/images/Home_Banner_Mobile.webp')}
        imageAlt="Contagion Hero Banner"
        eyebrow="WE DO NOT BUILD BUSINESSES. WE HELP YOU BUILD PEOPLE, AND THEN"
        subtitle="The people build your business."
        title={
          <>
            We help you find
            <br />
            <span className="text-primary">your people.</span>
          </>
        }
        ctaLabel="Explore the work"
        ctaHref="/work"
      />

      {/* SECTION 1: LOGO CAROUSEL BAR */}
      <LogoCarousel items={sectionsData?.hiredBy?.items} />

      {/* SECTION 2: WHAT WE BELIEVE + VIDEO + STATS */}
      <WhatWeBelieveSection />

      {/* SECTION 3: CONNECT TO YOUR TRIBES */}
      <ConnectTribesSection />

      {/* SECTION 4: OUR WORK */}
      <OurWorkSection />

      {/* CONTAGION ORIGINALS */}
      <OriginalsSection />

      {/* WHAT WE MAKE POSSIBLE */}
      <CapabilitiesSection />

      {/* AI-NATIVE */}
      <AiNativeSection />

      {/* YOUR AMBITION */}
      <AmbitionSection />

      {/* STACKING CARDS SECTION: THE CONTAGION EFFECT */}
      <StackingCardsSection
        showDownIndicator
        title="The Contagion effect"
        subtitle={
          <>
            <strong className="font-semibold">SENSE</strong> the people, context and opportunity.{' '}
            <strong className="font-semibold">THINK</strong> through the strategy, concept and system.{' '}
            <strong className="font-semibold">MAKE</strong> the assets, experiences and campaigns.{' '}
            <strong className="font-semibold">SPREAD</strong> across touchpoints, test the response and evolve what works. The method is clear; each project is built for its own challenge.
          </>
        }
      />

      {/* PASS IT ON: RADIAL DOT SPREAD */}
      <PassItOnSection />

      {/* SECTION 5: DYNAMIC FAQ SECTION */}
      <FaqSection />
    </>
  )
}
