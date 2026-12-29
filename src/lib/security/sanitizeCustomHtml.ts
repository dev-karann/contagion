/**
 * Sanitizes admin-authored Custom HTML / Tailwind snippets.
 * Strips executable/embedding tags, inline event handlers, and dangerous URI schemes
 * (including entity-encoded or whitespace-obfuscated variants) while preserving
 * safe layout, typography, media, SVG, and Tailwind `class` attributes.
 */
function decodeHtmlEntitiesForSchemeCheck(val: string): string {
  return val
    .replace(/&#(\d+);?/g, (_, dec) => String.fromCharCode(Number(dec)))
    .replace(/&#x([0-9a-f]+);?/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/&colon;/gi, ':')
    .replace(/[\s\u0000-\u001f]+/g, '')
    .toLowerCase()
}

function isDangerousUri(rawUrl: string): boolean {
  const normalized = decodeHtmlEntitiesForSchemeCheck(rawUrl)
  return (
    normalized.startsWith('javascript:') ||
    normalized.startsWith('vbscript:') ||
    normalized.startsWith('data:text/html')
  )
}

export function sanitizeCustomHtml(html: string): string {
  if (!html) return ''

  let out = html

  // 1. Remove paired dangerous tags and their inner content
  out = out.replace(
    /<\s*(script|style|iframe|object|embed|applet|noscript|foreignobject)\b[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi,
    ''
  )

  // 2. Remove self-closing or unclosed dangerous tags
  out = out.replace(
    /<\s*\/?\s*(script|style|iframe|object|embed|applet|base|meta|link|noscript|foreignobject|animate|animatetransform|set)\b[^>]*\/?>/gi,
    ''
  )

  // 3. Remove inline event handler attributes (e.g. onclick="...", onerror=...)
  out = out.replace(
    /\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi,
    ''
  )

  // 4. Remove srcdoc attributes
  out = out.replace(
    /\s+srcdoc\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi,
    ''
  )

  // 5. Neutralize javascript:, vbscript:, and data:text/html in URL attributes
  out = out.replace(
    /(\s+(?:href|src|xlink:href|action|formaction)\s*=\s*)(["'])([\s\S]*?)\2/gi,
    (full, prefix, quote, val) => (isDangerousUri(val) ? `${prefix}${quote}#${quote}` : full)
  )
  out = out.replace(
    /(\s+(?:href|src|xlink:href|action|formaction)\s*=\s*)([^\s"'>]+)/gi,
    (full, prefix, val) => (isDangerousUri(val) ? `${prefix}"#"` : full)
  )

  return out
}

/**
 * Defense-in-depth for <style dangerouslySetInnerHTML>: prevents </style breakout.
 */
export function sanitizeCompiledCss(css: string): string {
  if (!css) return ''
  return css.replace(/<\s*\/\s*style/gi, '\\3c /style')
}
