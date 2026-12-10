import React from 'react'
import Link from 'next/link'
import Image from 'next/image'
import DownIndicator from '@/components/ui/DownIndicator'
import { cdnAsset } from '@/lib/cdn'

const ARTICLE_CARDS = [
  {
    number: '1',
    title: 'Brands begin with people',
    description: 'A focused editorial essay with useful decisions and examples.',
    image: '/images/homepage-cards-stack-1.webp',
    href: '/thinking/brands-begin-with-people',
  },
  {
    number: '2',
    title: 'Research-led branding',
    description: 'A focused editorial essay with useful decisions and examples.',
    image: '/images/homepage-cards-stack-2.webp',
    href: '/thinking/research-led-branding',
  },
  {
    number: '3',
    title: 'Packaging systems that scale',
    description: 'A focused editorial essay with useful decisions and examples.',
    image: '/images/homepage-cards-stack-3.webp',
    href: '/thinking/packaging-systems-that-scale',
  },
  {
    number: '4',
    title: 'Before a brand relaunch',
    description: 'A focused editorial essay with useful decisions and examples.',
    image: '/images/homepage-cards-stack-4.webp',
    href: '/thinking/before-a-brand-relaunch',
  },
  {
    number: '5',
    title: 'A brand voice that holds together',
    description: 'A focused editorial essay with useful decisions and examples.',
    image: '/images/homepage-cards-stack-1.webp',
    href: '/thinking/a-brand-voice-that-holds-together',
  },
  {
    number: '6',
    title: 'Human creativity in AI production',
    description: 'A focused editorial essay with useful decisions and examples.',
    image: '/images/homepage-cards-stack-2.webp',
    href: '/thinking/human-creativity-in-ai-production',
  },
]

const DiagonalArrow = () => (
  <svg
    width="14"
    height="14"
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
)

export const ThinkingArticlesGridSection: React.FC = () => {
  return (
    <section
      id="articles"
      className="w-full bg-white pt-[80px] pb-[100px]"
      aria-label="Explore the pathways"
    >
      <div className="wrap">
        <div className="flex justify-center mb-12 md:mb-16">
          <DownIndicator />
        </div>

        <h2 className="d1 text-black text-center mb-12 md:mb-16">Explore the pathways</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {ARTICLE_CARDS.map((card) => (
            <Link
              key={card.number}
              href={card.href}
              className="secondary-button group !bg-[#FAFAFA] flex flex-col !w-full text-left overflow-hidden"
            >
              <div className="relative w-full aspect-square overflow-hidden bg-surface">
                <Image
                  src={cdnAsset(card.image)}
                  alt={card.title}
                  fill
                  sizes="(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 33vw"
                  className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
                />
              </div>

              <div className="p-6 md:p-8 flex flex-col flex-1 w-full">
                <div className="w-12 h-12 rounded-full border border-[#CFCFCF] flex items-center justify-center text-[28px] font-normal text-black mb-6">
                  {card.number}
                </div>

                <h3 className="text-[24px] font-light text-black leading-snug mb-3">
                  {card.title}
                </h3>

                <p className="text-[16px] text-black/80 leading-relaxed mb-6">
                  {card.description}
                </p>

                <div className="mt-auto">
                  <span className="inline-flex flex-col items-start w-fit">
                    <span className="secondary-button-row">
                      <span>Explore Strategy</span>
                      <DiagonalArrow />
                    </span>
                    <span className="secondary-button-underline mt-2" aria-hidden="true">
                      <span className="secondary-button-dot" />
                      <span className="secondary-button-track">
                        <span className="secondary-button-line" />
                      </span>
                    </span>
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

export default ThinkingArticlesGridSection
