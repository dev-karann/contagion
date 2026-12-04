import React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import Button from '@/components/ui/Button'
import PrimaryButton from '@/components/ui/PrimaryButton'
import SecondaryButton from '@/components/ui/SecondaryButton'
import { LogoCarousel, StackingCardsSection, FaqSection } from '@/components/shared'
import WhatWeBelieveSection from './_components/WhatWeBelieveSection'
import ConnectTribesSection from './_components/ConnectTribesSection'
import OurWorkSection from './_components/OurWorkSection'
import OriginalsSection from './_components/OriginalsSection'
import CapabilitiesSection from './_components/CapabilitiesSection'
import AiNativeSection from './_components/AiNativeSection'
import AmbitionSection from './_components/AmbitionSection'
import PassItOnSection from './_components/PassItOnSection'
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
      <section
        data-nav-theme="dark"
        className="relative w-full min-h-[85vh] md:min-h-screen overflow-hidden flex items-end"
      >
        <Image
          src={cdnAsset('/images/Home_Banner.webp')}
          alt="Contagion Hero Banner"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="relative z-10 wrap pb-[100px] pt-36">
          <p className="flex items-start gap-2.5 text-[clamp(16px,1.25vw,18px)] font-normal uppercase text-white mb-3">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-white shrink-0 mt-[0.45em]" aria-hidden="true" />
            <span>WE DO NOT BUILD BUSINESSES. WE HELP YOU BUILD PEOPLE, AND THEN</span>
          </p>

          <p className="text-[clamp(18px,2.5vw,32px)] font-light text-white leading-snug mb-3">
            The people build your business.
          </p>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <h1 className="heading-lemon text-white">
              We help you find
              <br />
              <span className="text-primary">your people.</span>
            </h1>

            <div className="pb-3 shrink-0 self-start lg:self-end">
              <Link
                href="/work"
                className="banner-button"
              >
                <span>Explore the work</span>
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 20 20"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="shrink-0"
                  aria-hidden="true"
                >
                  <path
                    d="M3.5 16.5L16.5 3.5M16.5 3.5H6M16.5 3.5V14"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </Link>
            </div>
          </div>
        </div>
      </section>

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
