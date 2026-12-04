'use client'

import React from 'react'
import Image from 'next/image'
import { cdnAsset } from '@/lib/cdn'

export interface ReviewCardProps extends React.HTMLAttributes<HTMLLIElement> {
  /**
   * The testimonial quotation text
   */
  quote: string
  /**
   * Name of the alumnus / reviewer
   */
  author: string
  /**
   * Role or batch (e.g. "UI/UX alumni")
   */
  role: string
  /**
   * Review platform / source (default: "Google")
   */
  source?: string
  /**
   * Avatar circular image path
   */
  avatar?: string
  /**
   * Optional avatar alt text
   */
  avatarAlt?: string
  /**
   * Optional click handler when card is clicked to feature it
   */
  onClick?: () => void
  /**
   * Custom className
   */
  className?: string
}

export const ReviewCard: React.FC<ReviewCardProps> = ({
  quote,
  author,
  role,
  source = 'Google',
  avatar,
  avatarAlt,
  onClick,
  className = '',
  ...restProps
}) => {
  const cleanQuote = quote.replace(/^["“”]|["“”]$/g, '')

  const content = (
    <>
      {/* Circular Avatar */}
      <div className="relative h-14 w-14 sm:h-16 sm:w-16 md:h-[68px] md:w-[68px] shrink-0 overflow-hidden rounded-full border border-[var(--line-2)] bg-[#e8ecf2]">
        {avatar ? (
          <Image
            src={cdnAsset(avatar)}
            alt={avatarAlt || author}
            fill
            sizes="68px"
            className="object-cover object-top transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="h-full w-full bg-[#d9d9d9]" aria-hidden="true" />
        )}
      </div>

      {/* Quote & Author Info */}
      <div className="flex flex-col justify-center gap-1 sm:gap-1.5 min-w-0 flex-1">
        <blockquote className="text-[14.5px] sm:text-[15.5px] font-normal leading-snug tracking-[-0.01em] text-ink line-clamp-2">
          &ldquo;{cleanQuote}&rdquo;
        </blockquote>
        <span className="font-mono text-2xs sm:text-[11px] uppercase tracking-[0.08em] sm:tracking-[0.1em] text-fg-3">
          {author} · {role}{source ? ` · ${source}` : ''}
        </span>
      </div>
    </>
  )

  const cardClasses = `card review-card-btn group flex w-full items-center gap-4 sm:gap-5 rounded-[22px] sm:rounded-[24px] border border-[var(--line-2)] bg-white p-4 sm:p-5 text-left transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:shadow-md hover:border-[var(--line)] !outline-none focus:!outline-none focus-visible:!outline-none active:!outline-none focus:ring-0 focus-visible:ring-0 active:border-[var(--line-2)] focus:border-[var(--line-2)] active:scale-[0.99] cursor-pointer select-none ${className}`.trim()

  return (
    <li className="list-none w-full" {...restProps}>
      {onClick ? (
        <button
          type="button"
          onClick={onClick}
          className={cardClasses}
          style={{
            outline: 'none',
            border: '1px solid var(--line-2)',
            WebkitTapHighlightColor: 'transparent',
          }}
          aria-label={`Feature review by ${author}`}
        >
          {content}
        </button>
      ) : (
        <div className={cardClasses}>
          {content}
        </div>
      )}
    </li>
  )
}

export default ReviewCard
