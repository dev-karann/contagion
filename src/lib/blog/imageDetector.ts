/**
 * Image Detector & Replacer for Blog Editor
 * Scans markdown, HTML, and component shortcodes for image references,
 * allowing 1-click replacement via the Studio Incubator Media Library.
 */

export interface DetectedBlogImage {
  id: string
  type: 'featured' | 'markdown' | 'html' | 'shortcode'
  originalUrl: string
  altText?: string
  label: string
  contextSnippet?: string
}

export function detectBlogImages(
  markdown: string,
  featuredImage?: string | null
): DetectedBlogImage[] {
  const detected: DetectedBlogImage[] = []
  const seenUrls = new Set<string>()

  // 1. Featured Image
  if (featuredImage && featuredImage.trim()) {
    detected.push({
      id: 'img-featured',
      type: 'featured',
      originalUrl: featuredImage,
      altText: 'Featured Header Image',
      label: 'Featured Header Image',
      contextSnippet: 'Top hero featured image',
    })
    seenUrls.add(featuredImage)
  }

  if (!markdown) return detected

  // 2. Shortcode imageSrc attributes (e.g. imageSrc="/images/...")
  const shortcodeRegex = /(?:imageSrc|src)\s*=\s*["']([^"']+)["']/g
  let match: RegExpExecArray | null
  let shortcodeIdx = 1

  while ((match = shortcodeRegex.exec(markdown)) !== null) {
    const url = match[1]
    if (url && !seenUrls.has(url) && url !== featuredImage) {
      detected.push({
        id: `img-shortcode-${shortcodeIdx++}`,
        type: 'shortcode',
        originalUrl: url,
        label: `Component Block Image #${shortcodeIdx - 1}`,
        contextSnippet: match[0],
      })
      seenUrls.add(url)
    }
  }

  // 3. Markdown images: ![alt](url)
  const mdRegex = /!\[([^\]]*)\]\(([^)]+)\)/g
  let mdIdx = 1

  while ((match = mdRegex.exec(markdown)) !== null) {
    const alt = match[1]
    const url = match[2].trim()
    if (url && !seenUrls.has(url)) {
      detected.push({
        id: `img-md-${mdIdx++}`,
        type: 'markdown',
        originalUrl: url,
        altText: alt,
        label: alt ? `Image: "${alt}"` : `Markdown Image #${mdIdx - 1}`,
        contextSnippet: match[0],
      })
      seenUrls.add(url)
    }
  }

  // 4. HTML <img> tags
  const htmlRegex = /<img[^>]+src=["']([^"']+)["'][^>]*>/gi
  let htmlIdx = 1

  while ((match = htmlRegex.exec(markdown)) !== null) {
    const tag = match[0]
    const url = match[1]
    const altMatch = /alt=["']([^"']*)["']/i.exec(tag)
    const alt = altMatch ? altMatch[1] : undefined

    if (url && !seenUrls.has(url)) {
      detected.push({
        id: `img-html-${htmlIdx++}`,
        type: 'html',
        originalUrl: url,
        altText: alt,
        label: alt ? `HTML Image: "${alt}"` : `HTML Image #${htmlIdx - 1}`,
        contextSnippet: tag,
      })
      seenUrls.add(url)
    }
  }

  return detected
}

/**
 * Replace all occurrences of an image URL in markdown content,
 * safely updating markdown syntax, shortcodes, or HTML tags.
 */
export function replaceBlogImageInContent(
  markdown: string,
  oldUrl: string,
  newUrl: string,
  newAlt?: string
): string {
  if (!markdown || !oldUrl || !newUrl) return markdown

  let updated = markdown

  // 1. Replace shortcode properties
  const shortcodeRegex = new RegExp(`(imageSrc|src)\\s*=\\s*["']${escapeRegex(oldUrl)}["']`, 'g')
  updated = updated.replace(shortcodeRegex, `$1="${newUrl}"`)

  // 2. Replace markdown images
  if (newAlt !== undefined && newAlt.trim()) {
    const mdAltRegex = new RegExp(`!\\[[^\\]]*\\]\\(${escapeRegex(oldUrl)}\\)`, 'g')
    updated = updated.replace(mdAltRegex, `![${newAlt}](${newUrl})`)
  } else {
    const mdRegex = new RegExp(`(!\\[[^\\]]*\\]\\()${escapeRegex(oldUrl)}(\\))`, 'g')
    updated = updated.replace(mdRegex, `$1${newUrl}$2`)
  }

  // 3. Replace direct URL mentions (e.g. in HTML or text)
  updated = updated.split(oldUrl).join(newUrl)

  return updated
}

function escapeRegex(string: string): string {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}
