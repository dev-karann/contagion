'use client'

import React, { useState } from 'react'
import Link from 'next/link'

export interface ArticleFaqItem {
  id?: string | number
  question: string
  answer: React.ReactNode
}

export interface ArticleFaqSectionProps {
  title?: string
  id?: string
  items: ArticleFaqItem[]
  footerText?: React.ReactNode
  defaultOpenIndex?: number | number[] | null
  allowMultiple?: boolean
  className?: string
  isTitleEditable?: boolean
  onTitleChange?: (newTitle: string) => void
}

export const ArticleFaqSection: React.FC<ArticleFaqSectionProps> = ({
  title = 'Questions about agentic AI',
  id = 'faqs',
  items,
  footerText,
  defaultOpenIndex = 0,
  allowMultiple = false,
  className = '',
  isTitleEditable = false,
  onTitleChange,
}) => {
  const [openIndices, setOpenIndices] = useState<number[]>(() => {
    if (defaultOpenIndex === null || defaultOpenIndex === undefined) return []
    if (Array.isArray(defaultOpenIndex)) return defaultOpenIndex
    return [defaultOpenIndex]
  })

  const handleToggle = (index: number) => {
    let next: number[]
    if (allowMultiple) {
      next = openIndices.includes(index)
        ? openIndices.filter((i) => i !== index)
        : [...openIndices, index]
    } else {
      next = openIndices.includes(index) ? [] : [index]
    }
    setOpenIndices(next)
  }

  return (
    <section
      aria-labelledby={id}
      className={`flex flex-col gap-3 pt-4 ${className}`.trim()}
    >
      {isTitleEditable ? (
        <h2
          id={id}
          contentEditable
          suppressContentEditableWarning
          onBlur={(e) => onTitleChange?.(e.currentTarget.innerText.trim())}
          className="text-[clamp(24px,2.2vw,30px)] font-medium tracking-tight text-ink scroll-mt-28 transition-colors hover:bg-amber-50/60 focus:bg-amber-50/80 focus:outline-none border border-transparent focus:border-yellow rounded px-1.5 -mx-1.5 cursor-text"
          title="Click to edit FAQ title directly"
        >
          {title}
        </h2>
      ) : (
        <h2
          id={id}
          className="text-[clamp(24px,2.2vw,30px)] font-medium tracking-tight text-ink scroll-mt-28"
        >
          {title}
        </h2>
      )}

      {/* Editorial Accordion List: subtle, aligned with blog reading typography */}
      <div className="w-full border-t border-[var(--line-2)]/30 mt-1">
        {items.map((item, index) => {
          const isOpen = openIndices.includes(index)
          const itemId = item.id ? String(item.id) : `faq-item-${index}`
          const headerId = item.id ? `${item.id}-header` : `faq-header-${index}`
          const panelId = item.id ? `${item.id}-panel` : `faq-panel-${index}`

          return (
            <div
              key={itemId}
              data-accordion-item="true"
              className="border-b border-[var(--line-2)]/30 transition-colors"
            >
              <button
                id={headerId}
                type="button"
                onClick={() => handleToggle(index)}
                aria-expanded={isOpen}
                aria-controls={panelId}
                className="flex w-full items-center justify-between gap-4 py-3.5 sm:py-4 text-left cursor-pointer group"
              >
                <span className="text-[16px] sm:text-[16.5px] font-medium leading-snug text-ink transition-colors group-hover:text-blue-link">
                  {item.question}
                </span>
                <span
                  className="flex items-center justify-center shrink-0 w-6 h-6 text-[18px] font-light text-fg-3/80 transition-transform select-none"
                  aria-hidden="true"
                >
                  {isOpen ? '−' : '+'}
                </span>
              </button>

              <div
                id={panelId}
                role="region"
                aria-labelledby={headerId}
                hidden={!isOpen}
                className={`${!isOpen ? 'hidden ' : ''}pb-4 pr-6 text-[15px] sm:text-[15.5px] leading-relaxed text-fg-2 animate-in fade-in duration-150`}
              >
                {typeof item.answer === 'string' ? (
                  <p>{item.answer}</p>
                ) : (
                  item.answer
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Subtle Footer Link */}
      <div className="text-[14.5px] text-fg-3 pt-1">
        {footerText || (
          <p>
            More answers on the{' '}
            <Link
              className="text-ink underline underline-offset-[3px] hover:text-blue-link transition-colors"
              href="/faqs"
            >
              FAQs page
            </Link>{' '}
            and the{' '}
            <Link
              className="text-ink underline underline-offset-[3px] hover:text-blue-link transition-colors"
              href="/fees"
            >
              fees and scholarships page
            </Link>
            .
          </p>
        )}
      </div>
    </section>
  )
}

export default ArticleFaqSection
