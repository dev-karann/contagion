/**
 * Automatic Table of Contents Extractor
 * Extracts H2 and H3 headings from markdown or HTML content,
 * generating slugified IDs for smooth scroll-spying in the Left Sidebar.
 */

export interface ExtractedTocItem {
  id: string
  title: string
  level: 2 | 3
}

export function extractTocFromMarkdown(content: string): ExtractedTocItem[] {
  if (!content) return []

  const items: ExtractedTocItem[] = []
  const existingIds = new Map<string, number>()

  // Split lines to find markdown headings (## or ###)
  const lines = content.split('\n')

  for (const line of lines) {
    const trimmed = line.trim()

    // 1. Markdown H2 (## Title) or H3 (### Title)
    const mdMatch = /^(#{2,3})\s+(.+)$/.exec(trimmed)
    if (mdMatch) {
      const level = mdMatch[1].length as 2 | 3
      let rawTitle = mdMatch[2].trim()

      // Strip markdown bold/italic/links if present in heading
      rawTitle = rawTitle.replace(/\*\*(.*?)\*\*/g, '$1')
      rawTitle = rawTitle.replace(/\*(.*?)\*/g, '$1')
      rawTitle = rawTitle.replace(/\[(.*?)\]\(.*?\)/g, '$1')
      rawTitle = rawTitle.replace(/`([^`]+)`/g, '$1')

      const id = generateUniqueSlug(rawTitle, existingIds)
      items.push({ id, title: rawTitle, level })
      continue
    }

    // 2. HTML <h2> or <h3>
    const htmlMatch = /<h([23])(?:\s+id=["']([^"']+)["'])?[^>]*>(.*?)<\/h\1>/i.exec(trimmed)
    if (htmlMatch) {
      const level = parseInt(htmlMatch[1], 10) as 2 | 3
      const explicitId = htmlMatch[2]
      const rawTitle = htmlMatch[3].replace(/<[^>]+>/g, '').trim()

      const id = explicitId || generateUniqueSlug(rawTitle, existingIds)
      if (explicitId) {
        existingIds.set(explicitId, (existingIds.get(explicitId) || 0) + 1)
      }

      items.push({ id, title: rawTitle, level })
    }
  }

  return items
}

function generateUniqueSlug(title: string, existingIds: Map<string, number>): string {
  // Convert title to URL-safe slug
  let slug = title
    .toLowerCase()
    .replace(/[^\w\s-]/g, '') // remove non-word chars except space & dash
    .trim()
    .replace(/\s+/g, '-') // replace spaces with dashes

  if (!slug) slug = 'section'

  const count = existingIds.get(slug) || 0
  existingIds.set(slug, count + 1)

  return count === 0 ? slug : `${slug}-${count}`
}
