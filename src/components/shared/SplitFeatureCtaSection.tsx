import React from 'react'
import Image from 'next/image'
import DownIndicator from '@/components/ui/DownIndicator'
import PrimaryButton from '@/components/ui/PrimaryButton'

export interface SplitFeatureCtaSectionProps {
  imageSrc: string
  imageAlt: string
  imagePosition?: 'left' | 'right'
  eyebrow?: string
  title: React.ReactNode
  description: string
  secondaryDescription?: string
  downIndicatorPosition?: 'top' | 'bottom' | 'none'
  ctaTitle?: React.ReactNode
  ctaSubtitle?: string
  ctaLabel?: string
  ctaHref?: string
  className?: string
  ariaLabel?: string
}

export const SplitFeatureCtaSection: React.FC<SplitFeatureCtaSectionProps> = ({
  imageSrc,
  imageAlt,
  imagePosition = 'left',
  eyebrow,
  title,
  description,
  secondaryDescription,
  downIndicatorPosition = 'bottom',
  ctaTitle,
  ctaSubtitle,
  ctaLabel,
  ctaHref,
  className = '',
  ariaLabel = 'Feature highlight',
}) => {
  return (
    <section
      className={`w-full bg-white pt-[100px] pb-[100px] ${className}`.trim()}
      aria-label={ariaLabel}
    >
      <div className="wrap flex flex-col items-center">
        {downIndicatorPosition === 'top' && (
          <div className="mb-14 md:mb-20">
            <DownIndicator />
          </div>
        )}

        {/* Split Feature Card */}
        <div className="w-full grid grid-cols-1 lg:grid-cols-2 bg-[#FAFAFA] rounded-md shadow-[0_18px_48px_rgba(0,0,0,0.08)] overflow-hidden">
          <div
            className={`relative w-full aspect-square ${
              imagePosition === 'right' ? 'lg:order-2' : ''
            }`}
          >
            <Image
              src={imageSrc}
              alt={imageAlt}
              fill
              sizes="(max-width: 1023px) 100vw, 50vw"
              className="object-cover object-center"
            />
          </div>

          <div
            className={`flex flex-col justify-center p-8 sm:p-12 lg:p-16 ${
              imagePosition === 'right' ? 'lg:order-1' : ''
            }`}
          >
            {eyebrow && (
              <p className="flex items-start gap-2.5 text-[16px] uppercase text-[var(--muted-dark)] mb-5">
                <span
                  className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--muted-dark)] shrink-0 mt-[0.5em]"
                  aria-hidden="true"
                />
                <span>{eyebrow}</span>
              </p>
            )}

            <h2 className="text-[28px] md:text-[34px] font-medium text-black leading-[1.15] mb-4">
              {title}
            </h2>

            <p className="text-[16px] text-black/80 leading-relaxed">{description}</p>

            {secondaryDescription && (
              <p className="text-[14px] text-black/75 leading-relaxed mt-4">
                {secondaryDescription}
              </p>
            )}
          </div>
        </div>

        {/* Down Indicator */}
        {downIndicatorPosition === 'bottom' && (
          <div className="my-[100px]">
            <DownIndicator />
          </div>
        )}

        {/* Bottom CTA Block */}
        {(ctaTitle || ctaLabel) && (
          <div className="flex flex-col items-center text-center space-y-5">
            {ctaTitle && <h2 className="d1 text-black">{ctaTitle}</h2>}

            {ctaSubtitle && <p className="txt max-w-lg">{ctaSubtitle}</p>}

            {ctaLabel && ctaHref && (
              <div className="pt-3">
                <PrimaryButton href={ctaHref}>{ctaLabel}</PrimaryButton>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  )
}

export default SplitFeatureCtaSection
