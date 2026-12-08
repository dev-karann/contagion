import React from 'react'
import PrimaryButton from '@/components/ui/PrimaryButton'

export interface IndustryDeliverablesSectionProps {
  title?: string
  items: string[]
  ctaLabel?: string
  ctaHref?: string
}

export const IndustryDeliverablesSection: React.FC<IndustryDeliverablesSectionProps> = ({
  title = 'What we deliver',
  items,
  ctaLabel = 'Lets connect',
  ctaHref = '#contact',
}) => {
  return (
    <section className="w-full bg-white pt-[60px] pb-[80px]" aria-label={title}>
      <div className="wrap flex flex-col items-center text-center">
        <h2 className="d1 text-black mb-10">{title}</h2>

        <div className="flex flex-wrap justify-center gap-3 md:gap-4 max-w-4xl mb-12">
          {items.map((item) => (
            <div
              key={item}
              className="bg-surface px-7 py-4 text-[16px] md:text-[18px] text-black font-normal"
            >
              {item}
            </div>
          ))}
        </div>

        <PrimaryButton href={ctaHref}>{ctaLabel}</PrimaryButton>
      </div>
    </section>
  )
}

export default IndustryDeliverablesSection
