import React from 'react'
import SecondaryButton from '@/components/ui/SecondaryButton'
import DownIndicator from '@/components/ui/DownIndicator'

export interface SafeguardItem {
  label: string
  href?: string
}

export interface AiNativeSafeguardsSectionProps {
  title?: React.ReactNode
  items: SafeguardItem[]
  showTopDownIndicator?: boolean
  ariaLabel?: string
}

export const AiNativeSafeguardsSection: React.FC<AiNativeSafeguardsSectionProps> = ({
  title = (
    <>
      Production
      <br />
      safeguards
    </>
  ),
  items,
  showTopDownIndicator = true,
  ariaLabel = 'Production safeguards',
}) => {
  return (
    <section className="w-full bg-white pt-[60px] pb-[80px]" aria-label={ariaLabel}>
      <div className="wrap flex flex-col items-center">
        {showTopDownIndicator && <DownIndicator className="mb-14 md:mb-16" />}

        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-4">
            <h2 className="d1 text-black">{title}</h2>
          </div>

          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-10 md:gap-y-12">
            {items.map((item) => (
              <div key={item.label}>
                <SecondaryButton href={item.href || '#contact'} className="!text-[18px] !font-medium">
                  {item.label}
                </SecondaryButton>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export default AiNativeSafeguardsSection
