import React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { cdnAsset } from '@/lib/cdn'

export interface FrostedBannerCtaSectionProps {
  titleLines: string[]
  description: string
  ctaLabel?: string
  ctaHref?: string
  imageSrc?: string
  imageAlt?: string
  ariaLabel?: string
}

export const FrostedBannerCtaSection: React.FC<FrostedBannerCtaSectionProps> = ({
  titleLines,
  description,
  ctaLabel = 'Lets connect',
  ctaHref = '#contact',
  imageSrc = cdnAsset('/images/Home_Banner.webp'),
  imageAlt = 'Banner background',
  ariaLabel = 'Call to action',
}) => {
  return (
    <section
      className="relative w-full pt-[140px] pb-[140px] px-4 sm:px-6 overflow-hidden"
      aria-label={ariaLabel}
    >
      {/* Full-width background image */}
      <Image
        src={imageSrc}
        alt={imageAlt}
        fill
        sizes="100vw"
        className="object-cover object-center"
      />

      {/* Frosted 1400px card */}
      <div className="relative z-10 w-full max-w-[1400px] mx-auto bg-white/80 backdrop-blur-md border border-teal/40 rounded-md px-6 py-10 sm:px-12 sm:py-14 lg:px-16 lg:py-20 shadow-[0_24px_60px_rgba(0,0,0,0.12)]">
        <h2 className="heading-lemon !font-extrabold text-black !text-[clamp(42px,9vw,150px)] !leading-[0.75] uppercase">
          {titleLines.map((line, idx) => (
            <span
              key={idx}
              className={`block ${
                idx === 1 ? 'lg:pl-[10%]' : idx === 2 ? 'lg:pl-[5%]' : ''
              }`}
            >
              {line}
            </span>
          ))}
        </h2>

        <div className="mt-10 md:mt-14 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <p className="text-[16px] text-black/80 leading-relaxed max-w-2xl">{description}</p>

          <div className="shrink-0 self-start lg:self-end">
            <Link href={ctaHref} className="banner-button !text-black !bg-transparent">
              <span>{ctaLabel}</span>
              <svg
                width="16"
                height="16"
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
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

export default FrostedBannerCtaSection
