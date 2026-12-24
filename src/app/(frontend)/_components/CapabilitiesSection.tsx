import React from 'react'
import Link from 'next/link'
import SecondaryButton from '@/components/ui/SecondaryButton'
import { cdnAsset } from '@/lib/cdn'

export interface CapabilityItem {
  id: string
  number: string
  title: string
  href: string
  image: string
}

const DEFAULT_CAPABILITIES: CapabilityItem[] = [
  {
    id: 'cap-1',
    number: '0 1',
    title: 'Brand strategy and research',
    href: '/services/brand-strategy',
    image: '/images/Home_Banner.webp',
  },
  {
    id: 'cap-2',
    number: '0 2',
    title: 'Identity and design systems',
    href: '/services/brand-identity',
    image: '/images/homepage-cards-stack-1.webp',
  },
  {
    id: 'cap-3',
    number: '0 3',
    title: 'Campaigns, film and motion',
    href: '/services/campaigns',
    image: '/images/homepage-cards-stack-2.webp',
  },
  {
    id: 'cap-4',
    number: '0 4',
    title: 'AI-native creativity and intelligent workflows',
    href: '/ai-native',
    image: '/images/homepage-cards-stack-3.webp',
  },
  {
    id: 'cap-5',
    number: '0 5',
    title: 'Naming and verbal identity',
    href: '/services/naming-verbal-identity',
    image: '/images/homepage-cards-stack-4.webp',
  },
  {
    id: 'cap-6',
    number: '0 6',
    title: 'Packaging and product expression',
    href: '/services/packaging',
    image: '/images/Home_Banner.webp',
  },
  {
    id: 'cap-7',
    number: '0 7',
    title: 'Digital experiences and commerce',
    href: '/services/web-digital',
    image: '/images/homepage-cards-stack-1.webp',
  },
  {
    id: 'cap-8',
    number: '0 8',
    title: 'Growth and activation',
    href: '/services/growth-activation',
    image: '/images/homepage-cards-stack-2.webp',
  },
]

export interface CapabilitiesSectionProps {
  items?: CapabilityItem[]
}

export const CapabilitiesSection: React.FC<CapabilitiesSectionProps> = ({
  items = DEFAULT_CAPABILITIES,
}) => {
  return (
    <section className="w-full bg-white pt-[60px] pb-[100px]" aria-label="What we make possible">
      <div className="wrap space-y-12 md:space-y-16">
        <h2 className="d1 text-center text-black">
          What we
          <br />
          make possible
        </h2>

        <div className="flex flex-wrap justify-center gap-4">
          {items.map((item) => (
            <Link
              key={item.id}
              href={item.href}
              className="capability-card w-full sm:w-[calc(50%-8px)] lg:w-[calc(33.333%-11px)] min-h-[250px] p-7 md:p-8 flex flex-col justify-between cursor-pointer"
            >
              {/* Background Image Wipe (Left to Right on Hover) */}
              <div className="capability-card-bg" aria-hidden="true">
                <img
                  src={cdnAsset(item.image)}
                  alt=""
                  className="h-full w-full object-cover object-center"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-black/45" />
              </div>

              {/* Foreground Content */}
              <div className="relative z-10 space-y-4">
                <p className="capability-card-num text-[13px] font-normal tracking-[0.25em] text-black transition-colors duration-300">
                  {item.number}
                </p>
                <div className="capability-card-title-wrap">
                  <h3 className="capability-card-title">{item.title}</h3>
                  <span className="capability-card-title-hover" aria-hidden="true">
                    {item.title}
                  </span>
                </div>
              </div>

              <div className="relative z-10 pt-6 pointer-events-none">
                <SecondaryButton>Explore This Service</SecondaryButton>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

export default CapabilitiesSection
