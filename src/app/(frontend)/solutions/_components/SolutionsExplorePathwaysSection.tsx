'use client'

import React, { useState } from 'react'
import Image from 'next/image'
import DownIndicator from '@/components/ui/DownIndicator'
import { cdnAsset } from '@/lib/cdn'

interface PathwayCard {
  id: string
  title: string
  description: string
  image: string
}

const ROW_1: PathwayCard[] = [
  {
    id: 'launch-a-brand',
    title: 'Launch a brand',
    description: 'A strong beginning starts with a clear choice.',
    image: '/images/homepage-cards-stack-1.webp',
  },
  {
    id: 'reinvent-a-brand',
    title: 'Reinvent a brand',
    description: 'Change what needs changing. Keep what people love.',
    image: '/images/homepage-cards-stack-2.webp',
  },
  {
    id: 'launch-a-product',
    title: 'Launch a Product',
    description: 'Make a product worth choosing.',
    image: '/images/homepage-cards-stack-3.webp',
  },
]

const ROW_2: PathwayCard[] = [
  {
    id: 'expand-a-product-range',
    title: 'Expand a product range',
    description: 'More products. One recognizable brand.',
    image: '/images/homepage-cards-stack-4.webp',
  },
  {
    id: 'enter-a-new-market',
    title: 'Enter a new market',
    description: 'Belong somewhere new without losing yourself.',
    image: '/images/homepage-cards-stack-1.webp',
  },
  {
    id: 'build-a-digital-presence',
    title: 'Build a digital presence',
    description: 'A great-looking website should do something.',
    image: '/images/homepage-cards-stack-2.webp',
  },
]

const ROW_3: PathwayCard[] = [
  {
    id: 'grow-my-brand',
    title: 'Grow my brand',
    description: 'Make every expression add up.',
    image: '/images/homepage-cards-stack-3.webp',
  },
  {
    id: 'automate-customer-engagement',
    title: 'Automate customer engagement',
    description: 'Make the right response easier.',
    image: '/images/homepage-cards-stack-4.webp',
  },
]

interface AccordionRowProps {
  cards: PathwayCard[]
  defaultOpenIndex?: number | null
  fullWidthIndexMobileTablet?: number
  openFlexClass?: string
}

const AccordionRow: React.FC<AccordionRowProps> = ({
  cards,
  defaultOpenIndex = 0,
  fullWidthIndexMobileTablet = 0,
  openFlexClass = 'lg:flex-[2.2]',
}) => {
  const [openIndex, setOpenIndex] = useState<number | null>(defaultOpenIndex)

  return (
    <div
      className="grid grid-cols-1 min-[676px]:grid-cols-2 lg:flex lg:flex-row gap-3 md:gap-4 w-full"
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
            } ${isOpen ? openFlexClass : 'lg:flex-[1]'}`}
          >
            <Image
              src={cdnAsset(card.image)}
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

              <span className="secondary-button-underline mt-4" aria-hidden="true">
                <span className="secondary-button-dot !bg-white" />
                <span className="secondary-button-track">
                  <span className="secondary-button-line !bg-white" />
                </span>
              </span>
            </div>
          </article>
        )
      })}
    </div>
  )
}

export const SolutionsExplorePathwaysSection: React.FC = () => {
  return (
    <section
      className="w-full bg-white pt-[60px] pb-[100px]"
      aria-label="Explore the pathways"
    >
      <div className="wrap flex flex-col items-center">
        <DownIndicator className="mb-12 md:mb-16" />

        <h2 className="d1 text-black text-center mb-12 md:mb-16">Explore the pathways</h2>

        <div className="w-full flex flex-col gap-3 md:gap-4">
          <AccordionRow cards={ROW_1} defaultOpenIndex={0} fullWidthIndexMobileTablet={0} />
          <AccordionRow cards={ROW_2} defaultOpenIndex={2} fullWidthIndexMobileTablet={2} />
          <AccordionRow
            cards={ROW_3}
            defaultOpenIndex={null}
            fullWidthIndexMobileTablet={0}
            openFlexClass="lg:flex-[1.5]"
          />
        </div>
      </div>
    </section>
  )
}

export default SolutionsExplorePathwaysSection
