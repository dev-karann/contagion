import React from 'react'
import type { CaseStudyBlock } from '@/db/schema'
import { BlockRenderer } from '@/components/blocks/BlockRenderer'
import {
  ArticleCalloutCard,
  ArticleQuoteCard,
  ArticleStatCard,
  CustomHtmlRenderer,
} from '@/components/blog'

interface CaseStudyBlocksRendererProps {
  blocks: CaseStudyBlock[]
}

export async function CaseStudyBlocksRenderer({ blocks }: CaseStudyBlocksRendererProps) {
  if (!blocks || blocks.length === 0) {
    return null
  }

  return (
    <div className="space-y-12">
      {blocks.map((block) => {
        const d = block.data || {}

        if (block.type === 'hero') {
          return (
            <section key={block.id} className="space-y-4">
              {typeof d.subtitle === 'string' && d.subtitle && (
                <p className="text-lg text-[var(--fg-2)] leading-relaxed">{d.subtitle}</p>
              )}
              {typeof d.imageUrl === 'string' && d.imageUrl && (
                <img
                  src={d.imageUrl}
                  alt={typeof d.imageAlt === 'string' ? d.imageAlt : ''}
                  className="w-full rounded-2xl border border-[var(--line-2)] object-cover"
                />
              )}
            </section>
          )
        }

        if (block.type === 'rich_text') {
          return (
            <section key={block.id} className="space-y-3">
              {typeof d.heading === 'string' && d.heading && (
                <h2 className="text-2xl font-semibold text-[var(--ink)]">{d.heading}</h2>
              )}
              {typeof d.body === 'string' && d.body && (
                <div className="text-base text-[var(--fg-2)] leading-relaxed whitespace-pre-line">
                  {d.body}
                </div>
              )}
            </section>
          )
        }

        if (block.type === 'metrics') {
          const items = Array.isArray(d.items)
            ? (d.items as Array<{ label?: string; value?: string; subtext?: string }>)
            : []
          return (
            <section key={block.id} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {items.map((item, idx) => (
                <ArticleStatCard
                  key={idx}
                  value={item.value || '0'}
                  label={item.label || ''}
                  subtext={item.subtext}
                />
              ))}
            </section>
          )
        }

        if (block.type === 'image') {
          if (typeof d.url !== 'string' || !d.url) return null
          return (
            <figure key={block.id} className="space-y-2">
              <img
                src={d.url}
                alt={typeof d.alt === 'string' ? d.alt : ''}
                className="w-full rounded-2xl border border-[var(--line-2)] object-cover"
              />
              {typeof d.caption === 'string' && d.caption && (
                <figcaption className="text-xs font-mono text-[var(--fg-3)]">
                  {d.caption}
                </figcaption>
              )}
            </figure>
          )
        }

        if (block.type === 'quote') {
          return (
            <ArticleQuoteCard
              key={block.id}
              quote={typeof d.quote === 'string' ? d.quote : ''}
              authorName={typeof d.authorName === 'string' ? d.authorName : undefined}
              authorRole={typeof d.authorRole === 'string' ? d.authorRole : undefined}
            />
          )
        }

        if (block.type === 'cta') {
          return (
            <ArticleCalloutCard
              key={block.id}
              variant="white"
              overline={typeof d.overline === 'string' && d.overline ? d.overline : 'Case Study'}
              title={typeof d.title === 'string' ? d.title : ''}
              description={typeof d.description === 'string' ? d.description : ''}
              ctaText={typeof d.ctaText === 'string' && d.ctaText ? d.ctaText : 'Start a project'}
              ctaHref={typeof d.ctaHref === 'string' && d.ctaHref ? d.ctaHref : '/start-a-project'}
            />
          )
        }

        if (block.type === 'component_ref' && typeof d.slug === 'string' && d.slug) {
          return <BlockRenderer key={block.id} slug={d.slug} />
        }

        if (block.type === 'custom_html' && typeof d.html === 'string' && d.html) {
          return <CustomHtmlRenderer key={block.id} html={d.html} />
        }

        return null
      })}
    </div>
  )
}
