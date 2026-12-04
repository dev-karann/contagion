import React from 'react'

export interface ArticleTakeawaysProps {
  id?: string
  title?: string
  items: (string | React.ReactNode)[]
  className?: string
}

export const ArticleTakeaways: React.FC<ArticleTakeawaysProps> = ({
  id,
  title = 'Key takeaways',
  items,
  className = '',
}) => {
  return (
    <div
      id={id}
      className={`takeaways glass rounded-[24px] p-6 sm:p-7 scroll-mt-28 ${className}`.trim()}
    >
      <p className="font-mono text-[13px] uppercase tracking-[0.1em] text-fg-3">{title}</p>
      <ul className="mt-3 grid gap-2 text-[17px] leading-[1.5] text-ink">
        {items.map((item, index) => (
          <li key={index}>• {item}</li>
        ))}
      </ul>
    </div>
  )
}

export default ArticleTakeaways
