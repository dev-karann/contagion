import React from 'react'
import Link from 'next/link'
import PrimaryButton from '@/components/ui/PrimaryButton'
import { cdnAsset } from '@/lib/cdn'

export interface WorkShowcaseItem {
  id: string
  title: string
  href: string
  image: string
  alt: string
}

const DEFAULT_WORK_ITEMS: WorkShowcaseItem[] = [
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
]

export interface OurWorkSectionProps {
  title?: React.ReactNode
  description?: string
  items?: WorkShowcaseItem[]
  ctaLabel?: string
  ctaHref?: string
  showCta?: boolean
}

export const OurWorkSection: React.FC<OurWorkSectionProps> = ({
  title = (
    <>
      Our
      <br />
      work
    </>
  ),
  description = 'From a complete identity and a family of packaging to a launch campaign, a digital experience or an AI-assisted film, the strongest creative work makes a clear idea visible in many forms. Explore selected projects for the thinking, craft and applications behind the result.',
  items = DEFAULT_WORK_ITEMS,
  ctaLabel = 'See all work',
  ctaHref = '/work',
  showCta = true,
}) => {
  return (
    <section
      data-nav-theme="dark"
      className="w-full bg-black text-white pt-[100px] pb-[100px]"
      aria-label="Our work"
    >
      <div className="wrap space-y-12 md:space-y-14">
        {/* Header Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-end">
          <div className="lg:col-span-4">
            <h2 className="d1 text-white">{title}</h2>
          </div>

          <div className="lg:col-span-8">
            <p className="txt !text-white/85 w-full">{description}</p>
          </div>
        </div>

        {/* Seamless 2-Column Image Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-0">
          {items.map((item) => (
            <Link
              key={item.id}
              href={item.href}
              aria-label={item.title}
              className="group relative block aspect-square w-full overflow-hidden bg-black"
            >
              <img
                src={cdnAsset(item.image)}
                alt={item.alt}
                className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
                loading="lazy"
              />
            </Link>
          ))}
        </div>

        {/* Bottom Centered CTA */}
        {showCta && (
          <div className="pt-2 flex justify-center">
            <PrimaryButton href={ctaHref} dark>
              {ctaLabel}
            </PrimaryButton>
          </div>
        )}
      </div>
    </section>
  )
}

export default OurWorkSection
