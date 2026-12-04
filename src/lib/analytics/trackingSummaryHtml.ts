export interface TrackingSummaryEntry {
  label: string
  value: string
  mono?: boolean
}

export interface AttributionTouchLike {
  utm_source?: string | null
  utm_medium?: string | null
  utm_campaign?: string | null
  utm_term?: string | null
  utm_content?: string | null
  gclid?: string | null
  gbraid?: string | null
  wbraid?: string | null
  fbclid?: string | null
  msclkid?: string | null
  ttclid?: string | null
  adgroup?: string | null
  keyword?: string | null
  landing_page?: string | null
  referrer?: string | null
  timestamp?: string | null
}

function escapeHtml(raw: unknown): string {
  return String(raw ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function cleanTrackingStr(val: unknown): string {
  if (val === undefined || val === null || typeof val === 'object') return ''
  const str = String(val).trim()
  if (!str || str === '$undefined' || str === 'undefined' || str === 'null') return ''
  return str
}

function asTouchObj(val: unknown): AttributionTouchLike | null {
  if (!val) return null
  if (typeof val === 'string') {
    const trimmed = val.trim()
    if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
      try {
        const parsed = JSON.parse(trimmed)
        return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
          ? (parsed as AttributionTouchLike)
          : null
      } catch {
        return null
      }
    }
    return null
  }
  if (typeof val !== 'object' || Array.isArray(val)) return null
  return val as AttributionTouchLike
}

const LEAD_TRACKING_DATA_KEYS = new Set([
  'gclid',
  'fbclid',
  'gbraid',
  'wbraid',
  'ttclid',
  'msclkid',
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_term',
  'utm_content',
  'adgroup',
  'keyword',
  'landing_page',
  'referrer',
  'form_origin',
  'form_route',
  'first_touch_attribution',
  'last_touch_attribution',
  'firsttouchattribution',
  'lasttouchattribution',
])

export function isTrackingDataKey(key: string): boolean {
  return LEAD_TRACKING_DATA_KEYS.has(key.toLowerCase().trim())
}

/**
 * Extracts non-empty structured fields from a first/last touch object for clean UI display.
 */
export function extractTouchSummaryItems(rawTouch: unknown): TrackingSummaryEntry[] {
  const touch = asTouchObj(rawTouch)
  if (!touch) return []

  const items: TrackingSummaryEntry[] = []
  const src = cleanTrackingStr(touch.utm_source)
  const med = cleanTrackingStr(touch.utm_medium)
  if (src && med) {
    items.push({ label: 'Source / Medium', value: `${src} / ${med}` })
  } else if (src || med) {
    items.push({ label: src ? 'Source' : 'Medium', value: src || med })
  }

  const cmp = cleanTrackingStr(touch.utm_campaign)
  if (cmp) items.push({ label: 'Campaign', value: cmp })

  const content = cleanTrackingStr(touch.utm_content)
  if (content) items.push({ label: 'Content', value: content })

  const adgroup = cleanTrackingStr(touch.adgroup)
  if (adgroup) items.push({ label: 'Ad Group', value: adgroup })

  const term = cleanTrackingStr(touch.utm_term || touch.keyword)
  if (term) items.push({ label: 'Keyword', value: term })

  const clickId = cleanTrackingStr(
    touch.gclid || touch.fbclid || touch.gbraid || touch.wbraid || touch.msclkid || touch.ttclid
  )
  if (clickId) items.push({ label: 'Click ID', value: clickId, mono: true })

  const page = cleanTrackingStr(touch.landing_page)
  if (page) items.push({ label: 'Landing Page', value: page, mono: true })

  const ref = cleanTrackingStr(touch.referrer)
  if (ref) items.push({ label: 'Referrer', value: ref })

  const ts = formatIstTimestamp(touch.timestamp)
  if (ts) items.push({ label: 'Captured', value: `${ts} IST` })

  return items
}

function formatIstTimestamp(iso?: string | null): string {
  const clean = cleanTrackingStr(iso)
  if (!clean) return ''
  const dt = new Date(clean)
  if (isNaN(dt.getTime())) return clean
  try {
    return dt.toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    })
  } catch {
    return clean
  }
}

function formatTouchSummary(touch: AttributionTouchLike | null): string {
  if (!touch) return ''
  const src = cleanTrackingStr(touch.utm_source)
  const med = cleanTrackingStr(touch.utm_medium)
  const cmp = cleanTrackingStr(touch.utm_campaign)
  const clickId = cleanTrackingStr(touch.gclid || touch.fbclid || touch.gbraid || touch.wbraid)
  const page = cleanTrackingStr(touch.landing_page)
  const ts = formatIstTimestamp(touch.timestamp)

  const parts: string[] = []
  if (src && med) parts.push(`${src} / ${med}`)
  else if (src) parts.push(src)
  if (cmp) parts.push(`campaign: ${cmp}`)
  if (clickId) parts.push(`click ID captured`)
  if (page) parts.push(`on ${page}`)
  if (ts) parts.push(`(${ts} IST)`)

  return parts.join(' · ')
}

/**
 * Extracts all populated campaign attribution, click IDs, and first/last touch telemetry
 * into ordered rows suitable for HTML tables or plain text alerts.
 */
export function buildTrackingEntries(
  data: Record<string, unknown>,
  options?: { includeTouchSummaries?: boolean }
): TrackingSummaryEntry[] {
  const includeTouchSummaries = options?.includeTouchSummaries ?? true
  const entries: TrackingSummaryEntry[] = []

  const directSpecs: Array<{ key: string; label: string; mono?: boolean }> = [
    { key: 'utm_source', label: 'UTM Source' },
    { key: 'utm_medium', label: 'UTM Medium' },
    { key: 'utm_campaign', label: 'UTM Campaign' },
    { key: 'utm_content', label: 'UTM Content' },
    { key: 'adgroup', label: 'Ad Group' },
  ]

  for (const spec of directSpecs) {
    const val = cleanTrackingStr(data[spec.key])
    if (val) entries.push({ label: spec.label, value: val, mono: spec.mono })
  }

  const term = cleanTrackingStr(data.utm_term)
  const keyword = cleanTrackingStr(data.keyword)
  if (term && keyword && term.toLowerCase() === keyword.toLowerCase()) {
    entries.push({ label: 'Keyword / Term', value: term })
  } else {
    if (term) entries.push({ label: 'UTM Term', value: term })
    if (keyword) entries.push({ label: 'Keyword', value: keyword })
  }

  const clickSpecs: Array<{ key: string; label: string }> = [
    { key: 'gclid', label: 'Google Click ID (GCLID)' },
    { key: 'gbraid', label: 'Google App/Web (GBRAID)' },
    { key: 'wbraid', label: 'Google Web (WBRAID)' },
    { key: 'fbclid', label: 'Meta Click ID (FBCLID)' },
    { key: 'msclkid', label: 'Microsoft Click ID (MSCLKID)' },
    { key: 'ttclid', label: 'TikTok Click ID (TTCLID)' },
  ]

  for (const spec of clickSpecs) {
    const val = cleanTrackingStr(data[spec.key])
    if (val) entries.push({ label: spec.label, value: val, mono: true })
  }

  const formOrigin = cleanTrackingStr(data.form_origin)
  const formRoute = cleanTrackingStr(data.form_route)
  if (formOrigin) entries.push({ label: 'Form Origin URL', value: formOrigin })
  if (formRoute && (!formOrigin || !formOrigin.endsWith(formRoute))) {
    entries.push({ label: 'Form Route', value: formRoute, mono: true })
  }

  const firstTouch = asTouchObj(data.first_touch_attribution ?? data.firstTouchAttribution)
  const lastTouch = asTouchObj(data.last_touch_attribution ?? data.lastTouchAttribution)

  const firstLanding = cleanTrackingStr(firstTouch?.landing_page || data.landing_page)
  const lastLanding = cleanTrackingStr(lastTouch?.landing_page)
  if (firstLanding && lastLanding && firstLanding !== lastLanding) {
    entries.push({ label: 'First Landing Page', value: firstLanding, mono: true })
    entries.push({ label: 'Conversion Page', value: lastLanding, mono: true })
  } else if (firstLanding || lastLanding) {
    entries.push({ label: 'Landing Page', value: firstLanding || lastLanding, mono: true })
  }

  const referrer = cleanTrackingStr(firstTouch?.referrer || lastTouch?.referrer || data.referrer)
  if (referrer) {
    entries.push({ label: 'Referrer', value: referrer })
  }

  if (includeTouchSummaries) {
    const firstSummary = formatTouchSummary(firstTouch)
    const lastSummary = formatTouchSummary(lastTouch)
    if (firstSummary) {
      entries.push({ label: 'First Touch', value: firstSummary })
    }
    if (lastSummary && lastSummary !== firstSummary) {
      entries.push({ label: 'Last Touch', value: lastSummary })
    }
  }

  return entries
}

/**
 * Renders a mobile-friendly inline HTML table summarizing available UTM & attribution telemetry.
 * Returns empty string if no tracking data was captured on the submission.
 */
export function buildTrackingSummaryHtml(data: Record<string, unknown>): string {
  const entries = buildTrackingEntries(data)
  if (entries.length === 0) return ''

  const rowsHtml = entries
    .map((entry, idx) => {
      const borderStyle = idx < entries.length - 1 ? 'border-bottom: 1px solid #edf2f7;' : ''
      const valueStyle = entry.mono
        ? "font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; font-size: 12px; color: #132855; word-break: break-all; overflow-wrap: anywhere;"
        : 'font-size: 12.5px; color: #1a202c; word-break: break-word; overflow-wrap: anywhere;'
      return `
        <tr>
          <td style="padding: 8px 12px; ${borderStyle} font-weight: 600; color: #475569; font-size: 12px; width: 38%; vertical-align: top;">${escapeHtml(entry.label)}</td>
          <td style="padding: 8px 12px; ${borderStyle} ${valueStyle} vertical-align: top;">${escapeHtml(entry.value)}</td>
        </tr>`
    })
    .join('')

  return `
<div style="max-width: 600px; margin: 18px auto 0; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
  <div style="background: #132855; padding: 10px 14px; border-bottom: 2px solid #fffc6a;">
    <span style="font-size: 10.5px; font-weight: 800; color: #fffc6a; letter-spacing: 0.7px; text-transform: uppercase;">Marketing &amp; Attribution Telemetry</span>
  </div>
  <table role="presentation" style="width: 100%; border-collapse: collapse; background: #f8fafc;">
    <tbody>${rowsHtml}
    </tbody>
  </table>
</div>`.trim()
}

/**
 * Plain-text equivalent of buildTrackingSummaryHtml for email text fallback parts.
 */
export function buildTrackingSummaryText(data: Record<string, unknown>): string {
  const entries = buildTrackingEntries(data)
  if (entries.length === 0) return ''
  return `\n\n--- Marketing & Attribution Telemetry ---\n${entries
    .map((e) => `${e.label}: ${e.value}`)
    .join('\n')}`
}

/**
 * Checks whether a raw email template already embeds the {{tracking_table_html}} token.
 */
export function templateUsesTrackingTableToken(rawTemplate?: string | null): boolean {
  if (!rawTemplate) return false
  return /\{\{\s*(?:tracking_table_html|trackingTableHtml)\s*\}\}/i.test(rawTemplate)
}

/**
 * Inserts an HTML fragment before closing </body> when present, otherwise appends cleanly.
 */
export function injectHtmlSectionBeforeBodyClose(html: string, sectionHtml: string): string {
  if (!sectionHtml) return html
  if (/<\/body>/i.test(html)) {
    return html.replace(/<\/body>/i, (match) => `${sectionHtml}\n${match}`)
  }
  return `${html}\n${sectionHtml}`
}
