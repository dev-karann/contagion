import React from 'react'
import Image from 'next/image'
import Link from 'next/link'

export interface HeroBannerProps {
  imageSrc: string
  mobileImageSrc?: string
  imageAlt: string
  eyebrow?: string
  subtitle?: string
  title: React.ReactNode
  ctaLabel?: string
  ctaHref?: string
  ctaPosition?: 'bottom-right' | 'below-title'
  priority?: boolean
  className?: string
}

export const HeroBanner: React.FC<HeroBannerProps> = ({
  imageSrc,
  mobileImageSrc,
  imageAlt,
  eyebrow,
  subtitle,
  title,
  ctaLabel,
  ctaHref,
  ctaPosition = 'bottom-right',
  priority = true,
  className = '',
}) => {
  return (
    <section
      data-nav-theme="dark"
      className={`relative w-full min-h-[85vh] md:min-h-screen overflow-hidden flex items-end ${className}`.trim()}
    >
      <Image
        src={imageSrc}
        alt={imageAlt}
        fill
        priority={priority}
        sizes="100vw"
        className={`object-cover object-center ${mobileImageSrc ? 'hidden lg:block' : ''}`.trim()}
      />
      {mobileImageSrc && (
        <Image
          src={mobileImageSrc}
          alt={imageAlt}
          fill
          priority={priority}
          sizes="100vw"
          className="object-cover object-center lg:hidden"
        />
      )}
      <div className="relative z-10 wrap pb-[50px] lg:pb-[100px] pt-36">
        {eyebrow && (
          <p className="flex items-start gap-2.5 text-[clamp(16px,1.25vw,18px)] font-normal uppercase text-white mb-3">
            <span
              className="inline-block h-1.5 w-1.5 rounded-full bg-white shrink-0 mt-[0.45em]"
              aria-hidden="true"
            />
            <span>{eyebrow}</span>
          </p>
        )}

        {subtitle && (
          <p className="text-[clamp(18px,2.5vw,32px)] font-light text-white leading-snug mb-3">
            {subtitle}
          </p>
        )}

        <div
          className={`flex flex-col ${
            ctaPosition === 'below-title'
              ? 'items-start gap-8'
              : 'lg:flex-row lg:items-end justify-between gap-6'
          }`}
        >
          <h1 className="heading-lemon !font-extrabold text-white">{title}</h1>

          {ctaLabel && ctaHref && (
            <div
              className={`shrink-0 self-start ${
                ctaPosition === 'below-title' ? '' : 'pb-3 lg:self-end'
              }`}
            >
              <Link href={ctaHref} className="banner-button">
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
          )}
        </div>
      </div>
    </section>
  )
}

export default HeroBanner
