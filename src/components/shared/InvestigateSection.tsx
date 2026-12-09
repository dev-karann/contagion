import React from 'react'
import DownIndicator from '@/components/ui/DownIndicator'
import PrimaryButton from '@/components/ui/PrimaryButton'

export interface InvestigateSectionProps {
  eyebrow?: string
  lead: React.ReactNode
  leadClassName?: string
  body: string
  ctaLabel?: string
  ctaHref?: string
  showDownIndicator?: boolean
  className?: string
  ariaLabel?: string
}

export const InvestigateSection: React.FC<InvestigateSectionProps> = ({
  eyebrow = 'WHAT WE INVESTIGATE',
  lead,
  leadClassName = 'text-[22px] md:text-[26px] font-light text-black leading-snug',
  body,
  ctaLabel = 'Lets connect',
  ctaHref = '#contact',
  showDownIndicator = true,
  className = '',
  ariaLabel = 'What we investigate',
}) => {
  return (
    <section
      className={`w-full bg-white pt-[100px] pb-[100px] ${className}`.trim()}
      aria-label={ariaLabel}
    >
      <div className="wrap">
        {showDownIndicator && (
          <div className="mb-14 md:mb-20 flex justify-center">
            <DownIndicator />
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-start">
          <div className="lg:col-span-5">
            <p className="spread flex items-center gap-3 text-black">
              <span
                className="inline-block h-1.5 w-1.5 rounded-full bg-black shrink-0"
                aria-hidden="true"
              />
              <span>{eyebrow}</span>
            </p>
          </div>

          <div className="lg:col-span-7 space-y-6">
            <p className={leadClassName}>
              {lead}
            </p>

            <p className="text-[15px] md:text-[16px] text-black leading-relaxed max-w-2xl">
              {body}
            </p>

            {ctaLabel && (
              <div className="pt-2">
                <PrimaryButton href={ctaHref} showLeftChevrons={false}>
                  {ctaLabel}
                </PrimaryButton>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

export default InvestigateSection
