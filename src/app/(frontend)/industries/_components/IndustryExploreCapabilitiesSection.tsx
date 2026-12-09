'use client'

import React, { useState, useEffect } from 'react'
import Image from 'next/image'
import { cdnAsset } from '@/lib/cdn'

export interface CapabilityCardItem {
  id: string
  title: string
  description: string
  image: string
}

export interface IndustryExploreCapabilitiesSectionProps {
  exploreHeading?: React.ReactNode
  exploreText: string
  capabilitiesHeading?: string
  items: CapabilityCardItem[]
}

interface AccordionRowProps {
  cards: CapabilityCardItem[]
  defaultOpenIndex?: number
  fullWidthIndexMobileTablet?: number
}

const AccordionRow: React.FC<AccordionRowProps> = ({
  cards,
  defaultOpenIndex = 0,
  fullWidthIndexMobileTablet = 0,
}) => {
  const [openIndex, setOpenIndex] = useState(defaultOpenIndex)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  return (
    <div
      className="grid grid-cols-1 min-[676px]:grid-cols-2 lg:flex lg:flex-row gap-4"
      onMouseLeave={() => setOpenIndex(defaultOpenIndex)}
    >
      {cards.map((card, idx) => {
        const isOpen = openIndex === idx
        const isFullTablet = idx === fullWidthIndexMobileTablet

        return (
          <article
            key={card.id}
            onMouseEnter={() => setOpenIndex(idx)}
            onFocus={() => setOpenIndex(idx)}
            onClick={() => setOpenIndex(idx)}
            tabIndex={0}
            className={`relative overflow-hidden bg-charcoal cursor-pointer transition-[flex] duration-500 ease-out h-[300px] lg:h-[360px] flex items-end ${
              isFullTablet ? 'min-[676px]:col-span-2 lg:col-span-1' : ''
            } ${isOpen ? 'lg:flex-[2.2]' : 'lg:flex-[1]'}`}
          >
            <Image
              src={mounted ? cdnAsset(card.image) : card.image}
              alt={card.title}
              fill
              sizes="(max-width: 1023px) 100vw, 50vw"
              className="object-cover object-center transition-transform duration-700 ease-out"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

            <div className="relative z-10 w-full p-6 md:p-7">
              <h3 className="text-[22px] md:text-[24px] font-medium text-white leading-snug">
                {card.title}
              </h3>

              <div
                className={`grid transition-[grid-template-rows,opacity,margin] duration-500 ease-out max-lg:!grid-rows-[1fr] max-lg:!opacity-100 max-lg:!mt-2 ${
                  isOpen ? 'grid-rows-[1fr] opacity-100 mt-2' : 'grid-rows-[0fr] opacity-0 mt-0'
                }`}
              >
                <div className="overflow-hidden">
                  <p className="text-[14px] md:text-[15px] text-white/80 leading-relaxed max-w-md">
                    {card.description}
                  </p>
                </div>
              </div>

              {/* Underline indicator */}
              <div className="mt-3 flex items-center gap-1.5" aria-hidden="true">
                <span className="inline-block h-[3px] w-[3px] bg-white rounded-full" />
                <span className="inline-block h-[3px] w-10 bg-white rounded-full" />
              </div>
            </div>
          </article>
        )
      })}
    </div>
  )
}

export const IndustryExploreCapabilitiesSection: React.FC<
  IndustryExploreCapabilitiesSectionProps
> = ({
  exploreHeading = (
    <>
      What we explore
      <br />
      before we design
    </>
  ),
  exploreText,
  capabilitiesHeading = 'Relevant creative capabilities',
  items,
}) => {
  const row1 = items.slice(0, 3)
  const row2 = items.slice(3, 6)

  return (
    <section
      data-nav-theme="dark"
      className="w-full bg-black text-white pt-[100px] pb-[100px]"
      aria-label="What we explore before we design"
    >
      <div className="wrap">
        {/* Top Row: 2-column split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 mb-16 md:mb-20 items-center">
          <div className="lg:col-span-6">
            <h2 className="d1 !font-medium text-white">{exploreHeading}</h2>
          </div>
          <div className="lg:col-span-6">
            <p className="txt !text-[18px] !text-white max-w-xl">{exploreText}</p>
          </div>
        </div>

        {/* Capabilities Heading */}
        <h2 className="d1 text-white mb-10 md:mb-12">{capabilitiesHeading}</h2>

        <div className="flex flex-col gap-4">
          {row1.length > 0 && (
            <AccordionRow cards={row1} defaultOpenIndex={0} fullWidthIndexMobileTablet={0} />
          )}
          {row2.length > 0 && (
            <AccordionRow cards={row2} defaultOpenIndex={2} fullWidthIndexMobileTablet={2} />
          )}
        </div>
      </div>
    </section>
  )
}

export default IndustryExploreCapabilitiesSection
