'use client'

import React from 'react'
import Image from 'next/image'
import AnswerCard from '@/components/ui/AnswerCard'
import { cdnAsset } from '@/lib/cdn'

export interface ArticleAuthor {
  name?: string
  byline?: string
  avatarText?: string
  avatarImage?: string
}

export interface ArticleFeaturedImage {
  src: string
  alt?: string
  width?: number
  height?: number
}

export interface ArticleHeroProps {
  category?: string
  readTime?: string
  updatedDate?: string
  title: string
  inShortLabel?: string
  inShortText?: React.ReactNode
  author?: ArticleAuthor
  featuredImage?: ArticleFeaturedImage
  className?: string
  isTitleEditable?: boolean
  onTitleChange?: (newTitle: string) => void
}

export const ArticleHero: React.FC<ArticleHeroProps> = ({
  category,
  readTime,
  updatedDate,
  title,
  inShortLabel,
  inShortText,
  author,
  featuredImage,
  className = '',
  isTitleEditable = false,
  onTitleChange,
}) => {
  return (
    <div className={`flex flex-col gap-4 sm:gap-5 ${className}`.trim()}>
      {/* 1. Category Tag at the Top (Subtle Capsule) */}
      {category && (
        <div className="-mb-1">
          <span className="inline-flex items-center rounded-full border border-[var(--line-2)]/40 bg-white/60 px-2.5 py-0.5 font-mono text-[11px] font-normal uppercase tracking-[0.1em] text-fg-3">
            {category}
          </span>
        </div>
      )}

      {/* 2. Headline: max 48px font size */}
      {isTitleEditable ? (
        <h1
          contentEditable
          suppressContentEditableWarning
          onBlur={(e) => onTitleChange?.(e.currentTarget.innerText)}
          className="text-[clamp(30px,4vw,48px)] font-bold tracking-tight text-ink leading-[1.14] transition-colors hover:bg-amber-50/60 focus:bg-amber-50/80 focus:outline-none focus:ring-2 focus:ring-yellow rounded px-1.5 -mx-1.5 cursor-text"
        >
          {title}
        </h1>
      ) : (
        <h1 className="text-[clamp(30px,4vw,48px)] font-bold tracking-tight text-ink leading-[1.14] transition-colors">
          {title}
        </h1>
      )}

      {/* 3. Refined Editorial Author & Date Meta Row */}
      <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 text-[13.5px]">
        {author && (
          <div className="flex items-center gap-2.5">
            {author.avatarImage ? (
              <div className="relative h-8 w-8 shrink-0 rounded-full overflow-hidden shadow-2xs border border-[var(--ink)]/10">
                <Image
                  src={author.avatarImage}
                  alt={author.name || 'Author'}
                  fill
                  sizes="32px"
                  className="object-cover object-center"
                />
              </div>
            ) : (
              <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[var(--yellow)] font-mono text-[13px] font-bold text-ink shadow-2xs border border-[var(--ink)]/10">
                {author.avatarText || 'J'}
              </div>
            )}
            <span className="font-semibold text-ink text-[14px]">
              {author.name || 'Juily Gite'}
            </span>
          </div>
        )}
        {updatedDate && (
          <>
            <span className="text-fg-3/60 font-bold select-none text-[14px]" aria-hidden="true">
              ·
            </span>
            <span className="text-fg-3 text-[13px]">
              {updatedDate.toLowerCase().startsWith('updated')
                ? updatedDate
                : `Updated ${updatedDate}`}
            </span>
          </>
        )}
        {readTime && (
          <>
            <span className="text-fg-3/60 font-bold select-none text-[14px]" aria-hidden="true">
              ·
            </span>
            <span className="text-fg-3 text-[13px] font-mono tracking-wide">
              {readTime}
            </span>
          </>
        )}
      </div>

      {/* 4. Featured Blog Image above In-Short Component */}
      {featuredImage && (
        <div className="mt-1 relative w-full aspect-[16/9] sm:aspect-[2/1] overflow-hidden rounded-[20px] sm:rounded-[24px] border border-[var(--line-2)]/40 bg-white/50 shadow-xs">
          <Image
            src={cdnAsset(featuredImage.src)}
            alt={featuredImage.alt || title}
            fill
            className="object-cover"
            priority
            sizes="(max-width: 768px) 100vw, 780px"
          />
        </div>
      )}

      {/* 5. In-Short Answer Box (Optional, when provided and not a placeholder) */}
      {inShortText &&
        (typeof inShortText !== 'string' ||
          (inShortText.trim().length >= 30 && !/^summary\s+of\b/i.test(inShortText.trim()))) && (
          <AnswerCard label={inShortLabel || `In short · ${title}`} className="mt-1">
            {inShortText}
          </AnswerCard>
        )}
    </div>
  )
}

export default ArticleHero
