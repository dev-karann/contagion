import React from 'react'
import DownIndicator from '@/components/ui/DownIndicator'

export interface ArticlePointItem {
  number: string
  title: React.ReactNode
  description: string
}

export interface ThinkingArticlePointsSectionProps {
  items: ArticlePointItem[]
  showDownIndicator?: boolean
  className?: string
  ariaLabel?: string
}

export const ThinkingArticlePointsSection: React.FC<ThinkingArticlePointsSectionProps> = ({
  items,
  showDownIndicator = false,
  className = '',
  ariaLabel = 'Article points',
}) => {
  return (
    <section
      className={`w-full bg-white py-[60px] md:py-[90px] ${className}`.trim()}
      aria-label={ariaLabel}
    >
      <div className="wrap">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 lg:gap-x-16 gap-y-12 items-stretch">
          {items.map((item) => (
            <article
              key={item.number}
              className="flex flex-col justify-between border-b border-[#ABB8C3] pb-8 h-full"
            >
              <div>
                <div className="flex items-center gap-3 text-[18px] tracking-[0.2em] text-[#636363] mb-6">
                  <span>{item.number}</span>
                  <span className="inline-block w-6 h-[1px] bg-[#636363]" aria-hidden="true" />
                </div>

                <h2 className="text-[26px] md:text-[32px] font-medium text-black leading-tight mb-4">
                  {item.title}
                </h2>

                <p className="txt">{item.description}</p>
              </div>
            </article>
          ))}
        </div>

        {showDownIndicator && (
          <div className="mt-14 md:mt-16 flex justify-center">
            <DownIndicator />
          </div>
        )}
      </div>
    </section>
  )
}

export default ThinkingArticlePointsSection
