import React from 'react'
import { ArticleQuoteCard } from '@/components/blog'
import { cdnAsset } from '@/lib/cdn'

interface QuoteCalloutSectionProps {
  data: Record<string, unknown>
}

export const QuoteCalloutSection: React.FC<QuoteCalloutSectionProps> = ({ data }) => {
  const quote = typeof data.quote === 'string' ? data.quote.trim() : ''
  const authorName = typeof data.authorName === 'string' ? data.authorName.trim() : ''
  const authorRole = typeof data.authorRole === 'string' ? data.authorRole.trim() : ''
  const company = typeof data.company === 'string' ? data.company.trim() : ''
  const rawAvatar = typeof data.avatarSrc === 'string' ? data.avatarSrc.trim() : ''

  if (!quote) return null

  return (
    <section data-nav-theme="light" className="w-full bg-white py-12 md:py-16">
      <div className="wrap max-w-4xl">
        <ArticleQuoteCard
          quote={quote}
          authorName={authorName || undefined}
          authorRole={authorRole || undefined}
          company={company || undefined}
          avatarSrc={rawAvatar ? cdnAsset(rawAvatar) : undefined}
        />
      </div>
    </section>
  )
}

export default QuoteCalloutSection
