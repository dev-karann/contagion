/**
 * 1-Click Multi-Format External AI Ingestion Parser
 * Accepts complete structured JSON, Markdown with YAML frontmatter, or HTML.
 * Extracts ALL Studio Incubator Blog CMS fields, visibility toggles, Pre-Text, In-Short,
 * Featured Image controls, FAQs, SEO metadata, and Sidebar Cohort CTA overrides.
 */

export type SidebarCohortOverride = Record<string, unknown> | null

export interface ImportedBlogPostData {
  title?: string
  slug?: string
  category?: string
  categorySlug?: string
  status?: 'draft' | 'published' | 'scheduled'
  publishedAt?: string
  scheduledAt?: string
  updatedDateText?: string
  readingTime?: string
  authorUserId?: number | null
  authorName?: string
  authorRole?: string
  authorBio?: string
  authorAvatarText?: string
  authorAvatarImage?: string
  featuredImage?: string
  featuredImageAlt?: string
  showFeaturedImageOnPage?: boolean
  preText?: string
  showPreTextOnPage?: boolean
  inShortLabel?: string
  inShortText?: string
  showInShortOnPage?: boolean
  contentMarkdown?: string
  faqTitle?: string
  faqs?: Array<{ question: string; answer: string }>
  tags?: string[]
  metaTitle?: string
  metaDescription?: string
  keywords?: string
  canonicalUrl?: string
  ogImage?: string
  sidebarCohortOverride?: SidebarCohortOverride
  nextInSeriesTitle?: string
  nextInSeriesHref?: string
}

function unwrapCodeFence(input: string): string {
  const trimmed = input.trim()
  const fenceMatch = trimmed.match(/^```(?:json|markdown|md|yaml|html)?\s*\n([\s\S]*?)\n```$/i)
  return fenceMatch ? fenceMatch[1].trim() : trimmed
}

function parseBool(val: unknown, fallback: boolean): boolean {
  if (val === undefined || val === null || val === '') return fallback
  if (typeof val === 'boolean') return val
  const s = String(val).trim().toLowerCase()
  if (s === 'false' || s === '0' || s === 'no' || s === 'off') return false
  if (s === 'true' || s === '1' || s === 'yes' || s === 'on') return true
  return fallback
}

function normalizeStringArray(val: unknown): string[] {
  if (Array.isArray(val)) return val.map((item) => String(item).trim()).filter(Boolean)
  if (typeof val === 'string') {
    const trimmed = val.trim()
    if (!trimmed) return []
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed)
        if (Array.isArray(parsed)) return parsed.map((i) => String(i).trim()).filter(Boolean)
      } catch {}
    }
    return trimmed.split(',').map((t) => t.trim()).filter(Boolean)
  }
  return []
}

function normalizeKeywords(val: unknown): string {
  if (!val) return ''
  if (Array.isArray(val)) return val.map((k) => String(k).trim()).filter(Boolean).join(', ')
  return String(val).trim()
}

function normalizeFaqs(val: unknown): Array<{ question: string; answer: string }> {
  if (!Array.isArray(val)) return []
  return val
    .filter((f): f is { question?: unknown; answer?: unknown } => Boolean(f && typeof f === 'object'))
    .map((f) => ({
      question: String(f.question || '').trim(),
      answer: String(f.answer || '').trim(),
    }))
    .filter((f) => f.question || f.answer)
}

function normalizeSidebarCohort(raw: any): SidebarCohortOverride {
  if (!raw || typeof raw !== 'object') return {}
  const out: SidebarCohortOverride = {}
  if (raw.hide !== undefined) out.hide = parseBool(raw.hide, false)
  if (raw.studio) out.studio = String(raw.studio).trim()
  if (raw.title) out.title = String(raw.title).trim()
  if (raw.details) out.details = String(raw.details).trim()
  if (raw.ctaText) out.ctaText = String(raw.ctaText).trim()
  if (raw.ctaHref) out.ctaHref = String(raw.ctaHref).trim()
  return out
}

function cleanBodyMarkdown(raw: unknown): string {
  if (!raw) return ''
  return String(raw)
    .replace(/<\s*\/?\s*p\b[^>]*>/gi, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

function parseStatus(val: unknown): 'draft' | 'published' | 'scheduled' {
  const s = String(val || '').trim().toLowerCase()
  if (s === 'published' || s === 'scheduled' || s === 'draft') return s
  return 'draft'
}

export interface ParsedImportReport {
  data: ImportedBlogPostData
  warnings: string[]
}

function trySalvageJsonFields(rawText: string): {
  title?: string
  slug?: string
  contentMarkdown?: string
} {
  const titleMatch = /"title"\s*:\s*"([^"]+)"/.exec(rawText)
  const slugMatch = /"slug"\s*:\s*"([^"]+)"/.exec(rawText)
  const bodyMatch = /"(?:contentMarkdown|content|body)"\s*:\s*"([\s\S]*?)"(?:\s*,\s*"|\s*})/.exec(rawText)
  return {
    title: titleMatch?.[1]?.trim(),
    slug: slugMatch?.[1]?.trim(),
    contentMarkdown: bodyMatch?.[1]
      ? bodyMatch[1].replace(/\\n/g, '\n').replace(/\\"/g, '"').trim()
      : undefined,
  }
}

function extractTitleFallback(content: string): { title?: string; cleanBody: string } {
  let title: string | undefined
  let cleanBody = content
  const h1Match = /^#\s+(.+)$/m.exec(content)
  if (h1Match) {
    title = h1Match[1].trim()
    cleanBody = cleanBody.replace(h1Match[0], '').trim()
  } else {
    const htmlH1 = /<h1[^>]*>(.*?)<\/h1>/i.exec(content)
    if (htmlH1) {
      title = htmlH1[1].replace(/<[^>]+>/g, '').trim()
      cleanBody = cleanBody.replace(htmlH1[0], '').trim()
    }
  }
  return { title, cleanBody }
}

export function parseImportedBlogContentWithReport(rawInput: string): ParsedImportReport {
  const trimmed = unwrapCodeFence(rawInput)
  if (!trimmed) {
    return {
      data: {},
      warnings: ['No content was provided to import; created a blank draft.'],
    }
  }

  const warnings: string[] = []

  // 1. Structured JSON ingestion (Primary 1-Click AI format)
  if (trimmed.startsWith('{')) {
    let parsedJson: Record<string, any> | null = null
    let jsonParseError: string | null = null

    try {
      const candidate = JSON.parse(trimmed)
      if (candidate && typeof candidate === 'object' && !Array.isArray(candidate)) {
        parsedJson = candidate
      } else {
        jsonParseError = 'Root JSON value must be an object {...}.'
      }
    } catch (err) {
      jsonParseError = err instanceof Error ? err.message : 'Invalid JSON syntax.'
      // Attempt non-destructive salvage of trailing commas before failing
      try {
        const repaired = trimmed.replace(/,\s*([\]}])/g, '$1')
        const candidate = JSON.parse(repaired.endsWith('}') ? repaired : `${repaired}}`)
        if (candidate && typeof candidate === 'object' && !Array.isArray(candidate)) {
          parsedJson = candidate
          warnings.push(`Fixed minor JSON formatting issue (${jsonParseError}) and imported fields cleanly.`)
        }
      } catch {
        // Unable to repair JSON directly
      }
    }

    if (parsedJson) {
      const json = parsedJson
      const title = json.title ? String(json.title).trim() : undefined
      if (!title) {
        warnings.push('Missing "title" in JSON payload; defaulted to "Untitled Article".')
      }

      const rawBody = json.contentMarkdown || json.content || json.body || ''
      const contentMarkdown = cleanBodyMarkdown(rawBody)
      if (!contentMarkdown) {
        warnings.push('Article body ("contentMarkdown") is empty in JSON payload.')
      }

      if (json.publishedAt && Number.isNaN(new Date(String(json.publishedAt)).getTime())) {
        warnings.push(`Invalid publishedAt date "${String(json.publishedAt)}"; fell back to current time.`)
      }
      if (json.scheduledAt && Number.isNaN(new Date(String(json.scheduledAt)).getTime())) {
        warnings.push(`Invalid scheduledAt date "${String(json.scheduledAt)}"; ignored.`)
      }

      const faqs = normalizeFaqs(json.faqs)
      if (json.faqs !== undefined && Array.isArray(json.faqs) && json.faqs.length > 0 && faqs.length === 0) {
        warnings.push('JSON "faqs" array contained no valid { question, answer } items.')
      }

      const authorName = json.authorName || json.author || 'Juily Gite'
      const showFeatured = parseBool(json.showFeaturedImageOnPage, true)
      const showPreText = parseBool(json.showPreTextOnPage, true)
      const showInShort = parseBool(json.showInShortOnPage, true)
      const sidebarCohortOverride = json.sidebarCohortOverride
        ? normalizeSidebarCohort(json.sidebarCohortOverride)
        : normalizeSidebarCohort({
            hide: json.hideSidebarCohort,
            studio: json.sidebarCohortStudio,
            title: json.sidebarCohortTitle,
            details: json.sidebarCohortDetails,
            ctaText: json.sidebarCohortCtaText,
            ctaHref: json.sidebarCohortCtaHref,
          })

      return {
        data: {
          title: title || 'Untitled Article',
          slug: json.slug ? String(json.slug).trim() : title ? slugify(title) : 'untitled-article',
          categorySlug: json.categorySlug ? String(json.categorySlug).trim() : undefined,
          category: json.category ? String(json.category).trim() : undefined,
          status: parseStatus(json.status),
          publishedAt: json.publishedAt ? String(json.publishedAt).trim() : undefined,
          scheduledAt: json.scheduledAt ? String(json.scheduledAt).trim() : undefined,
          updatedDateText: json.updatedDateText || json.updatedDate || undefined,
          readingTime: json.readingTime || json.readTime || undefined,
          authorUserId: typeof json.authorUserId === 'number' ? json.authorUserId : null,
          authorName,
          authorRole: json.authorRole ? String(json.authorRole).trim() : undefined,
          authorBio: json.authorBio ? String(json.authorBio).trim() : undefined,
          authorAvatarText: json.authorAvatarText || (authorName ? String(authorName)[0].toUpperCase() : 'J'),
          authorAvatarImage: json.authorAvatarImage ? String(json.authorAvatarImage).trim() : undefined,
          featuredImage: json.featuredImage !== undefined ? String(json.featuredImage).trim() : '/images/ux-ui-designer-ai-product-design-course-pune.jpg',
          featuredImageAlt: json.featuredImageAlt ? String(json.featuredImageAlt).trim() : undefined,
          showFeaturedImageOnPage: showFeatured,
          preText: json.preText !== undefined ? String(json.preText).trim() : json.pre_text !== undefined ? String(json.pre_text).trim() : '',
          showPreTextOnPage: showPreText,
          inShortLabel: json.inShortLabel ? String(json.inShortLabel).trim() : undefined,
          inShortText: json.inShortText !== undefined ? String(json.inShortText).trim() : json.inShort !== undefined ? String(json.inShort).trim() : '',
          showInShortOnPage: showInShort,
          contentMarkdown,
          faqTitle: json.faqTitle ? String(json.faqTitle).trim() : '',
          faqs,
          tags: normalizeStringArray(json.tags),
          metaTitle: json.metaTitle ? String(json.metaTitle).trim() : undefined,
          metaDescription: json.metaDescription ? String(json.metaDescription).trim() : undefined,
          keywords: normalizeKeywords(json.keywords),
          canonicalUrl: json.canonicalUrl ? String(json.canonicalUrl).trim() : undefined,
          ogImage: json.ogImage ? String(json.ogImage).trim() : undefined,
          sidebarCohortOverride,
          nextInSeriesTitle: json.nextInSeriesTitle ? String(json.nextInSeriesTitle).trim() : undefined,
          nextInSeriesHref: json.nextInSeriesHref ? String(json.nextInSeriesHref).trim() : undefined,
        },
        warnings,
      }
    }

    // Broken JSON fallback: preserve salvaged fields + raw body so nothing is lost
    const salvaged = trySalvageJsonFields(trimmed)
    warnings.push(`JSON syntax error (${jsonParseError}). Salvaged raw content as a draft so nothing was lost—please review and clean up the fields.`)
    return {
      data: {
        title: salvaged.title || 'Untitled Imported Article',
        slug: salvaged.slug || (salvaged.title ? slugify(salvaged.title) : 'untitled-imported-article'),
        categorySlug: 'agentic-ai',
        status: 'draft',
        authorName: 'Juily Gite',
        authorAvatarText: 'J',
        featuredImage: '/images/ux-ui-designer-ai-product-design-course-pune.jpg',
        showFeaturedImageOnPage: true,
        preText: '',
        showPreTextOnPage: true,
        inShortLabel: 'In short · ' + (salvaged.title || 'Article'),
        inShortText: '',
        showInShortOnPage: true,
        contentMarkdown: salvaged.contentMarkdown || trimmed,
        faqs: [],
        faqTitle: '',
        tags: [],
        keywords: '',
        sidebarCohortOverride: {},
      },
      warnings,
    }
  }

  // 2. Markdown with YAML Frontmatter (--- ... ---)
  if (trimmed.startsWith('---')) {
    const frontmatterEnd = trimmed.indexOf('---', 3)
    if (frontmatterEnd !== -1) {
      const yamlBlock = trimmed.substring(3, frontmatterEnd).trim()
      const bodyMarkdown = cleanBodyMarkdown(trimmed.substring(frontmatterEnd + 3))
      const meta = parseFrontmatterYaml(yamlBlock)

      const title = meta.title ? String(meta.title).trim() : undefined
      if (!title) {
        warnings.push('Missing "title" in YAML frontmatter; defaulted to "Untitled Article".')
      }
      if (!bodyMarkdown) {
        warnings.push('Markdown body below frontmatter is empty.')
      }
      if (meta.publishedAt && Number.isNaN(new Date(String(meta.publishedAt)).getTime())) {
        warnings.push(`Invalid publishedAt date "${String(meta.publishedAt)}"; fell back to current time.`)
      }

      const faqs = normalizeFaqs(meta.faqs)
      if (meta.faqs !== undefined && Array.isArray(meta.faqs) && meta.faqs.length > 0 && faqs.length === 0) {
        warnings.push('Frontmatter "faqs" entries could not be parsed into valid question/answer pairs.')
      }

      const authorName = meta.authorName || meta.author || 'Juily Gite'
      const sidebarCohortOverride =
        typeof meta.sidebarCohortOverride === 'object' && meta.sidebarCohortOverride !== null
          ? normalizeSidebarCohort(meta.sidebarCohortOverride)
          : normalizeSidebarCohort({
              hide: meta.hideSidebarCohort,
              studio: meta.sidebarCohortStudio,
              title: meta.sidebarCohortTitle,
              details: meta.sidebarCohortDetails,
              ctaText: meta.sidebarCohortCtaText,
              ctaHref: meta.sidebarCohortCtaHref,
            })

      return {
        data: {
          title: title || 'Untitled Article',
          slug: meta.slug ? String(meta.slug).trim() : title ? slugify(title) : 'untitled-article',
          categorySlug: meta.categorySlug ? String(meta.categorySlug).trim() : undefined,
          category: meta.category ? String(meta.category).trim() : undefined,
          status: parseStatus(meta.status),
          publishedAt: meta.publishedAt ? String(meta.publishedAt).trim() : undefined,
          scheduledAt: meta.scheduledAt ? String(meta.scheduledAt).trim() : undefined,
          updatedDateText: meta.updatedDateText || meta.updatedDate || meta.date || undefined,
          readingTime: meta.readingTime || meta.readTime || undefined,
          authorUserId: meta.authorUserId ? Number(meta.authorUserId) || null : null,
          authorName,
          authorRole: meta.authorRole ? String(meta.authorRole).trim() : undefined,
          authorBio: meta.authorBio ? String(meta.authorBio).trim() : undefined,
          authorAvatarText: meta.authorAvatarText || (authorName ? String(authorName)[0].toUpperCase() : 'J'),
          authorAvatarImage: meta.authorAvatarImage ? String(meta.authorAvatarImage).trim() : undefined,
          featuredImage: meta.featuredImage !== undefined || meta.image !== undefined ? String(meta.featuredImage ?? meta.image).trim() : '/images/ux-ui-designer-ai-product-design-course-pune.jpg',
          featuredImageAlt: meta.featuredImageAlt || meta.imageAlt || undefined,
          showFeaturedImageOnPage: parseBool(meta.showFeaturedImageOnPage, true),
          preText: meta.preText !== undefined ? String(meta.preText).trim() : meta.pre_text !== undefined ? String(meta.pre_text).trim() : '',
          showPreTextOnPage: parseBool(meta.showPreTextOnPage, true),
          inShortLabel: meta.inShortLabel ? String(meta.inShortLabel).trim() : undefined,
          inShortText: meta.inShortText !== undefined ? String(meta.inShortText).trim() : meta.inShort !== undefined ? String(meta.inShort).trim() : '',
          showInShortOnPage: parseBool(meta.showInShortOnPage, true),
          contentMarkdown: bodyMarkdown,
          faqTitle: meta.faqTitle ? String(meta.faqTitle).trim() : '',
          faqs,
          tags: normalizeStringArray(meta.tags),
          metaTitle: meta.metaTitle ? String(meta.metaTitle).trim() : undefined,
          metaDescription: meta.metaDescription ? String(meta.metaDescription).trim() : undefined,
          keywords: normalizeKeywords(meta.keywords),
          canonicalUrl: meta.canonicalUrl ? String(meta.canonicalUrl).trim() : undefined,
          ogImage: meta.ogImage ? String(meta.ogImage).trim() : undefined,
          sidebarCohortOverride,
        },
        warnings,
      }
    }
    warnings.push('Found opening "---" frontmatter marker without a closing "---"; imported text as plain Markdown.')
  }

  // 3. Fallback: Plain Markdown or HTML
  const { title, cleanBody } = extractTitleFallback(trimmed)
  if (!title) {
    warnings.push('No H1 heading ("# Title") or structured metadata found; defaulted title to "Untitled Article".')
  } else {
    warnings.push('Imported as plain Markdown/HTML (no JSON or YAML frontmatter metadata detected); review metadata, In-Short, and FAQs.')
  }

  return {
    data: {
      title: title || 'Untitled Article',
      slug: title ? slugify(title) : 'untitled-article',
      categorySlug: 'agentic-ai',
      status: 'draft',
      authorName: 'Juily Gite',
      authorAvatarText: 'J',
      featuredImage: '/images/ux-ui-designer-ai-product-design-course-pune.jpg',
      showFeaturedImageOnPage: true,
      preText: '',
      showPreTextOnPage: true,
      inShortLabel: 'In short · ' + (title || 'Article'),
      inShortText: '',
      showInShortOnPage: true,
      contentMarkdown: cleanBodyMarkdown(cleanBody),
      faqs: [],
      faqTitle: '',
      tags: [],
      keywords: '',
      sidebarCohortOverride: {},
    },
    warnings,
  }
}

export function parseImportedBlogContent(rawInput: string): ImportedBlogPostData {
  return parseImportedBlogContentWithReport(rawInput).data
}

function stripQuotes(val: string): string {
  if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
    return val.slice(1, -1).replace(/\\"/g, '"').replace(/\\'/g, "'")
  }
  return val
}

function parseFrontmatterYaml(yaml: string): Record<string, any> {
  const result: Record<string, any> = {}
  const lines = yaml.split('\n')
  let i = 0

  while (i < lines.length) {
    const line = lines[i]
    if (!line.trim() || line.trim().startsWith('#')) {
      i++
      continue
    }

    const colonIdx = line.indexOf(':')
    if (colonIdx <= 0) {
      i++
      continue
    }

    const key = line.substring(0, colonIdx).trim()
    const rawVal = line.substring(colonIdx + 1).trim()

    // Multiline block scalar (| or >)
    if (rawVal === '|' || rawVal === '>') {
      const blockLines: string[] = []
      i++
      while (i < lines.length && (/^\s+/.test(lines[i]) || lines[i].trim() === '')) {
        blockLines.push(lines[i].replace(/^\s{2}/, ''))
        i++
      }
      result[key] = blockLines.join(rawVal === '>' ? ' ' : '\n').trim()
      continue
    }

    // Inline JSON array / object
    if ((rawVal.startsWith('[') && rawVal.endsWith(']')) || (rawVal.startsWith('{') && rawVal.endsWith('}'))) {
      try {
        result[key] = JSON.parse(rawVal)
        i++
        continue
      } catch {}
    }

    // Multi-line YAML array or nested object
    if (rawVal === '') {
      const items: any[] = []
      const nestedObj: Record<string, any> = {}
      let isArray = false
      i++
      while (i < lines.length && (/^\s+/.test(lines[i]) || lines[i].trim() === '')) {
        const sub = lines[i]
        if (!sub.trim()) {
          i++
          continue
        }
        const trimmedSub = sub.trim()
        if (trimmedSub.startsWith('- ')) {
          isArray = true
          const afterDash = trimmedSub.slice(2).trim()
          const subColon = afterDash.indexOf(':')
          if (subColon > 0) {
            const itemObj: Record<string, any> = {}
            itemObj[afterDash.slice(0, subColon).trim()] = stripQuotes(afterDash.slice(subColon + 1).trim())
            i++
            while (i < lines.length && /^\s{4,}/.test(lines[i]) && !lines[i].trim().startsWith('- ')) {
              const nested = lines[i].trim()
              const nc = nested.indexOf(':')
              if (nc > 0) {
                itemObj[nested.slice(0, nc).trim()] = stripQuotes(nested.slice(nc + 1).trim())
              }
              i++
            }
            items.push(itemObj)
            continue
          } else {
            items.push(stripQuotes(afterDash))
          }
        } else if (trimmedSub.includes(':')) {
          const nc = trimmedSub.indexOf(':')
          nestedObj[trimmedSub.slice(0, nc).trim()] = stripQuotes(trimmedSub.slice(nc + 1).trim())
        }
        i++
      }
      result[key] = isArray ? items : nestedObj
      continue
    }

    result[key] = stripQuotes(rawVal)
    i++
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

export interface ResolvedImportPayload {
  title: string
  slug: string
  categorySlug: string
  tags: string[]
  status: 'draft' | 'published' | 'scheduled'
  publishedAt?: string
  updatedDateText: string
  readingTime: string
  authorUserId: number | null
  authorName: string
  authorRole: string
  authorBio: string
  authorAvatarText: string
  authorAvatarImage: string
  featuredImage: string
  featuredImageAlt: string
  showFeaturedImageOnPage: boolean
  preText: string
  showPreTextOnPage: boolean
  inShortLabel: string
  inShortText: string
  showInShortOnPage: boolean
  contentMarkdown: string
  faqTitle: string
  faqs: Array<{ id: string; question: string; answer: string }>
  metaTitle: string
  metaDescription: string
  keywords: string
  canonicalUrl: string
  sidebarCohortOverride: SidebarCohortOverride
}

/**
 * Resolves imported blog data against live categories and staff authors so every field
 * falls cleanly into place when replacing or creating an article in the editor.
 */
export function resolveImportedBlogForEditor(
  imported: ImportedBlogPostData,
  categories: Array<{ slug: string; name: string }>,
  authors: Array<{
    id: number
    name: string
    jobTitle?: string | null
    bio?: string | null
    avatar?: string | null
  }> = []
): ResolvedImportPayload {
  const title = imported.title?.trim() || 'Untitled Article'
  const slug = imported.slug?.trim() || slugify(title)

  // Match category by slug or display name
  const catQuery = (imported.categorySlug || imported.category || '').trim().toLowerCase()
  const matchedCategory = categories.find(
    (c) => c.slug.toLowerCase() === catQuery || c.name.toLowerCase() === catQuery
  )
  const categorySlug = matchedCategory?.slug || imported.categorySlug || categories[0]?.slug || 'agentic-ai'

  // Match staff author cleanly by userId or non-empty name (avoid empty string .includes() false match)
  const matchedAuthor = imported.authorUserId
    ? authors.find((u) => u.id === imported.authorUserId)
    : imported.authorName?.trim()
    ? (() => {
        const iName = imported.authorName!.trim().toLowerCase()
        const exact = authors.find((u) => (u.name || '').trim().toLowerCase() === iName)
        if (exact) return exact
        return authors.find((u) => {
          const uName = (u.name || '').trim().toLowerCase()
          return uName.length >= 2 && (uName.includes(iName) || iName.includes(uName))
        })
      })()
    : undefined

  const authorName = imported.authorName?.trim() || matchedAuthor?.name || 'Juily Gite'
  const authorRole = imported.authorRole?.trim() || matchedAuthor?.jobTitle || 'Faculty & Design Lead'
  const authorBio = imported.authorBio?.trim() || matchedAuthor?.bio || ''
  const authorAvatarText = imported.authorAvatarText?.trim() || (authorName ? authorName[0].toUpperCase() : 'J')
  const authorAvatarImage = imported.authorAvatarImage?.trim() || matchedAuthor?.avatar || ''
  const authorUserId = matchedAuthor?.id ?? imported.authorUserId ?? null

  const contentMarkdown = imported.contentMarkdown || ''
  const wordCount = contentMarkdown.replace(/\[\[[\s\S]*?\]\]/g, '').trim().split(/\s+/).filter(Boolean).length
  const computedReadingTime = `${Math.max(1, Math.ceil(wordCount / 200))} min read`

  const todayDisplay = new Date().toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })

  return {
    title,
    slug,
    categorySlug,
    tags: Array.isArray(imported.tags) ? imported.tags : [],
    status: imported.status || 'draft',
    publishedAt: imported.scheduledAt || imported.publishedAt,
    updatedDateText: imported.updatedDateText?.trim() || todayDisplay,
    readingTime: imported.readingTime?.trim() || computedReadingTime,
    authorUserId,
    authorName,
    authorRole,
    authorBio,
    authorAvatarText,
    authorAvatarImage,
    featuredImage:
      imported.featuredImage !== undefined
        ? imported.featuredImage
        : '/images/ux-ui-designer-ai-product-design-course-pune.jpg',
    featuredImageAlt: imported.featuredImageAlt?.trim() || title,
    showFeaturedImageOnPage: imported.showFeaturedImageOnPage ?? true,
    preText: imported.preText ?? '',
    showPreTextOnPage: imported.showPreTextOnPage ?? true,
    inShortLabel: imported.inShortLabel?.trim() || `In short · ${title}`,
    inShortText: imported.inShortText ?? '',
    showInShortOnPage: imported.showInShortOnPage ?? true,
    contentMarkdown,
    faqTitle: imported.faqTitle ?? '',
    faqs: (imported.faqs || []).map((f, i) => ({
      id: `faq-${Date.now()}-${i}`,
      question: f.question,
      answer: f.answer,
    })),
    metaTitle: imported.metaTitle?.trim() || title,
    metaDescription: imported.metaDescription?.trim() || imported.inShortText?.trim() || '',
    keywords: imported.keywords ?? '',
    canonicalUrl: imported.canonicalUrl ?? '',
    sidebarCohortOverride: imported.sidebarCohortOverride || {},
  }
}
