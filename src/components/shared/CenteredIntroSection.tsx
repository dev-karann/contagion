import React from 'react'
import PrimaryButton from '@/components/ui/PrimaryButton'

export interface CenteredIntroSectionProps {
  heading?: React.ReactNode
  text: string
  ctaLabel: string
  ctaHref: string
  hideChevronsOnMobile?: boolean
  showChevrons?: boolean
  className?: string
  ariaLabel?: string
}

export const CenteredIntroSection: React.FC<CenteredIntroSectionProps> = ({
  heading,
  text,
  ctaLabel,
  ctaHref,
  hideChevronsOnMobile = false,
  showChevrons = true,
  className = '',
  ariaLabel = 'Introduction',
}) => {
  return (
    <section
      className={`w-full bg-white pt-[100px] pb-[100px] ${className}`.trim()}
      aria-label={ariaLabel}
    >
      <div className="wrap flex flex-col items-center text-center">
        {heading && <h2 className="d1 text-black mb-5">{heading}</h2>}

        <p className="text-[18px] font-light text-black leading-relaxed max-w-3xl mb-8">
          {text}
        </p>

        <PrimaryButton
          href={ctaHref}
          hideChevronsOnMobile={hideChevronsOnMobile}
          showChevrons={showChevrons}
        >
          {ctaLabel}
        </PrimaryButton>
      </div>
    </section>
  )
}

export default CenteredIntroSection
