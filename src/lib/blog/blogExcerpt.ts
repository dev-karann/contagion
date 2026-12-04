/**
 * Blog Excerpt & In-Short Content Resolver
 *
 * Provides resilient fallbacks and markdown extraction for blog card descriptions
 * and prevents empty or dummy placeholders ("Summary of...") from displaying.
 */

/**
 * Strips markdown, HTML, and shortcode markup from text to produce clean prose.
 */
export function stripMarkdown(markdown: string): string {
  if (!markdown) return ''

  let text = markdown
    // 1. Remove paired shortcodes: [[block:...]] ... [[/block]]
    .replace(/\[\[block:[^\]]*\]\][\s\S]*?\[\[\/block\]\]/gi, ' ')
    // 2. Remove single shortcodes: [[block:...]] or other [[...]]
    .replace(/\[\[[^\]]*\]\]/g, ' ')
    // 3. Remove fenced code blocks
    .replace(/```[\s\S]*?```/g, ' ')
    // 4. Remove image tags: ![alt](url)
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    // 5. Replace links with text: [anchor](url) -> anchor
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    // 6. Remove HTML tags
    .replace(/<[^>]+>/g, ' ')
    // 7. Remove markdown headers (# Title)
    .replace(/^#{1,6}\s+.*$/gm, ' ')
    // 8. Remove blockquote markers (> Quote)
    .replace(/^>\s+/gm, ' ')
    // 9. Remove list markers (- item, * item, 1. item)
    .replace(/^[-*+]\s+/gm, ' ')
    .replace(/^\d+\.\s+/gm, ' ')
    // 10. Remove bold/italic formatting
    .replace(/[*_~`]/g, '')

  // Normalize whitespace
  return text.replace(/\s+/g, ' ').trim()
}

/**
 * Extracts a clean prose excerpt from markdown content, trimmed cleanly at a word boundary.
 */
export function extractExcerptFromMarkdown(markdown: string, maxLength: number = 160): string {
  const clean = stripMarkdown(markdown)
  if (!clean) return ''
  if (clean.length <= maxLength) return clean

  // Truncate at word boundary
  const truncated = clean.substring(0, maxLength)
  const lastSpace = truncated.lastIndexOf(' ')
  if (lastSpace > 50) {
    return truncated.substring(0, lastSpace).trim() + '...'
  }
  return truncated.trim() + '...'
}

/**
 * Checks whether an inShortText is a genuine human or AI-authored editorial summary,
 * and not an empty or dummy placeholder like "Summary of [Title]".
 */
export function hasValidInShort(post: { inShortText?: string | null; title?: string }): boolean {
  const inShort = (post?.inShortText || '').trim()
  if (!inShort || inShort.length < 30) return false

  // Reject dummy auto-generated prefixes
  if (/^summary\s+of\b/i.test(inShort)) return false
  if (/^in\s+short\b/i.test(inShort)) return false

  // Reject if it's just the title repeated
  if (post?.title && inShort.toLowerCase() === post.title.trim().toLowerCase()) return false

  return true
}

/**
 * Resolves the best available description for blog listing cards and previews.
 * Cascades: Genuine inShortText -> Meta Description -> Content Excerpt -> Safe Default.
 */
export function resolveBlogDescription(post: {
  inShortText?: string | null
  showInShortOnPage?: boolean | null
  metaDescription?: string | null
  contentMarkdown?: string | null
  title?: string
}): string {
  // 1. Genuine inShortText (when not hidden on this article)
  if ((post.showInShortOnPage ?? true) && hasValidInShort(post)) {
    return (post.inShortText || '').trim()
  }

  // 2. Genuine metaDescription (if at least 30 chars and not a placeholder)
  const metaDesc = (post?.metaDescription || '').trim()
  if (
    metaDesc.length >= 30 &&
    !/^summary\s+of\b/i.test(metaDesc) &&
    (!post?.title || metaDesc.toLowerCase() !== post.title.trim().toLowerCase())
  ) {
    return metaDesc
  }

  // 3. Auto-extract from article content
  if (post?.contentMarkdown) {
    const excerpt = extractExcerptFromMarkdown(post.contentMarkdown, 160)
    if (excerpt && excerpt.length >= 25) {
      return excerpt
    }
  }

  // 4. Safe informative fallback
  return `Comprehensive guide, practical frameworks, and tactical takeaways on ${post?.title || 'AI product design'} from Studio Incubator.`
}
