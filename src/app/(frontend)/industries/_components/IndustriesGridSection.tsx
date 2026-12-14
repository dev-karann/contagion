import React from 'react'
import Link from 'next/link'
import Image from 'next/image'
import DownIndicator from '@/components/ui/DownIndicator'
import { cdnAsset } from '@/lib/cdn'

const INDUSTRY_CARDS = [
  {
    id: 'industry-1',
    title: 'Consumer & Retail',
    description:
      'Distinctive brand systems, packaging, and digital experiences built to earn shelf presence and lasting customer loyalty.',
    image: '/images/homepage-cards-stack-1.webp',
    href: '/industries/retail-and-private-label',
  },
  {
    id: 'industry-2',
    title: 'Technology & SaaS',
    description:
      'Clear positioning, product storytelling, and scalable design systems that turn complex capabilities into intuitive brand narratives.',
    image: '/images/homepage-cards-stack-2.webp',
    href: '/industries/technology-and-platforms',
  },
  {
    id: 'industry-3',
    title: 'Healthcare & Wellness',
    description:
      'Human-centered communication, compliant brand architecture, and empathetic visual identities that build trust with patients and practitioners.',
    image: '/images/homepage-cards-stack-3.webp',
    href: '/industries/beauty-and-wellness',
  },
  {
    id: 'industry-4',
    title: 'Finance & Fintech',
    description:
      'Credible, modern brand identities and digital platforms designed to simplify financial decisions and inspire confidence.',
    image: '/images/homepage-cards-stack-4.webp',
    href: '/industries/business-services',
  },
  {
    id: 'industry-5',
    title: 'Education & Learning',
    description:
      'Engaging brand worlds, campaign systems, and digital experiences that connect institutions and edtech platforms with learners.',
    image: '/images/homepage-cards-stack-1.webp',
    href: '/industries/lifestyle-and-home',
  },
  {
    id: 'industry-6',
    title: 'Industrial & B2B',
    description:
      'Strategic rebrands, sales enablement, and unified digital presences that position legacy and emerging B2B leaders for growth.',
    image: '/images/homepage-cards-stack-2.webp',
    href: '/industries/business-services',
  },
  {
    id: 'industry-7',
    title: 'Food & beverage',
    description:
      'Food and beverage buyers make fast, sensory and trust-driven judgments. A cohesive proposition, packaging hierarchy and product story can help a brand feel distinct on a crowded shelf or screen.',
    image: '/images/homepage-cards-stack-3.webp',
    href: '/industries/food-and-beverage',
  },
  {
    id: 'industry-8',
    title: 'Hospitality & travel',
    description:
      'Hospitality and travel branding must carry across physical places, pre-arrival expectations, booking paths and in-person interactions. We create coherent identities and communications for that complete journey.',
    image: '/images/homepage-cards-stack-4.webp',
    href: '/industries/hospitality-and-travel',
  },
]

export const IndustriesGridSection: React.FC = () => {
  return (
    <section className="w-full bg-white pt-[40px] pb-[60px]" aria-label="Industries">
      <div className="wrap flex flex-col items-center">
        {/* 2x3 Cards Grid */}
        <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-12 md:gap-x-10 md:gap-y-14">
          {INDUSTRY_CARDS.map((card) => (
            <Link key={card.id} href={card.href} className="group flex flex-col">
              <article className="flex flex-col">
              <div className="relative w-full aspect-square overflow-hidden bg-surface mb-5">
                <Image
                  src={cdnAsset(card.image)}
                  alt={card.title}
                  fill
                  sizes="(max-width: 767px) 100vw, 50vw"
                  className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
                />
              </div>

              <h2 className="text-[28px] font-normal text-black leading-snug mb-2">
                {card.title}
              </h2>

              <p className="text-[16px] text-black/80 leading-relaxed">
                {card.description}
              </p>
              </article>
            </Link>
          ))}
        </div>

        <DownIndicator className="mt-12 md:mt-16" />
      </div>
    </section>
  )
}

export default IndustriesGridSection
