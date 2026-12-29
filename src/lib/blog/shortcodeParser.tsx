import React from 'react'
import Link from 'next/link'
import { CustomHtmlSection } from '@/components/case-study/sections/items/CustomHtmlSection'
import {
  ArticleCalloutCard,
  ArticleTakeaways,
  CustomHtmlRenderer,
  ArticleQuoteCard,
  ArticleStatCard,
  ArticleNoticeBanner,
  ArticleVideoCard,
} from '@/components/blog'
import type { ContentBlock as DBContentBlock } from '@/db/schema'
import {
  type BlogDesignSystemConfig,
  DEFAULT_BLOG_DESIGN_CONFIG,
} from './blogDesignConfig'
import { interpolateBlogVariables } from './blogVariables'
import { cdnAsset } from '@/lib/cdn'

export interface ParsedBlock {
  type: 'component'
  name: string
  props: Record<string, any>
  content?: string
}

export interface ParsedProse {
  type: 'prose'
  content: string
}

export type ContentBlockItem = ParsedBlock | ParsedProse

// Built-in fallback presets for instantaneous server & client rendering
export const BUILTIN_BLOCK_PRESETS: Record<
  string,
  {
    componentType: string
    props: Record<string, any>
    body?: string
  }
> = {
  'cohort-1-launch': {
    componentType: 'callout',
    props: {
      variant: 'white',
      overline: 'Learn it by building it',
      title: 'Build your own AI agent in 12 weeks, in Pune.',
      ctaText: 'See the programme',
      ctaHref: '/ai-programme',
      imageSrc: '/images/card-designers-ai-product-design-course-pune.jpg',
      imageAlt: 'A designer at Studio Incubator, Pune',
    },
    body: 'Studio-led, faculty in the room, no coding to start. Cohort 1 begins {{cohort_start_date}}, with {{seat_capacity}} seats.',
  },
  'fee-credit-banner': {
    componentType: 'callout',
    props: {
      variant: 'navy',
      overline: 'Before you pay a rupee',
      title: 'Create a free account and get ₹2,000 credit.',
      ctaText: 'Create free account',
      ctaHref: '/create-account',
    },
    body: 'See the full module plan, take the five-minute self-check, and earn up to ₹8,000 in credits towards your fee.',
  },
  takeaways: {
    componentType: 'takeaways',
    props: {
      title: 'Key takeaways',
    },
    body: '- Agentic AI is given a goal and acts; a chatbot mostly answers.\n- Goal, tools, memory, steps and hand-offs make something an agent.\n- Designing an agent is designing trust: what it may do, when it asks, how it recovers.\n- You don\'t need to code to design or prototype one.',
  },
}

/**
 * Parses markdown into sequential prose blocks and custom component blocks.
 * Syntax:
 *   1. Global Synced Blocks:
 *      [[block:cohort-1-launch]]
 *      [[block:fee-credit-banner]]
 *
 *   2. Local Template Blocks:
 *      [[block:takeaways title="Key takeaways"]]
 *      - Bullet 1
 *      - Bullet 2
 *      [[/block]]
 *
 *      [[block:callout variant="white" title="..." ctaText="..." ctaHref="..."]]
 *      Optional children description
 *      [[/block]]
 */
export function parseBlogContent(markdown: string): ContentBlockItem[] {
  if (!markdown) return []

  const blocks: ContentBlockItem[] = []

  // Matches either:
  // 1. Container: [[block:NAME PROPS]]CONTENT[[/block]] (without crossing another [[block:)
  // 2. Self-closing: [[block:NAME PROPS]]
  const blockRegex =
    /\[\[block:([a-zA-Z0-9_-]+)(?:\s+([^\]]*?))?\]\]((?:(?!\[\[block:)[\s\S])*?)\[\[\/block\]\]|\[\[block:([a-zA-Z0-9_-]+)(?:\s+([^\]]*?))?\s*\/?\]\]/g

  let lastIndex = 0
  let match: RegExpExecArray | null

  while ((match = blockRegex.exec(markdown)) !== null) {
    const matchIndex = match.index

    // 1. Prose before the component
    if (matchIndex > lastIndex) {
      const prose = markdown.substring(lastIndex, matchIndex).trim()
      if (prose) {
        blocks.push({ type: 'prose', content: prose })
      }
    }

    // Determine if container match (branch 1) or self-closing match (branch 2)
    const isContainer = match[1] !== undefined
    const name = (isContainer ? match[1] : match[4] || '').toLowerCase()
    const rawProps = isContainer ? match[2] || '' : match[5] || ''
    const innerContent = isContainer ? (match[3] || '').trim() : ''

    const parsedProps = parsePropsString(rawProps)

    blocks.push({
      type: 'component',
      name,
      props: parsedProps,
      content: innerContent,
    })

    lastIndex = matchIndex + match[0].length
  }

  // 3. Remaining prose after last component
  if (lastIndex < markdown.length) {
    const remainingProse = markdown.substring(lastIndex).trim()
    if (remainingProse) {
      blocks.push({ type: 'prose', content: remainingProse })
    }
  }

  return blocks
}

function parsePropsString(rawProps: string): Record<string, any> {
  const props: Record<string, any> = {}
  if (!rawProps) return props

  // Match key="double-quoted", key='single-quoted', or key={curly-braced}
  const propRegex =
    /([a-zA-Z0-9_-]+)\s*=\s*(?:"([^"\\]*(?:\\.[^"\\]*)*)"|'([^'\\]*(?:\\.[^'\\]*)*)'|\{([^}]*)\})/g
  let match: RegExpExecArray | null

  while ((match = propRegex.exec(rawProps)) !== null) {
    const key = match[1]
    const doubleQuoted = match[2]
    const singleQuoted = match[3]
    const curlyBraced = match[4]

    if (doubleQuoted !== undefined) {
      props[key] = doubleQuoted.replace(/\\"/g, '"')
    } else if (singleQuoted !== undefined) {
      props[key] = singleQuoted.replace(/\\'/g, "'")
    } else if (curlyBraced !== undefined) {
      try {
        props[key] = JSON.parse(curlyBraced)
      } catch {
        props[key] = curlyBraced
      }
    }
  }

  return props
}

export interface BlogContentRendererProps {
  content: string
  className?: string
  syncedBlocks?: Record<string, DBContentBlock | any>
  designConfig?: Partial<BlogDesignSystemConfig>
  variables?: Record<string, string>
  isEditorPreview?: boolean
}

/**
 * Renders parsed blocks into React nodes with Studio Incubator design styling.
 */
export const BlogContentRenderer: React.FC<BlogContentRendererProps> = ({
  content,
  className = '',
  syncedBlocks = {},
  designConfig,
  variables,
  isEditorPreview = false,
}) => {
  const interpolatedContent = interpolateBlogVariables(content, variables)
  const blocks = parseBlogContent(interpolatedContent)

  return (
    <div className={`flex flex-col gap-7 ${className}`.trim()}>
      {blocks.map((block, idx) => {
        if (block.type === 'prose') {
          return (
            <BlogProseBlock
              key={idx}
              markdown={block.content}
              designConfig={designConfig}
              variables={variables}
            />
          )
        }

        if (block.type === 'component') {
          const name = block.name
          // Resolve synced block definition from DB or built-in presets
          const dbBlock = syncedBlocks[name]
          const preset = BUILTIN_BLOCK_PRESETS[name]

          // Determine componentType: from block.props, dbBlock, or preset
          const componentType =
            block.props.componentType ||
            dbBlock?.componentType ||
            preset?.componentType ||
            name

          // Merge props: Preset -> DB Block Props -> Inline Shortcode Props
          const rawMergedProps = {
            ...(preset?.props || {}),
            ...(dbBlock?.props || {}),
            ...block.props,
          }

          // Interpolate variables in string props
          const resolvedProps: Record<string, any> = {}
          for (const [k, v] of Object.entries(rawMergedProps)) {
            resolvedProps[k] =
              typeof v === 'string' ? interpolateBlogVariables(v, variables) : v
          }

          // Resolve description/body with variable interpolation
          const resolvedBody = interpolateBlogVariables(
            block.content ||
              dbBlock?.contentBody ||
              preset?.body ||
              resolvedProps.description ||
              '',
            variables
          )

          // 1. Callout Card (White or Navy)
          if (componentType === 'callout' || name === 'callout') {
            const rawImg = resolvedProps.imageSrc
            const normalizedImg = rawImg
              ? cdnAsset(rawImg.startsWith('/') || rawImg.startsWith('http') ? rawImg : `/images/${rawImg}`)
              : undefined

            return (
              <ArticleCalloutCard
                key={idx}
                variant={resolvedProps.variant || 'white'}
                overline={resolvedProps.overline}
                title={resolvedProps.title || ''}
                description={resolvedBody}
                ctaText={resolvedProps.ctaText}
                ctaHref={resolvedProps.ctaHref}
                imageSrc={normalizedImg}
                imageAlt={resolvedProps.imageAlt}
              />
            )
          }

          // 2. Takeaways Card
          if (componentType === 'takeaways' || name === 'takeaways') {
            let items: string[] = []

            if (Array.isArray(resolvedProps.items)) {
              items = resolvedProps.items
            } else if (typeof resolvedProps.items === 'string') {
              const raw = resolvedProps.items.trim()
              try {
                const parsed = JSON.parse(raw)
                if (Array.isArray(parsed)) items = parsed
                else if (typeof parsed === 'string') items = [parsed]
              } catch {
                const cleaned = raw.replace(/^\[|\]$/g, '').trim()
                const matches = cleaned.match(/"([^"]+)"|'([^']+)'/g)
                if (matches && matches.length > 0) {
                  items = matches.map((m: string) => m.slice(1, -1))
                } else {
                  items = cleaned.split(',').map((s: string) => s.trim()).filter(Boolean)
                }
              }
            }

            if (items.length === 0 && resolvedBody) {
              items = resolvedBody
                .split('\n')
                .map((l: string) => l.replace(/^[-*•]\s*/, '').trim())
                .filter(Boolean)
            }

            return (
              <ArticleTakeaways
                key={idx}
                id={resolvedProps.id || 'key-takeaways'}
                title={resolvedProps.title || 'Key takeaways'}
                items={items}
              />
            )
          }

          // 3. Custom HTML & Tailwind Block
          if (componentType === 'custom_html' || componentType === 'html') {
            const htmlContent = resolvedBody || resolvedProps.html || ''
            if (isEditorPreview) {
              return (
                <CustomHtmlSection
                  key={idx}
                  html={htmlContent}
                  interactive={false}
                />
              )
            }
            return (
              <CustomHtmlRenderer
                key={idx}
                html={htmlContent}
                compiledCss={resolvedProps.compiledCss}
              />
            )
          }

          // 4. Quote / Testimonial Box
          if (componentType === 'quote' || componentType === 'testimonial') {
            return (
              <ArticleQuoteCard
                key={idx}
                quote={resolvedProps.quote || resolvedBody || ''}
                authorName={resolvedProps.authorName || resolvedProps.author}
                authorRole={resolvedProps.authorRole || resolvedProps.role}
                avatarSrc={resolvedProps.avatarSrc || resolvedProps.avatar}
                company={resolvedProps.company}
              />
            )
          }

          // 5. Stat & Metric Counter
          if (componentType === 'stat' || componentType === 'metric') {
            return (
              <ArticleStatCard
                key={idx}
                value={resolvedProps.value || resolvedProps.stat || '0'}
                label={resolvedProps.label || resolvedProps.title || ''}
                subtext={resolvedProps.subtext || resolvedBody}
                trendBadge={resolvedProps.trendBadge || resolvedProps.badge}
                variant={resolvedProps.variant || 'white'}
              />
            )
          }

          // 6. Notice / Alert Banner
          if (componentType === 'notice' || componentType === 'alert') {
            return (
              <ArticleNoticeBanner
                key={idx}
                variant={resolvedProps.variant || 'tip'}
                title={resolvedProps.title}
                content={resolvedBody || resolvedProps.content || ''}
              />
            )
          }

          // 7. Video / Media Embed
          if (componentType === 'video' || componentType === 'media') {
            return (
              <ArticleVideoCard
                key={idx}
                videoUrl={resolvedProps.videoUrl || resolvedProps.url || ''}
                title={resolvedProps.title}
                caption={resolvedProps.caption || resolvedBody}
                captionsUrl={resolvedProps.captionsUrl || resolvedProps.subtitlesUrl}
              />
            )
          }

          // 8. Custom Vertical Spacer Block
          if (componentType === 'spacer') {
            const sizeMap: Record<string, string> = {
              xs: 'h-2',
              sm: 'h-4',
              md: 'h-8',
              lg: 'h-14',
              xl: 'h-20',
            }
            const heightClass = sizeMap[resolvedProps.size || 'md'] || 'h-8'
            return (
              <div
                key={idx}
                className={`w-full ${heightClass} ${
                  resolvedProps.line ? 'border-b border-[var(--line-2)]/60 my-2' : ''
                }`}
                aria-hidden="true"
              />
            )
          }

          // Fallback: If body contains HTML or markup, render it
          if (resolvedBody) {
            return (
              <CustomHtmlRenderer
                key={idx}
                html={resolvedBody}
                compiledCss={resolvedProps.compiledCss}
              />
            )
          }
        }

        return null
      })}
    </div>
  )
}

/**
 * Converts standard markdown prose paragraphs, lists, and headings into styled elements
 */
export const BlogProseBlock: React.FC<{
  markdown: string
  className?: string
  designConfig?: Partial<BlogDesignSystemConfig>
  variables?: Record<string, string>
}> = ({
  markdown,
  className = '',
  designConfig,
  variables,
}) => {
  const cfg = { ...DEFAULT_BLOG_DESIGN_CONFIG, ...designConfig }
  const interpolated = interpolateBlogVariables(markdown, variables)
  const sanitized = (interpolated || '')
    .replace(/<\s*\/?\s*p\b[^>]*>/gi, '')
    .trim()
  const paragraphs = sanitized.split(/\n\n+/).filter(Boolean)

  return (
    <div className={`${cfg.paragraphSpacing} ${className}`.trim()}>
      {paragraphs.map((p, pIdx) => {
        const trimmed = p.trim()

        // H2 Heading
        if (trimmed.startsWith('## ')) {
          const text = trimmed.replace(/^##\s+/, '')
          const id = text
            .toLowerCase()
            .replace(/[^\w\s-]/g, '')
            .trim()
            .replace(/\s+/g, '-')
          return (
            <h2
              key={pIdx}
              id={id}
              className={`${cfg.h2Size} ${cfg.h2Weight} ${cfg.h2Spacing} tracking-tight text-ink scroll-mt-28 first:pt-0`}
            >
              {text}
            </h2>
          )
        }

        // H3 Heading
        if (trimmed.startsWith('### ')) {
          const text = trimmed.replace(/^###\s+/, '')
          const id = text
            .toLowerCase()
            .replace(/[^\w\s-]/g, '')
            .trim()
            .replace(/\s+/g, '-')
          return (
            <h3
              key={pIdx}
              id={id}
              className={`${cfg.h3Size} ${cfg.h3Weight} pt-3 pb-0.5 tracking-tight text-ink scroll-mt-28 first:pt-0`}
            >
              {text}
            </h3>
          )
        }

        // Blockquote / Key Callout
        if (trimmed.startsWith('> ') || trimmed.startsWith('>')) {
          const quoteText = trimmed.replace(/^>\s*/gm, '').trim()
          return (
            <blockquote
              key={pIdx}
              className={`border-l-3 ${cfg.quoteBorderColor} pl-4 py-1 italic my-4 ${cfg.bodySize} ${cfg.bodyLineHeight} text-ink bg-slate-50/50 rounded-r-xl`}
            >
              {renderInlineMarkdown(quoteText)}
            </blockquote>
          )
        }

        // Unordered Bullet List
        if (/^[-*]\s+/.test(trimmed)) {
          const lines = trimmed.split('\n').filter(Boolean)
          return (
            <ul key={pIdx} className="space-y-2 list-none pl-1">
              {lines.map((line, lIdx) => {
                const bulletContent = line.replace(/^[-*]\s+/, '')
                return (
                  <li key={lIdx} className={`flex items-start gap-2.5 ${cfg.bodySize} ${cfg.bodyLineHeight} ${cfg.bodyColor}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${cfg.bulletDotColor} mt-2.5 shrink-0`} />
                    <span>{renderInlineMarkdown(bulletContent)}</span>
                  </li>
                )
              })}
            </ul>
          )
        }

        // Paragraph with attached list (e.g. "Intro text:\n- item 1\n- item 2")
        const inlineListIdx = trimmed.search(/\n[-*]\s+/)
        if (inlineListIdx !== -1) {
          const intro = trimmed.substring(0, inlineListIdx).trim()
          const listLines = trimmed.substring(inlineListIdx).split('\n').filter(Boolean)
          return (
            <div key={pIdx} className="space-y-3">
              {intro && (
                <p className={`${cfg.bodySize} ${cfg.bodyLineHeight} ${cfg.bodyColor}`}>
                  {renderInlineMarkdown(intro)}
                </p>
              )}
              <ul className="space-y-2 list-none pl-1">
                {listLines.map((line, lIdx) => {
                  const bulletContent = line.replace(/^[-*]\s+/, '')
                  return (
                    <li key={lIdx} className={`flex items-start gap-2.5 ${cfg.bodySize} ${cfg.bodyLineHeight} ${cfg.bodyColor}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${cfg.bulletDotColor} mt-2.5 shrink-0`} />
                      <span>{renderInlineMarkdown(bulletContent)}</span>
                    </li>
                  )
                })}
              </ul>
            </div>
          )
        }

        // Ordered Numbered List
        if (/^\d+\.\s+/.test(trimmed)) {
          const lines = trimmed.split('\n').filter(Boolean)
          return (
            <ol key={pIdx} className="space-y-2 list-none pl-1">
              {lines.map((line, lIdx) => {
                const match = line.match(/^(\d+)\.\s+(.*)/)
                const num = match ? match[1] : `${lIdx + 1}`
                const content = match ? match[2] : line
                return (
                  <li key={lIdx} className={`flex items-start gap-2.5 ${cfg.bodySize} ${cfg.bodyLineHeight} ${cfg.bodyColor}`}>
                    <span className="font-mono text-xs font-bold text-ink bg-slate-100 rounded-md px-1.5 py-0.5 mt-0.5 shrink-0">
                      {num}
                    </span>
                    <span>{renderInlineMarkdown(content)}</span>
                  </li>
                )
              })}
            </ol>
          )
        }

        // Markdown Table
        if (trimmed.startsWith('|') && trimmed.includes('\n|')) {
          const tableLines = trimmed.split('\n').map((l) => l.trim()).filter(Boolean)
          if (tableLines.length >= 2) {
            const headerRow = tableLines[0]
            const isDelimiter = (line: string) => /^\|(?:\s*:?-+:?\s*\|)+$/.test(line)
            const hasDelimiter = isDelimiter(tableLines[1])
            const dataRows = hasDelimiter ? tableLines.slice(2) : tableLines.slice(1)

            const parseCells = (row: string) =>
              row
                .replace(/^\||\|$/g, '')
                .split('|')
                .map((c) => c.trim())

            const headers = parseCells(headerRow)

            return (
              <div key={pIdx} className="overflow-x-auto my-4 rounded-2xl border border-[var(--line-2)] bg-white/70 p-4">
                <table className="w-full text-left text-[15px] sm:text-[16px]">
                  <thead>
                    <tr className="border-b-2 border-[var(--line-2)]">
                      {headers.map((h, hIdx) => (
                        <th key={hIdx} className="py-2.5 pr-4 font-bold text-ink">
                          {renderInlineMarkdown(h)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {dataRows.map((r, rIdx) => {
                      const cells = parseCells(r)
                      return (
                        <tr key={rIdx} className="border-b border-[var(--line-2)]/60 last:border-b-0">
                          {cells.map((c, cIdx) => (
                            <td
                              key={cIdx}
                              className={`py-3 pr-4 align-top ${
                                cIdx === 0 ? 'font-semibold text-ink' : 'text-fg-2'
                              }`}
                            >
                              {renderInlineMarkdown(c)}
                            </td>
                          ))}
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )
          }
        }

        // Standalone Markdown Image
        const standaloneImgMatch = trimmed.match(/^!\[([^\]]*)\]\(([^)]+)\)$/)
        if (standaloneImgMatch) {
          const altText = standaloneImgMatch[1]
          const src = standaloneImgMatch[2]
          return (
            <div key={pIdx} className={`my-6 overflow-hidden ${cfg.imageRadius} border border-[var(--line-2)] bg-white ${cfg.imageShadow}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={cdnAsset(src)}
                alt={altText || 'Blog Image'}
                className="w-full h-auto object-cover max-h-[600px]"
                loading="lazy"
              />
              {altText && (
                <p className="px-4 py-2 text-center text-xs text-fg-3 italic bg-slate-50 border-t border-[var(--line-2)]/60">
                  {altText}
                </p>
              )}
            </div>
          )
        }

        // Standard Paragraph Prose
        return (
          <p
            key={pIdx}
            className={`${cfg.bodySize} ${cfg.bodyLineHeight} ${cfg.bodyColor}`}
          >
            {renderInlineMarkdown(trimmed)}
          </p>
        )
      })}
    </div>
  )
}

/**
 * Handles inline formatting: images, **bold**, *italic*, [link](url), and `code`
 */
export function renderInlineMarkdown(text: string): React.ReactNode[] {
  if (!text) return []
  // Regex matches ![alt](src), **bold**, *italic*, [text](href), and `code`
  const regex = /(!\[[^\]]*\]\([^)]+\)|\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]+\)|`[^`]+`)/g
  const parts = text.split(regex)

  return parts.map((part, index) => {
    // 1. Markdown Image
    const imgMatch = part.match(/^!\[(.*?)\]\((.*?)\)$/)
    if (imgMatch) {
      const altText = imgMatch[1]
      const src = imgMatch[2]
      return (
        <span key={index} className="my-3 block overflow-hidden rounded-2xl border border-[var(--line-2)] shadow-xs bg-white">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={cdnAsset(src)}
            alt={altText || 'Blog Image'}
            className="w-full h-auto object-cover max-h-[550px]"
            loading="lazy"
          />
          {altText && (
            <span className="block px-4 py-1.5 text-center text-xs text-fg-3 italic bg-slate-50 border-t border-[var(--line-2)]/60">
              {altText}
            </span>
          )}
        </span>
      )
    }

    // 2. Bold
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={index} className="font-bold text-ink">
          {part.slice(2, -2)}
        </strong>
      )
    }

    // 3. Italic
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={index} className="italic text-ink">
          {part.slice(1, -1)}
        </em>
      )
    }

    // 4. Inline Code
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={index}
          className="font-mono text-[13.5px] bg-slate-100 text-ink px-1.5 py-0.5 rounded border border-[var(--line-2)]/60 font-medium"
        >
          {part.slice(1, -1)}
        </code>
      )
    }

    // 5. Link: [text](href)
    const linkMatch = part.match(/^\[(.*?)\]\((.*?)\)$/)
    if (linkMatch) {
      const linkText = linkMatch[1]
      const linkHref = linkMatch[2]
      const isExternal =
        linkHref.startsWith('http://') ||
        linkHref.startsWith('https://') ||
        linkHref.startsWith('//')

      return (
        <Link
          key={index}
          href={linkHref}
          target={isExternal ? '_blank' : undefined}
          rel={isExternal ? 'noopener noreferrer' : undefined}
          className="text-blue-link hover:underline font-medium transition-colors"
        >
          {linkText}
        </Link>
      )
    }

    return part
  })
}
