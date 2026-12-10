import React from 'react'
import Link from 'next/link'
import DownIndicator from '@/components/ui/DownIndicator'

const SOLUTION_CARDS = [
  {
    number: '01',
    title: (
      <>
        Launch a
        <br />
        brand
      </>
    ),
    description: 'A strong beginning starts with a clear choice.',
    href: '/solutions/launch-a-brand',
  },
  {
    number: '02',
    title: (
      <>
        Reinvent
        <br />
        a brand
      </>
    ),
    description: 'Change what needs changing. Keep what people love.',
    href: '/solutions/reinvent-a-brand',
  },
  {
    number: '03',
    title: (
      <>
        Launch a
        <br />
        Product
      </>
    ),
    description: 'Make a product worth choosing.',
    href: '/solutions/launch-a-product',
  },
  {
    number: '04',
    title: (
      <>
        Expand a
        <br />
        product range
      </>
    ),
    description: 'More products. One recognizable brand.',
    href: '/solutions/expand-a-product-range',
  },
  {
    number: '05',
    title: (
      <>
        Enter a new
        <br />
        market
      </>
    ),
    description: 'Belong somewhere new without losing yourself.',
    href: '/solutions/enter-a-new-market',
  },
  {
    number: '06',
    title: (
      <>
        Build a digital
        <br />
        presence
      </>
    ),
    description: 'A great-looking website should do something.',
    href: '/solutions/build-a-digital-presence',
  },
  {
    number: '07',
    title: (
      <>
        Grow my
        <br />
        brand
      </>
    ),
    description: 'Make every expression add up.',
    href: '/solutions/grow-my-brand',
  },
  {
    number: '08',
    title: (
      <>
        Automate customer
        <br />
        engagement
      </>
    ),
    description: 'Make the right response easier.',
    href: '/solutions/automate-customer-engagement',
  },
]

export const SolutionsGridSection: React.FC = () => {
  return (
    <section className="w-full bg-white pt-[40px] pb-[80px]" aria-label="Solutions">
      <div className="wrap flex flex-col items-center">
        <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 md:gap-6">
          {SOLUTION_CARDS.map((card) => (
            <Link
              key={card.number}
              href={card.href}
              className="secondary-button group !bg-[#F9F9F9] rounded-md !px-7 !py-14 md:!px-8 md:!py-16 flex flex-col justify-between items-start text-left !w-full"
            >
              <div className="w-full">
                <span className="block text-[16px] font-normal text-black mb-6">
                  {card.number}
                </span>
                <h3 className="text-[24px] font-medium text-black leading-snug mb-4 min-h-[66px] line-clamp-2 group-hover:text-[var(--coral)] transition-colors">
                  {card.title}
                </h3>
                <p className="txt text-black/80 mb-6">
                  {card.description}
                </p>
              </div>

              <span className="secondary-button-underline !w-full" aria-hidden="true">
                <span className="secondary-button-dot" />
                <span className="secondary-button-track">
                  <span className="secondary-button-line" />
                </span>
              </span>
            </Link>
          ))}
        </div>

        <DownIndicator className="mt-14 md:mt-16" />
      </div>
    </section>
  )
}

export default SolutionsGridSection
