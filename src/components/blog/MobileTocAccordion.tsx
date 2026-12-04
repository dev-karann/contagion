'use client'

import React from 'react'
import type { TocItem } from './BlogLeftSidebar'

export interface MobileTocAccordionProps {
  items: TocItem[]
  className?: string
}

export const MobileTocAccordion: React.FC<MobileTocAccordionProps> = ({
  items,
  className = '',
}) => {
  if (!items || items.length === 0) return null

  return (
    <details
      className={`rounded-[18px] border border-[var(--line-2)] bg-white/70 lg:hidden group ${className}`.trim()}
    >
      <summary className="flex min-h-[52px] cursor-pointer list-none items-center justify-between px-5 text-[16px] font-semibold text-ink select-none">
        <span>On this page</span>
        <span
          aria-hidden="true"
          className="text-xl font-light text-fg-3 group-open:rotate-45 transition-transform duration-150"
        >
          +
        </span>
      </summary>
      <ol className="flex flex-col gap-1 px-5 pb-4 border-t border-[var(--line-2)]/40 pt-2">
        {items.map((item, idx) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              className="block py-2 text-[15px] sm:text-[16px] text-fg-2 hover:text-ink transition-colors"
            >
              {idx + 1}. {item.title}
            </a>
          </li>
        ))}
      </ol>
    </details>
  )
}

export default MobileTocAccordion
