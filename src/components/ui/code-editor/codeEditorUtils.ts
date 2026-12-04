/**
 * Utility functions for the reusable CodeEditor component
 * Handles code folding, find & replace, JSON formatting, and error pinpointing.
 */

export interface FoldableRegion {
  id: string
  startLine: number // 1-based line number
  endLine: number   // 1-based line number
  lineCount: number
  kind: 'brace' | 'bracket'
  preview: string
}

export interface MatchLocation {
  start: number // character index
  end: number
  line: number  // 1-based
  col: number   // 1-based
}

/**
 * Detects foldable multi-line blocks (e.g. matching { ... }, [ ... ], and HTML tags) in code
 */
export function findFoldableRegions(code: string, language = 'json'): FoldableRegion[] {
  if (!code) return []

  const lines = code.split(/\r\n|\r|\n/)
  const regions: FoldableRegion[] = []

  // HTML & Custom SVG/Block tag folding: any tag that opens on one line and closes on another
  if (language === 'html' || language === 'markdown') {
    const htmlStack: Array<{ tag: string; startLine: number; preview: string }> = []
    const VOID_ELEMENTS = new Set([
      'area',
      'base',
      'br',
      'col',
      'embed',
      'hr',
      'img',
      'input',
      'link',
      'meta',
      'param',
      'source',
      'track',
      'wbr',
    ])

    for (let lineIdx = 0; lineIdx < lines.length; lineIdx++) {
      const lineNum = lineIdx + 1
      const lineText = lines[lineIdx]

      // Multi-line HTML Comments: <!-- ... -->
      if (lineText.includes('<!--') && !lineText.includes('-->')) {
        const trimmed = lineText.trim()
        htmlStack.push({
          tag: '!--comment',
          startLine: lineNum,
          preview: trimmed.length > 40 ? trimmed.slice(0, 37) + '...' : trimmed,
        })
      }
      if (lineText.includes('-->')) {
        for (let sIdx = htmlStack.length - 1; sIdx >= 0; sIdx--) {
          if (htmlStack[sIdx].tag === '!--comment') {
            const popped = htmlStack.splice(sIdx, 1)[0]
            if (lineNum > popped.startLine) {
              regions.push({
                id: `fold-comment-${popped.startLine}-${lineNum}`,
                startLine: popped.startLine,
                endLine: lineNum,
                lineCount: lineNum - popped.startLine,
                kind: 'brace',
                preview: popped.preview,
              })
            }
            break
          }
        }
      }

      // Find opening tags: <tag ...>
      const openMatches = lineText.matchAll(/<([a-zA-Z0-9_-]+)(\s+[^>]*)?>/g)
      for (const m of openMatches) {
        const tagName = m[1].toLowerCase()
        const fullMatch = m[0]
        // Skip self-closing or void elements
        if (
          !VOID_ELEMENTS.has(tagName) &&
          !fullMatch.endsWith('/>')
        ) {
          // If the tag is closed on the same line, don't fold
          const closeRegex = new RegExp(`</${tagName}>`, 'i')
          if (!closeRegex.test(lineText.slice(m.index + fullMatch.length))) {
            const trimmed = lineText.trim()
            htmlStack.push({
              tag: tagName,
              startLine: lineNum,
              preview: trimmed.length > 40 ? trimmed.slice(0, 37) + '...' : trimmed,
            })
          }
        }
      }

      // Find closing tags: </tag>
      const closeMatches = lineText.matchAll(/<\/([a-zA-Z0-9_-]+)>/g)
      for (const m of closeMatches) {
        const tagName = m[1].toLowerCase()
        for (let sIdx = htmlStack.length - 1; sIdx >= 0; sIdx--) {
          if (htmlStack[sIdx].tag === tagName) {
            const popped = htmlStack.splice(sIdx, 1)[0]
            if (lineNum > popped.startLine) {
              regions.push({
                id: `fold-html-${popped.startLine}-${lineNum}`,
                startLine: popped.startLine,
                endLine: lineNum,
                lineCount: lineNum - popped.startLine,
                kind: 'brace',
                preview: popped.preview,
              })
            }
            break
          }
        }
      }
    }
  }

  // Markdown-specific folding: Shortcodes ([[block:...]] ... [[/block]]) and Fenced Code Blocks (```)
  if (language === 'markdown') {
    // 1. Shortcode blocks [[block:...]] ... [[/block]]
    const shortcodeStack: Array<{ startLine: number; preview: string }> = []
    for (let lineIdx = 0; lineIdx < lines.length; lineIdx++) {
      const lineNum = lineIdx + 1
      const lineText = lines[lineIdx]

      if (/\[\[block:[^\]]+\]\]/i.test(lineText) && !lineText.includes('[[/block]]')) {
        const trimmed = lineText.trim()
        shortcodeStack.push({
          startLine: lineNum,
          preview: trimmed.length > 40 ? trimmed.slice(0, 37) + '...' : trimmed,
        })
      }

      if (lineText.includes('[[/block]]') && shortcodeStack.length > 0) {
        const popped = shortcodeStack.pop()!
        if (lineNum > popped.startLine) {
          regions.push({
            id: `fold-shortcode-${popped.startLine}-${lineNum}`,
            startLine: popped.startLine,
            endLine: lineNum,
            lineCount: lineNum - popped.startLine,
            kind: 'brace',
            preview: popped.preview,
          })
        }
      }
    }

    // 2. Fenced code blocks ```lang ... ```
    let inFencedBlock: { startLine: number; preview: string } | null = null
    for (let lineIdx = 0; lineIdx < lines.length; lineIdx++) {
      const lineNum = lineIdx + 1
      const lineText = lines[lineIdx].trim()

      if (lineText.startsWith('```')) {
        if (!inFencedBlock) {
          inFencedBlock = {
            startLine: lineNum,
            preview: lineText,
          }
        } else {
          if (lineNum > inFencedBlock.startLine) {
            regions.push({
              id: `fold-fenced-${inFencedBlock.startLine}-${lineNum}`,
              startLine: inFencedBlock.startLine,
              endLine: lineNum,
              lineCount: lineNum - inFencedBlock.startLine,
              kind: 'brace',
              preview: inFencedBlock.preview,
            })
          }
          inFencedBlock = null
        }
      }
    }

    // For markdown, sort regions and return without running raw JSON brace/bracket folding
    return regions.sort((a, b) => a.startLine - b.startLine)
  }

  // Braces and brackets folding (for JSON, CSS <style>, and JavaScript)
  const stack: Array<{
    char: '{' | '['
    startLine: number
    preview: string
  }> = []

  let inString = false
  let isEscaped = false

  for (let lineIdx = 0; lineIdx < lines.length; lineIdx++) {
    const lineNum = lineIdx + 1
    const lineText = lines[lineIdx]

    for (let charIdx = 0; charIdx < lineText.length; charIdx++) {
      const char = lineText[charIdx]

      if (isEscaped) {
        isEscaped = false
        continue
      }

      if (char === '\\') {
        isEscaped = true
        continue
      }

      if (char === '"' || (language === 'html' && char === "'")) {
        inString = !inString
        continue
      }

      if (inString) continue

      if (char === '{' || char === '[') {
        const trimmed = lineText.trim()
        const preview = trimmed.length > 40 ? trimmed.slice(0, 37) + '...' : trimmed
        stack.push({
          char,
          startLine: lineNum,
          preview,
        })
      } else if (char === '}' || char === ']') {
        const matchingChar = char === '}' ? '{' : '['
        for (let sIdx = stack.length - 1; sIdx >= 0; sIdx--) {
          if (stack[sIdx].char === matchingChar) {
            const popped = stack.splice(sIdx, 1)[0]
            if (lineNum > popped.startLine) {
              regions.push({
                id: `fold-${popped.startLine}-${lineNum}`,
                startLine: popped.startLine,
                endLine: lineNum,
                lineCount: lineNum - popped.startLine,
                kind: popped.char === '{' ? 'brace' : 'bracket',
                preview: popped.preview,
              })
            }
            break
          }
        }
      }
    }
  }

  // Deduplicate regions by startLine (keep the outermost / largest region to avoid collapse collisions)
  const uniqueRegions = new Map<number, FoldableRegion>()
  for (const r of regions) {
    const existing = uniqueRegions.get(r.startLine)
    if (!existing || r.lineCount > existing.lineCount) {
      uniqueRegions.set(r.startLine, r)
    }
  }

  // Sort regions by startLine ascending
  return Array.from(uniqueRegions.values()).sort((a, b) => a.startLine - b.startLine)
}

/**
 * Finds all occurrences of a search string within code
 */
export function findMatches(
  code: string,
  query: string,
  caseSensitive = false
): MatchLocation[] {
  if (!query || !code) return []

  const matches: MatchLocation[] = []
  const targetCode = caseSensitive ? code : code.toLowerCase()
  const targetQuery = caseSensitive ? query : query.toLowerCase()
  const qLen = targetQuery.length

  let pos = 0
  while ((pos = targetCode.indexOf(targetQuery, pos)) !== -1) {
    // Calculate line and column
    const before = code.slice(0, pos)
    const lines = before.split(/\r\n|\r|\n/)
    const line = lines.length
    const col = lines[lines.length - 1].length + 1

    matches.push({
      start: pos,
      end: pos + qLen,
      line,
      col,
    })

    pos += qLen
  }

  return matches
}

/**
 * Prettifies JSON code with 2-space indentation
 */
export function formatJson(code: string): { formatted: string; error: string | null } {
  try {
    const parsed = JSON.parse(code)
    return {
      formatted: JSON.stringify(parsed, null, 2),
      error: null,
    }
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Invalid JSON format'
    return {
      formatted: code,
      error: message,
    }
  }
}

/**
 * Prettifies HTML code with standard indentation
 */
export function formatHtml(html: string): { formatted: string; error: string | null } {
  try {
    const tab = '  '
    let indent = 0
    // Separate tags and template variables onto clean lines while preserving inline text
    const clean = html
      .replace(/(\{\{[^}]+\}\})(<)/g, '$1\n$2')
      .replace(/(>)\s*(\{\{[^}]+\}\})/g, '$1\n$2')
      .replace(/(<!doctype[^>]*>)\s*(<)/gi, '$1\n$2')
      .replace(/>\s*</g, '>\n<')
      .replace(/\r\n/g, '\n')
    const rawLines = clean.split('\n')
    const formattedLines: string[] = []

    for (const raw of rawLines) {
      const line = raw.trim()
      if (!line) continue

      // Closing tag: </tag>
      if (line.match(/^<\/[^>]+>/)) {
        indent = Math.max(0, indent - 1)
      }

      formattedLines.push(tab.repeat(indent) + line)

      // Opening tag that is not self-closing and not void element
      if (
        line.match(/^<[^\/!][^>]*[^\/]>/) &&
        !line.match(/^<(img|hr|br|input|meta|link)[^>]*>/i) &&
        !line.match(/<[^\/!][^>]*>[^<]+<\/[^>]+>/) // inline closed e.g. <b>text</b>
      ) {
        indent++
      }
    }

    return {
      formatted: formattedLines.join('\n'),
      error: null,
    }
  } catch (err: unknown) {
    return {
      formatted: html,
      error: err instanceof Error ? err.message : 'Failed to format HTML',
    }
  }
}

/**
 * Minifies JSON code onto a single compact string
 */
export function minifyJson(code: string): { minified: string; error: string | null } {
  try {
    const parsed = JSON.parse(code)
    return {
      minified: JSON.stringify(parsed),
      error: null,
    }
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Invalid JSON format'
    return {
      minified: code,
      error: message,
    }
  }
}

/**
 * Parses JSON error and extracts line and column position
 */
export function getJsonErrorDetails(code: string): {
  message: string
  line: number | null
  col: number | null
} | null {
  if (!code || !code.trim()) return null

  try {
    JSON.parse(code)
    return null
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'JSON parse error'

    // Chrome/V8 message format: "Unexpected token '}' at position 123 (line 12 column 5)"
    const lineColMatch = msg.match(/line\s+(\d+)\s+column\s+(\d+)/i)
    if (lineColMatch) {
      return {
        message: msg,
        line: parseInt(lineColMatch[1], 10),
        col: parseInt(lineColMatch[2], 10),
      }
    }

    // Node/V8 position format: "Unexpected token '}' at position 123"
    const posMatch = msg.match(/position\s+(\d+)/i)
    if (posMatch) {
      const pos = parseInt(posMatch[1], 10)
      const before = code.slice(0, pos)
      const lines = before.split(/\r\n|\r|\n/)
      return {
        message: msg,
        line: lines.length,
        col: lines[lines.length - 1].length + 1,
      }
    }

    return {
      message: msg,
      line: null,
      col: null,
    }
  }
}

export interface CollapsedCodeResult {
  displayCode: string
  visibleLineNumbers: number[]
  foldedBlocks: Map<string, string>
}

/**
 * Collapses multi-line regions (HTML tags, JSON braces/brackets, markdown blocks)
 * into a single summary line and returns the mapped visible line numbers for the gutter.
 */
export function collapseCode(
  code: string,
  foldedStartLines: Set<number>,
  language = 'json',
  regions?: FoldableRegion[]
): CollapsedCodeResult {
  const rawLines = code ? code.split(/\r\n|\r|\n/) : []
  if (!code || foldedStartLines.size === 0) {
    return {
      displayCode: code,
      visibleLineNumbers: rawLines.map((_, i) => i + 1),
      foldedBlocks: new Map(),
    }
  }

  const allRegions = regions || findFoldableRegions(code, language)
  const activeRegions = allRegions
    .filter((r) => foldedStartLines.has(r.startLine))
    .sort((a, b) => a.startLine - b.startLine)

  // Filter out nested regions if an ancestor region is already folded
  const topRegions: FoldableRegion[] = []
  let currentEnd = -1
  for (const r of activeRegions) {
    if (r.startLine > currentEnd) {
      topRegions.push(r)
      currentEnd = r.endLine
    }
  }

  const regionByStart = new Map(topRegions.map((r) => [r.startLine, r]))
  const displayLines: string[] = []
  const visibleLineNumbers: number[] = []
  const foldedBlocks = new Map<string, string>()

  let lineIdx = 0
  while (lineIdx < rawLines.length) {
    const lineNum = lineIdx + 1
    const region = regionByStart.get(lineNum)

    if (region && region.endLine > region.startLine && region.endLine <= rawLines.length) {
      const hiddenContent = rawLines.slice(region.startLine, region.endLine).join('\n')
      const token = `«FOLD:${region.startLine}»`
      foldedBlocks.set(token, hiddenContent)

      const startLineText = rawLines[lineIdx]
      const lastLineTrimmed = rawLines[region.endLine - 1].trim()
      const marker =
        language === 'html' || language === 'markdown'
          ? ` <!-- ... +${region.lineCount} lines */ ${lastLineTrimmed} ${token} -->`
          : ` /* ... +${region.lineCount} lines */ ${lastLineTrimmed} ${token}`

      displayLines.push(`${startLineText}${marker}`)
      visibleLineNumbers.push(lineNum)

      lineIdx = region.endLine
    } else {
      displayLines.push(rawLines[lineIdx])
      visibleLineNumbers.push(lineNum)
      lineIdx++
    }
  }

  return {
    displayCode: displayLines.join('\n'),
    visibleLineNumbers,
    foldedBlocks,
  }
}

/**
 * Restores folded content back into the full code string when edits occur.
 */
export function expandCode(displayCode: string, foldedBlocks: Map<string, string>): string {
  if (!foldedBlocks || foldedBlocks.size === 0) return displayCode
  let result = displayCode
  for (const [token, hiddenContent] of foldedBlocks.entries()) {
    const escapedToken = token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const regex = new RegExp(`\\s*(?:<!--|/\\*).*?${escapedToken}.*?(?:-->|\\*/)?`)
    result = result.replace(regex, '\n' + hiddenContent)
  }
  return result
}
