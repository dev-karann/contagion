/**
 * 1-Click Multi-Format External AI Ingestion Parser
 * Accepts Markdown with frontmatter, structured JSON, or semantic HTML.
 * Automatically extracts fixed header, author byline, in-short card, FAQs, and middle body.
 */

export interface ImportedBlogPostData {
  title?: string
  slug?: string
  category?: string
  authorName?: string
  authorAvatarText?: string
  updatedDateText?: string
  readingTime?: string
  featuredImage?: string
  featuredImageAlt?: string
  inShortLabel?: string
  inShortText?: string
  contentMarkdown?: string
  faqs?: Array<{ question: string; answer: string }>
  tags?: string[]
}

export function parseImportedBlogContent(rawInput: string): ImportedBlogPostData {
  const trimmed = rawInput.trim()
  if (!trimmed) return {}

  // 1. Try parsing as JSON first
  if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
    try {
      const json = JSON.parse(trimmed)
      return {
        title: json.title,
        slug: json.slug || (json.title ? slugify(json.title) : undefined),
        category: json.category || 'Agentic AI',
        authorName: json.authorName || json.author || 'Juily Gite',
        authorAvatarText: json.authorAvatarText || (json.authorName ? json.authorName[0] : 'J'),
        updatedDateText: json.updatedDateText || json.updatedDate || '3 Nov 2026',
        readingTime: json.readingTime || '4 min read',
        featuredImage: json.featuredImage || '/images/ux-ui-designer-ai-product-design-course-pune.jpg',
        featuredImageAlt: json.featuredImageAlt,
        inShortLabel: json.inShortLabel,
        inShortText: json.inShortText || json.inShort,
        contentMarkdown: json.contentMarkdown || json.content || json.body,
        faqs: Array.isArray(json.faqs) ? json.faqs : [],
        tags: Array.isArray(json.tags) ? json.tags : [],
      }
    } catch {
      // Continue to markdown/HTML
    }
  }

  // 2. Try parsing Markdown with YAML Frontmatter (--- ... ---)
  if (trimmed.startsWith('---')) {
    const frontmatterEnd = trimmed.indexOf('---', 3)
    if (frontmatterEnd !== -1) {
      const yamlBlock = trimmed.substring(3, frontmatterEnd).trim()
      const bodyMarkdown = trimmed.substring(frontmatterEnd + 3).trim()

      const meta = parseSimpleYaml(yamlBlock)
      return {
        title: meta.title,
        slug: meta.slug || (meta.title ? slugify(meta.title) : undefined),
        category: meta.category || 'Agentic AI',
        authorName: meta.author || meta.authorName || 'Juily Gite',
        authorAvatarText: meta.author ? meta.author[0] : 'J',
        updatedDateText: meta.updatedDate || meta.date || '3 Nov 2026',
        readingTime: meta.readingTime || meta.readTime || '4 min read',
        featuredImage: meta.featuredImage || meta.image || '/images/ux-ui-designer-ai-product-design-course-pune.jpg',
        featuredImageAlt: meta.imageAlt,
        inShortLabel: meta.inShortLabel,
        inShortText: meta.inShort || meta.inShortText,
        contentMarkdown: bodyMarkdown,
        tags: meta.tags ? (Array.isArray(meta.tags) ? meta.tags : meta.tags.split(',').map((t: string) => t.trim())) : [],
      }
    }
  }

  // 3. Fallback: Parse plain Markdown or HTML
  // Extract Title from first H1 if present
  let title: string | undefined
  let cleanBody = trimmed

  const h1Match = /^#\s+(.+)$/m.exec(trimmed)
  if (h1Match) {
    title = h1Match[1].trim()
    cleanBody = cleanBody.replace(h1Match[0], '').trim()
  } else {
    const htmlH1 = /<h1[^>]*>(.*?)<\/h1>/i.exec(trimmed)
    if (htmlH1) {
      title = htmlH1[1].replace(/<[^>]+>/g, '').trim()
      cleanBody = cleanBody.replace(htmlH1[0], '').trim()
    }
  }

  return {
    title: title || 'Untitled Article',
    slug: title ? slugify(title) : 'untitled-article',
    category: 'Agentic AI',
    authorName: 'Juily Gite',
    authorAvatarText: 'J',
    updatedDateText: '3 Nov 2026',
    readingTime: '4 min read',
    featuredImage: '/images/ux-ui-designer-ai-product-design-course-pune.jpg',
    inShortLabel: 'In short · ' + (title || 'Agentic AI'),
    inShortText: 'Add a quick summary of what this article covers here.',
    contentMarkdown: cleanBody,
  }
}

function parseSimpleYaml(yaml: string): Record<string, any> {
  const result: Record<string, any> = {}
  const lines = yaml.split('\n')

  for (const line of lines) {
    const colonIdx = line.indexOf(':')
    if (colonIdx > 0) {
      const key = line.substring(0, colonIdx).trim()
      let val = line.substring(colonIdx + 1).trim()

      // Strip surrounding quotes
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.substring(1, val.length - 1)
      }

      result[key] = val
    }
  }

  return result
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
}
