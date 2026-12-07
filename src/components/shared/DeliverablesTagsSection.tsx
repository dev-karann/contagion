import React from 'react'
import PrimaryButton from '@/components/ui/PrimaryButton'

export interface DeliverablesTagsSectionProps {
  title?: string
  rows: string[][]
  ctaLabel?: string
  ctaHref?: string
  className?: string
  ariaLabel?: string
}

export const DeliverablesTagsSection: React.FC<DeliverablesTagsSectionProps> = ({
  title = 'What we deliver',
  rows,
  ctaLabel,
  ctaHref = '#contact',
  className = '',
  ariaLabel = 'What we deliver',
}) => {
  return (
    <section
      className={`w-full bg-white pt-[60px] pb-[100px] ${className}`.trim()}
      aria-label={ariaLabel}
    >
      <div className="wrap flex flex-col items-center text-center">
        <h2 className="d1 !font-medium text-black mb-10 md:mb-12">{title}</h2>

        <div className="flex flex-col items-center gap-y-2 md:gap-y-2.5">
          {rows.map((row, idx) => (
            <div
              key={idx}
              className="flex flex-wrap items-center justify-center gap-y-2 gap-x-3 md:gap-y-2.5 md:gap-x-4"
            >
              {row.map((label) => (
                <span
                  key={label}
                  className="bg-[#F6F6F6] text-black text-[20px] font-normal px-5 py-[15px] rounded-[4px]"
                >
                  {label}
                </span>
              ))}
            </div>
          ))}
        </div>

        {ctaLabel && (
          <div className="mt-12 md:mt-14">
            <PrimaryButton href={ctaHref}>{ctaLabel}</PrimaryButton>
          </div>
        )}
      </div>
    </section>
  )
}

export default DeliverablesTagsSection
