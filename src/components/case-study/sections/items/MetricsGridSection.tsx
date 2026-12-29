import React from 'react'
import { ArticleStatCard } from '@/components/blog'

interface MetricItem {
  value?: string
  label?: string
  subtext?: string
  trendBadge?: string
}

interface MetricsGridSectionProps {
  data: Record<string, unknown>
}

export const MetricsGridSection: React.FC<MetricsGridSectionProps> = ({ data }) => {
  const eyebrow = typeof data.eyebrow === 'string' ? data.eyebrow.trim() : ''
  const heading = typeof data.heading === 'string' ? data.heading.trim() : ''
  const disclaimer = typeof data.disclaimer === 'string' ? data.disclaimer.trim() : ''
  const items = Array.isArray(data.items) ? (data.items as MetricItem[]) : []

  if (items.length === 0) return null

  return (
    <section
      data-nav-theme="light"
      className="w-full bg-[var(--bg)] py-16 md:py-20"
      aria-label={heading || 'Metrics and results'}
    >
      <div className="wrap space-y-8">
        {(eyebrow || heading) && (
          <div className="space-y-2">
            {eyebrow && (
              <p className="text-xs font-mono uppercase tracking-wider text-[var(--fg-3)]">
                {eyebrow}
              </p>
            )}
            {heading && (
              <h2 className="text-[26px] md:text-[34px] font-medium text-black leading-tight">
                {heading}
              </h2>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((item, idx) => (
            <ArticleStatCard
              key={idx}
              value={item.value || '0'}
              label={item.label || ''}
              subtext={item.subtext || undefined}
              trendBadge={item.trendBadge || undefined}
              variant="white"
            />
          ))}
        </div>

        {disclaimer && (
          <p className="text-xs font-mono text-[var(--fg-3)] max-w-2xl leading-relaxed">
            {disclaimer}
          </p>
        )}
      </div>
    </section>
  )
}

export default MetricsGridSection
