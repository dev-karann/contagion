/**
 * Modular parser and serializer for Blog Preview direct inline editing.
 * Correctly isolates custom shortcodes, container blocks, and custom HTML/SVG
 * so they are never broken into pieces by line breaks.
 * Only text (headings, paragraphs, quotes) and images are directly editable.
 */

export interface PreviewEditableBlock {
  id: string
  type: 'h2' | 'h3' | 'blockquote' | 'paragraph' | 'image' | 'component' | 'table' | 'list'
  prefix: string
  content: string
  raw: string
  isIntro: boolean
}

/**
 * Regex matching container blocks: [[block:NAME PROPS]]CONTENT[[/block]]
 * or self-closing blocks: [[block:NAME PROPS /]]
 */
const SHORTCODE_REGEX =
  /\[\[block:([a-zA-Z0-9_-]+)(?:\s+([^\]]*?))?\]\]((?:(?!\[\[block:)[\s\S])*?)\[\[\/block\]\]|\[\[block:([a-zA-Z0-9_-]+)(?:\s+([^\]]*?))?\s*\/?\]\]/g

export function parseContentToEditableBlocks(markdown: string): {
  introBlocks: PreviewEditableBlock[]
  mainBlocks: PreviewEditableBlock[]
  allBlocks: PreviewEditableBlock[]
} {
  if (!markdown) {
    return { introBlocks: [], mainBlocks: [], allBlocks: [] }
  }

  const allBlocks: PreviewEditableBlock[] = []
  let foundFirstH2 = false
  let blockCounter = 0

  // Helper to parse pure prose sections between shortcode components
  const parseProseSection = (proseText: string) => {
    const rawParagraphs = proseText.split(/\n\n+/).filter(Boolean)

    for (const p of rawParagraphs) {
      const trimmed = p.trim()
      if (!trimmed) continue
      const id = `pblock-${blockCounter++}`

      // H2 Heading
      if (trimmed.startsWith('## ')) {
        foundFirstH2 = true
        allBlocks.push({
          id,
          type: 'h2',
          prefix: '## ',
          content: trimmed.replace(/^##\s+/, ''),
          raw: trimmed,
          isIntro: false,
        })
        continue
      }

      // H3 Heading
      if (trimmed.startsWith('### ')) {
        allBlocks.push({
          id,
          type: 'h3',
          prefix: '### ',
          content: trimmed.replace(/^###\s+/, ''),
          raw: trimmed,
          isIntro: !foundFirstH2,
        })
        continue
      }

      // Blockquote
      if (trimmed.startsWith('> ') || trimmed.startsWith('>')) {
        allBlocks.push({
          id,
          type: 'blockquote',
          prefix: '> ',
          content: trimmed.replace(/^>\s*/gm, ''),
          raw: trimmed,
          isIntro: !foundFirstH2,
        })
        continue
      }

      // Standalone Markdown Image
      if (/^!\[([^\]]*)\]\(([^)]+)\)$/.test(trimmed)) {
        allBlocks.push({
          id,
          type: 'image',
          prefix: '',
          content: trimmed,
          raw: trimmed,
          isIntro: !foundFirstH2,
        })
        continue
      }

      // Markdown Table
      if (trimmed.startsWith('|') && trimmed.includes('\n|')) {
        allBlocks.push({
          id,
          type: 'table',
          prefix: '',
          content: trimmed,
          raw: trimmed,
          isIntro: !foundFirstH2,
        })
        continue
      }

      // Unordered or Ordered List
      if (/^[-*]\s+/.test(trimmed) || /^\d+\.\s+/.test(trimmed)) {
        allBlocks.push({
          id,
          type: 'list',
          prefix: '',
          content: trimmed,
          raw: trimmed,
          isIntro: !foundFirstH2,
        })
        continue
      }

      // Standard Paragraph Prose
      allBlocks.push({
        id,
        type: 'paragraph',
        prefix: '',
        content: trimmed,
        raw: trimmed,
        isIntro: !foundFirstH2,
      })
    }
  }

  // Tokenize document by shortcode components first to keep custom HTML / SVG atomic
  let lastIndex = 0
  let match: RegExpExecArray | null

  SHORTCODE_REGEX.lastIndex = 0
  while ((match = SHORTCODE_REGEX.exec(markdown)) !== null) {
    const matchIndex = match.index

    // 1. Parse prose before this component
    if (matchIndex > lastIndex) {
      const prose = markdown.substring(lastIndex, matchIndex)
      parseProseSection(prose)
    }

    // 2. Add component as an atomic, non-editable block
    const rawComponent = match[0]
    allBlocks.push({
      id: `comp-${blockCounter++}`,
      type: 'component',
      prefix: '',
      content: rawComponent,
      raw: rawComponent,
      isIntro: !foundFirstH2,
    })

    lastIndex = matchIndex + rawComponent.length
  }

  // 3. Parse remaining prose after the last component
  if (lastIndex < markdown.length) {
    const remainingProse = markdown.substring(lastIndex)
    parseProseSection(remainingProse)
  }

  const introBlocks = allBlocks.filter((b) => b.isIntro)
  const mainBlocks = allBlocks.filter((b) => !b.isIntro)

  return { introBlocks, mainBlocks, allBlocks }
}

/**
 * Re-serializes blocks back into standard Markdown string.
 */
export function serializeEditableBlocks(blocks: PreviewEditableBlock[]): string {
  return blocks
    .map((b) => {
      if (
        b.type === 'component' ||
        b.type === 'image' ||
        b.type === 'table' ||
        b.type === 'list'
      ) {
        return b.raw
      }
      return `${b.prefix}${b.content.trim()}`
    })
    .join('\n\n')
}
