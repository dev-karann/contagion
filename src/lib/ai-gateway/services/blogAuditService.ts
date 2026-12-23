import { type BlogPost } from '@/db/schema'
import { extractTocItems } from './blogService'

export interface AuditCheckResult {
  id: string
  name: string
  passed: boolean
  importance: 'critical' | 'recommended' | 'optional'
  message: string
  fixSuggestion?: string
}

export interface BlogAuditReport {
  score: number // 0 to 100
  grade: 'A' | 'B' | 'C' | 'D'
  totalChecks: number
  passedCount: number
  checks: AuditCheckResult[]
  criticalIssues: string[]
  recommendedImprovements: string[]
  canAutoFix: boolean
  autoFixPayload?: Partial<BlogPost>
}

/**
 * Evaluates a blog post against the Studio Incubator 13-point design and editorial contract.
 */
export function auditBlogPost(post: Partial<BlogPost>): BlogAuditReport {
  const checks: AuditCheckResult[] = []

  // 1. Title Check
  const title = post.title?.trim() || ''
  const titleValid = title.length >= 25 && title.length <= 90
  checks.push({
    id: 'title_length',
    name: 'Title Quality & Length',
    passed: titleValid,
    importance: 'critical',
    message: titleValid
      ? `Title length is optimal (${title.length} chars).`
      : `Title length (${title.length} chars) should be between 25 and 90 characters.`,
    fixSuggestion: title.length < 25 ? 'Provide a more descriptive, specific title.' : undefined,
  })

  // 2. Slug Check
  const slug = post.slug?.trim() || ''
  const slugValid = /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)
  checks.push({
    id: 'slug_format',
    name: 'URL Slug Format',
    passed: slugValid,
    importance: 'critical',
    message: slugValid
      ? `Slug is clean and SEO-friendly (/blog/${slug}).`
      : 'Slug must contain only lowercase alphanumeric characters and single hyphens.',
  })

  // 3. Category Check
  const categorySlug = post.categorySlug?.trim() || ''
  const validCategories = new Set(['agentic-ai', 'building-ai', 'careers', 'uiux', 'governance', 'pune'])
  const catValid = validCategories.has(categorySlug)
  checks.push({
    id: 'category_valid',
    name: 'Category Alignment',
    passed: catValid,
    importance: 'critical',
    message: catValid
      ? `Categorized under '${categorySlug}'.`
      : `Category '${categorySlug}' is not in standard taxonomy (${Array.from(validCategories).join(', ')}).`,
    fixSuggestion: 'Assign to agentic-ai or building-ai.',
  })

  // 4. Author Binding Check
  const hasAuthorId = Boolean(post.authorUserId)
  const hasAuthorAvatar = Boolean(post.authorAvatarImage)
  const hasAuthorBio = Boolean(post.authorBio && post.authorBio.length > 20)
  const authorComplete = Boolean(post.authorName && (hasAuthorId || (hasAuthorAvatar && hasAuthorBio)))
  checks.push({
    id: 'author_profile',
    name: 'Linked Faculty / Staff Author Profile',
    passed: authorComplete,
    importance: 'critical',
    message: authorComplete
      ? `Author '${post.authorName}' is properly credited with avatar and bio.`
      : 'Author credentials incomplete. Missing staff ID link, avatar photo, or bio credentials.',
    fixSuggestion: 'Bind author to Juily Gite (#2) or Jitendra Bhavsar (#3).',
  })

  // 5. Featured Image Check
  const featuredImage = post.featuredImage?.trim() || ''
  const imgValid = featuredImage.startsWith('/') && !featuredImage.includes('localhost')
  checks.push({
    id: 'featured_image',
    name: 'Featured Media Asset',
    passed: imgValid,
    importance: 'critical',
    message: imgValid
      ? `Featured image is root-relative (${featuredImage}).`
      : 'Featured image must be a root-relative path (e.g. /images/... or /uploads/...).',
  })

  // 6. Featured Image Alt Text
  const altText = post.featuredImageAlt?.trim() || ''
  const altValid = altText.length >= 10
  checks.push({
    id: 'image_alt_text',
    name: 'Image Accessibility & Alt Text',
    passed: altValid,
    importance: 'recommended',
    message: altValid
      ? 'Descriptive alt text provided for screen readers and SEO.'
      : 'Featured image lacks descriptive alt text (at least 10 characters).',
    fixSuggestion: `Set alt text to describe "${title}".`,
  })

  // 7. In-Short AnswerCard Summary
  const showInShort = post.showInShortOnPage ?? true
  const inShort = post.inShortText?.trim() || ''
  const inShortValid = !showInShort || (inShort.length >= 40 && inShort !== title)
  checks.push({
    id: 'in_short_summary',
    name: 'In-Short AnswerCard Summary',
    passed: inShortValid,
    importance: 'critical',
    message: !showInShort
      ? 'In-Short summary card intentionally hidden on this article (showInShortOnPage = false).'
      : inShortValid
      ? `Punchy executive summary provided (${inShort.length} chars).`
      : 'In-short summary is missing or simply mirrors the title. Must provide a 2-3 sentence overview.',
    fixSuggestion: 'Craft a 2-3 sentence punchy summary highlighting why this article matters.',
  })

  // Markdown Body Analysis
  const markdown = post.contentMarkdown || ''
  const explicitPreText = post.preText?.trim() || ''
  const firstHeadingMatch = markdown.match(/\n(?=##\s+)/)
  const introProse =
    explicitPreText ||
    (firstHeadingMatch && firstHeadingMatch.index !== undefined
      ? markdown.substring(0, firstHeadingMatch.index).trim()
      : '')

  // 8. Opening Narrative Prose Hook
  const showPreText = post.showPreTextOnPage ?? true
  const introValid = !showPreText || (introProse.length >= 60 && !introProse.startsWith('#'))
  checks.push({
    id: 'intro_narrative_story',
    name: 'Opening Narrative Prose Hook (Pre-Text)',
    passed: introValid,
    importance: 'recommended',
    message: !showPreText
      ? 'Pre-Text opening hook intentionally hidden on this article (showPreTextOnPage = false).'
      : introValid
      ? `Opening story narrative hook present (${introProse.length} chars).`
      : 'Article lacks a Pre-Text opening narrative hook before the In-Short card.',
    fixSuggestion: 'Provide 1-2 opening narrative paragraphs in preText hooking the reader.',
  })

  // 9. Heading Hierarchy & Depth
  const headings = extractTocItems(markdown)
  const headingsValid = headings.filter((h) => h.level === 2).length >= 2
  checks.push({
    id: 'heading_hierarchy',
    name: 'Heading Structure & TOC',
    passed: headingsValid,
    importance: 'critical',
    message: headingsValid
      ? `Structure has ${headings.length} headings (${headings.filter((h) => h.level === 2).length} H2s).`
      : 'Article needs at least two ## section headings to form a valid Table of Contents.',
  })

  // 10. Visual Comparison Table
  const hasTable = /\|[\s\S]*?\|[\s\S]*?\n\|[\s-:]*\|/.test(markdown)
  checks.push({
    id: 'comparison_table',
    name: 'Markdown Comparison Table',
    passed: hasTable,
    importance: 'recommended',
    message: hasTable
      ? 'Contains a structured Markdown comparison table.'
      : 'Missing a comparison table (e.g. Chatbot vs Agent, or Without RAG vs With RAG).',
    fixSuggestion: 'Insert a 4-row comparison table contrasting traditional vs agentic workflows.',
  })

  // 11. Programme Callout Card
  const hasCallout =
    markdown.includes('[[block:callout') ||
    markdown.includes('/ai-programme') ||
    markdown.includes('Twelve weeks in Pune')
  checks.push({
    id: 'programme_callout',
    name: 'Studio Programme Callout Block',
    passed: hasCallout,
    importance: 'recommended',
    message: hasCallout
      ? 'Includes studio cohort callout card linking to /ai-programme.'
      : 'Missing standard 2-column programme callout card ([[block:callout ...]]).',
    fixSuggestion: 'Embed standard [[block:callout variant="white" ...]] linking to /ai-programme.',
  })

  // 12. Structured FAQs
  const faqs = Array.isArray(post.faqs) ? post.faqs : []
  const faqsValid = faqs.length >= 3 && faqs.length <= 8
  checks.push({
    id: 'structured_faqs',
    name: 'Structured Editorial FAQs',
    passed: faqsValid,
    importance: 'critical',
    message: faqsValid
      ? `Includes ${faqs.length} structured FAQ accordions.`
      : `Has ${faqs.length} FAQs (recommended between 4 and 6 Q&As).`,
    fixSuggestion: 'Generate 4-6 targeted FAQs addressing common practitioner doubts.',
  })

  // 13. SEO Metadata (Title & Description)
  const metaTitle = post.metaTitle?.trim() || ''
  const metaDesc = post.metaDescription?.trim() || ''
  const seoValid = metaTitle.length >= 30 && metaDesc.length >= 80 && metaDesc.length <= 180
  checks.push({
    id: 'seo_metadata',
    name: 'SEO Meta Tags & Snippets',
    passed: seoValid,
    importance: 'recommended',
    message: seoValid
      ? `SEO metadata optimized (Title: ${metaTitle.length} chars, Desc: ${metaDesc.length} chars).`
      : 'SEO meta title or description needs optimization for Google search snippets.',
    fixSuggestion: 'Ensure metaTitle is 50-60 chars and metaDescription is 130-160 chars.',
  })

  // Calculate Weighted Score
  let score = 0
  const weights: Record<string, number> = {
    critical: 12, // 5 critical checks * 12 = 60
    recommended: 6, // 7 recommended checks * 5.7 = 40
    optional: 0,
  }

  let totalPossible = 0
  for (const c of checks) {
    const w = weights[c.importance] || 5
    totalPossible += w
    if (c.passed) score += w
  }

  const normalizedScore = Math.round((score / totalPossible) * 100)
  const grade: 'A' | 'B' | 'C' | 'D' =
    normalizedScore >= 90 ? 'A' : normalizedScore >= 75 ? 'B' : normalizedScore >= 50 ? 'C' : 'D'

  const criticalIssues = checks
    .filter((c) => !c.passed && c.importance === 'critical')
    .map((c) => c.message)
  const recommendedImprovements = checks
    .filter((c) => !c.passed && c.importance === 'recommended')
    .map((c) => c.message)

  return {
    score: normalizedScore,
    grade,
    totalChecks: checks.length,
    passedCount: checks.filter((c) => c.passed).length,
    checks,
    criticalIssues,
    recommendedImprovements,
    canAutoFix: criticalIssues.length > 0 || recommendedImprovements.length > 0,
  }
}
