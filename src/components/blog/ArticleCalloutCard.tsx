import React from 'react'
import Image from 'next/image'
import Button from '@/components/ui/Button'

export interface ArticleCalloutCardProps {
  variant?: 'white' | 'navy'
  overline: string
  title: string
  description: React.ReactNode
  ctaText: string
  ctaHref: string
  imageSrc?: string
  imageAlt?: string
  ariaLabel?: string
  className?: string
}

export const ArticleCalloutCard: React.FC<ArticleCalloutCardProps> = ({
  variant = 'white',
  overline,
  title,
  description,
  ctaText,
  ctaHref,
  imageSrc,
  imageAlt,
  ariaLabel,
  className = '',
}) => {
  const isNavy = variant === 'navy'
  const normalizedImageSrc = imageSrc
    ? imageSrc.startsWith('/') || imageSrc.startsWith('http')
      ? imageSrc
      : `/images/${imageSrc}`
    : undefined

  return (
    <aside
      aria-label={ariaLabel || title}
      className={`card ${isNavy ? 'navy' : ''} not-prose my-8 grid gap-0 overflow-hidden ${
        normalizedImageSrc ? 'sm:grid-cols-[minmax(0,1fr)_190px]' : ''
      } ${className}`.trim()}
    >
      <div className="flex flex-col gap-3 p-6 sm:p-7">
        <span
          className={`font-mono text-[13px] uppercase tracking-[0.1em] ${
            isNavy ? 'text-[#b9c6de]' : 'text-fg-2'
          }`}
        >
          {overline}
        </span>
        <p
          className={`text-[22px] font-semibold leading-[1.15] tracking-[-0.03em] ${
            isNavy ? 'text-white' : 'text-ink'
          }`}
        >
          {title}
        </p>
        <p
          className={`text-[16px] leading-[1.5] ${
            isNavy ? 'text-[#d7dcef]' : 'text-fg-2'
          }`}
        >
          {description}
        </p>
        <Button
          href={ctaHref}
          variant="primary"
          className="mt-1 w-full justify-center sm:w-auto sm:self-start"
        >
          {ctaText}
        </Button>
      </div>

      {normalizedImageSrc && (
        <div className="relative hidden min-h-[220px] sm:block">
          <Image
            alt={imageAlt || title}
            src={normalizedImageSrc}
            fill
            sizes="200px"
            className="object-cover object-[50%_25%]"
          />
        </div>
      )}
    </aside>
  )
}

export default ArticleCalloutCard
