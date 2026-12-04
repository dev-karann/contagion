/**
 * Shared HTML & Email Content Utilities
 * Used by form email dispatchers, SMTP relays, and test senders.
 */

export function isCompleteHtmlDocument(content: string): boolean {
  if (!content) return false
  return /<!doctype\b|<html\b|<body\b/i.test(content)
}

export function hasHtmlMarkup(content: string): boolean {
  if (!content) return false
  return /<(?:!doctype|html|head|body|table|tbody|thead|tr|td|th|div|p|h[1-6]|span|a|img|ul|ol|li|br|hr|style|section|strong|em|b|i)\b[^>]*>/i.test(
    content
  )
}

/**
 * Converts HTML emails (including ones with <head>/<style> CSS rules) into readable plain text
 * for the MIME text/plain fallback without leaking raw CSS/HTML markup.
 */
export function htmlToPlainText(html: string): string {
  if (!html) return ''
  return html
    .replace(/<head\b[^>]*>[\s\S]*?<\/head>/gi, '')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(?:p|div|tr|li|h[1-6]|section|header|footer|table)>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

/**
 * Safely prepares outbound HTML for Website Form templates:
 * - Complete HTML docs (`<!doctype>`, `<html>`, `<body>`) are preserved verbatim without wrapping or <br/> injection.
 * - HTML fragments (`<table>`, `<div>`, `<p>`, etc.) are wrapped in a minimal responsive HTML5 shell without altering markup.
 * - Plain text bodies are cleanly formatted into paragraphs inside the Studio Incubator branded container.
 */
export function prepareFormEmailHtml(params: {
  body: string
  subject: string
  studioName: string
  studioAddress: string
  studioPhone: string
  studioEmail: string
}): string {
  const { body, subject, studioName, studioAddress, studioPhone, studioEmail } = params
  const trimmed = (body || '').trim()

  if (isCompleteHtmlDocument(trimmed)) {
    return body
  }

  if (hasHtmlMarkup(trimmed)) {
    return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
</head>
<body style="margin: 0; padding: 0; background-color: #ffffff; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #132855;">
  ${body}
</body>
</html>`
  }

  const paragraphsHtml = body
    .split(/\n\s*\n/)
    .filter((p) => p.trim().length > 0)
    .map(
      (p) =>
        `<p style="margin: 0 0 14px; font-size: 14.5px; line-height: 1.6; color: #2d3748;">${p.trim().replace(/\n/g, '<br/>')}</p>`
    )
    .join('')

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
</head>
<body style="margin: 0; padding: 16px; background-color: #f4f4f4; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
  <div style="max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 16px; border: 1px solid #e8effb; overflow: hidden;">
    <div style="background: #132855; padding: 22px 28px; border-bottom: 3px solid #fffc6a;">
      <span style="font-size: 18px; font-weight: 800; color: #ffffff; letter-spacing: -0.02em;">${studioName}</span>
    </div>
    <div style="padding: 26px 28px 22px;">
      <h2 style="margin: 0 0 16px; font-size: 19px; font-weight: 700; color: #132855; letter-spacing: -0.02em;">${subject}</h2>
      ${paragraphsHtml}
    </div>
    <div style="background: #f8fafc; padding: 16px 28px; border-top: 1px solid #e8effb; font-size: 12px; line-height: 1.5; color: #7f8699;">
      <p style="margin: 0 0 4px;"><strong>${studioName}</strong> · ${studioAddress}</p>
      <p style="margin: 0;">Phone: ${studioPhone} · Email: ${studioEmail}</p>
    </div>
  </div>
</body>
</html>`
}
