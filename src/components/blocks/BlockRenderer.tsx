import React from 'react'
import { getContentBlockBySlugAction } from '@/app/(admin)/_actions/blogComponentActions'
import {
  ArticleCalloutCard,
  ArticleTakeaways,
  CustomHtmlRenderer,
  ArticleQuoteCard,
  ArticleStatCard,
  ArticleNoticeBanner,
  ArticleVideoCard,
} from '@/components/blog'
import { BUILTIN_BLOCK_PRESETS } from '@/lib/blog/shortcodeParser'
import { compileTailwindUtilitiesForHtml } from '@/lib/case-studies/compileCustomHtmlCss'

interface BlockRendererProps {
  slug: string
  className?: string
  overrideProps?: Record<string, any>
}

/**
 * Universal Site-Wide Component Block Renderer.
 * Can be dropped into ANY route or page (curriculum, fees, admissions, landing pages):
 * <BlockRenderer slug="fee-credit-banner" />
 * <BlockRenderer slug="cohort-1-launch" />
 */
export async function BlockRenderer({
  slug,
  className = '',
  overrideProps = {},
}: BlockRendererProps) {
  const res = await getContentBlockBySlugAction(slug)
  const dbBlock = res.success ? res.data : null
  const preset = BUILTIN_BLOCK_PRESETS[slug]

  if (!dbBlock && !preset) {
    return null
  }

  const componentType = dbBlock?.componentType || preset?.componentType || 'callout'
  const mergedProps = {
    ...(preset?.props || {}),
    ...(dbBlock?.props || {}),
    ...overrideProps,
  }
  const bodyText = dbBlock?.contentBody || preset?.body || mergedProps.description || ''

  // 1. Callout Banner
  if (componentType === 'callout') {
    return (
      <div className={className}>
        <ArticleCalloutCard
          variant={mergedProps.variant || 'white'}
          overline={mergedProps.overline}
          title={mergedProps.title || ''}
          description={bodyText}
          ctaText={mergedProps.ctaText}
          ctaHref={mergedProps.ctaHref}
          imageSrc={mergedProps.imageSrc}
          imageAlt={mergedProps.imageAlt}
        />
      </div>
    )
  }

  // 2. Takeaways Card
  if (componentType === 'takeaways') {
    let items: string[] = []
    if (Array.isArray(mergedProps.items)) {
      items = mergedProps.items
    } else if (bodyText) {
      items = bodyText
        .split('\n')
        .map((l: string) => l.replace(/^[-*•]\s*/, '').trim())
        .filter(Boolean)
    }

    return (
      <div className={className}>
        <ArticleTakeaways
          id={mergedProps.id || 'key-takeaways'}
          title={mergedProps.title || 'Key takeaways'}
          items={items}
        />
      </div>
    )
  }

  // 3. Custom HTML & Tailwind Block
  if (componentType === 'custom_html' || componentType === 'html') {
    const html = bodyText || mergedProps.html || ''
    const compiledCss =
      mergedProps.compiledCss || (html ? await compileTailwindUtilitiesForHtml(html) : '')
    return (
      <div className={className}>
        <CustomHtmlRenderer html={html} compiledCss={compiledCss} />
      </div>
    )
  }

  // 4. Quote / Testimonial Card
  if (componentType === 'quote' || componentType === 'testimonial') {
    return (
      <div className={className}>
        <ArticleQuoteCard
          quote={mergedProps.quote || bodyText || ''}
          authorName={mergedProps.authorName || mergedProps.author}
          authorRole={mergedProps.authorRole || mergedProps.role}
          avatarSrc={mergedProps.avatarSrc || mergedProps.avatar}
          company={mergedProps.company}
        />
      </div>
    )
  }

  // 5. Stat & Metric Highlight
  if (componentType === 'stat' || componentType === 'metric') {
    return (
      <div className={className}>
        <ArticleStatCard
          value={mergedProps.value || mergedProps.stat || '0'}
          label={mergedProps.label || mergedProps.title || ''}
          subtext={mergedProps.subtext || bodyText}
          trendBadge={mergedProps.trendBadge || mergedProps.badge}
          variant={mergedProps.variant || 'white'}
        />
      </div>
    )
  }

  // 6. Notice / Alert Banner
  if (componentType === 'notice' || componentType === 'alert') {
    return (
      <div className={className}>
        <ArticleNoticeBanner
          variant={mergedProps.variant || 'tip'}
          title={mergedProps.title}
          content={bodyText || mergedProps.content || ''}
        />
      </div>
    )
  }

  // 7. Video / Media Embed
  if (componentType === 'video' || componentType === 'media') {
    return (
      <div className={className}>
        <ArticleVideoCard
          videoUrl={mergedProps.videoUrl || mergedProps.url || ''}
          title={mergedProps.title}
          caption={mergedProps.caption || bodyText}
        />
      </div>
    )
  }

  // Fallback
  if (bodyText) {
    return (
      <div className={className}>
        <CustomHtmlRenderer html={bodyText} />
      </div>
    )
  }

  return null
}
