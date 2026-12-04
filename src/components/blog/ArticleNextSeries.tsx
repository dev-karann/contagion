import React from 'react'
import Link from 'next/link'

export interface ArticleNextSeriesProps {
  id?: string
  title?: string
  items: string[]
  programmeText?: string
  programmeHref?: string
  className?: string
}

export const ArticleNextSeries: React.FC<ArticleNextSeriesProps> = ({
  id,
  title = 'Coming next in this series',
  items,
  programmeText = 'AI Product Design and Agentic AI programme',
  programmeHref = '/ai-programme',
  className = '',
}) => {
  return (
    <div
      id={id}
      className={`flex flex-col gap-3 border-t border-[var(--line-2)] pt-6 scroll-mt-28 ${className}`.trim()}
    >
      <p className="font-mono text-[13px] uppercase tracking-[0.1em] text-fg-3">{title}</p>
      <ul className="grid gap-2 text-[17px] text-ink">
        {items.map((item, index) => (
          <li key={index}>{item}</li>
        ))}
      </ul>
      <p className="text-[16px] text-fg-2">
        All of these are covered in depth in the{' '}
        <Link className="text-ink underline underline-offset-[3px]" href={programmeHref}>
          {programmeText}
        </Link>
        .
      </p>
    </div>
  )
}

export default ArticleNextSeries
