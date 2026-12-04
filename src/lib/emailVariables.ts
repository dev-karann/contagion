/**
 * Email Variables Catalog, Intelligent Fallback Interpolator, and Save-Time Validator
 *
 * Backed directly by the unified Global Variable Provider (`@/lib/globalVariables`).
 * Variable definitions are maintained at a single authoritative place in `src/lib/globalVariables.ts`.
 */

import {
  GlobalVariableDefinition,
  CANDIDATE_VARIABLES as BASE_CANDIDATE_VARIABLES,
  PROGRAMME_VARIABLES as BASE_PROGRAMME_VARIABLES,
  STUDIO_VARIABLES as BASE_STUDIO_VARIABLES,
  DOCUMENT_VARIABLES as BASE_DOCUMENT_VARIABLES,
  FORM_ATTRIBUTION_VARIABLES as BASE_FORM_ATTRIBUTION_VARIABLES,
  ALL_GLOBAL_VARIABLES,
  GLOBAL_VARIABLES_MAP,
  normalizeVariableTag,
  extractVariableTokens,
} from './globalVariables'

export type EmailVariableDefinition = GlobalVariableDefinition

// Re-export categorized lists directly from the single source of truth
export const CANDIDATE_VARIABLES: EmailVariableDefinition[] = BASE_CANDIDATE_VARIABLES
export const PROGRAMME_VARIABLES: EmailVariableDefinition[] = BASE_PROGRAMME_VARIABLES
export const STUDIO_VARIABLES: EmailVariableDefinition[] = BASE_STUDIO_VARIABLES
export const DOCUMENT_VARIABLES: EmailVariableDefinition[] = BASE_DOCUMENT_VARIABLES
export const FORM_ATTRIBUTION_VARIABLES: EmailVariableDefinition[] = BASE_FORM_ATTRIBUTION_VARIABLES
export const ALL_KNOWN_VARIABLES: EmailVariableDefinition[] = ALL_GLOBAL_VARIABLES

export const normalizeTag = normalizeVariableTag
export const extractTags = extractVariableTokens

function isStrictWebsiteFormTrigger(triggerKey?: string, hasCustomTags?: boolean): boolean {
  if (hasCustomTags) return true
  if (!triggerKey) return false
  return (
    triggerKey === 'form_inquiry' ||
    triggerKey === 'contact' ||
    triggerKey === 'session_booking' ||
    triggerKey === 'saturday_booking' ||
    triggerKey === 'programme_guide' ||
    triggerKey.startsWith('form_')
  )
}

/**
 * Returns allowed variables for a given trigger key.
 * All triggers have access to candidate, programme, document, studio, and registration attribution variables.
 * Forms-only table summary variables are excluded outside website form contexts.
 */
export function getVariablesForTrigger(triggerKey?: string): EmailVariableDefinition[] {
  const allowTrackingTable = isStrictWebsiteFormTrigger(triggerKey)
  const trackingVars = allowTrackingTable
    ? FORM_ATTRIBUTION_VARIABLES
    : FORM_ATTRIBUTION_VARIABLES.filter(
        (v) => v.key !== 'tracking_table_html' && v.key !== 'trackingTableHtml'
      )

  return [
    ...CANDIDATE_VARIABLES,
    ...PROGRAMME_VARIABLES,
    ...STUDIO_VARIABLES,
    ...DOCUMENT_VARIABLES,
    ...trackingVars,
  ]
}

export interface VariableValidationIssue {
  tag: string
  type: 'unrecognized' | 'not_applicable'
  message: string
  suggestion?: string
}

export interface VariableValidationResult {
  isValid: boolean
  allTags: string[]
  unrecognizedTags: string[]
  nonApplicableTags: { tag: string; reason: string }[]
  issues: VariableValidationIssue[]
  errorSummary: string | null
}

/**
 * Validates variables in email subject and HTML content against the trigger's allowed scope.
 * Optionally accepts custom allowed tags (e.g. form fields from a specific form schema).
 */
export function validateEmailVariables(
  content: { subject?: string; htmlContent?: string },
  triggerKey?: string,
  allowedCustomTags?: string[]
): VariableValidationResult {
  const subjectTags = extractTags(content.subject)
  const htmlTags = extractTags(content.htmlContent)
  const allUniqueTags = Array.from(new Set([...subjectTags, ...htmlTags]))

  const allowedVars = getVariablesForTrigger(triggerKey)
  const allowedNormMap = new Map<string, EmailVariableDefinition>()
  for (const v of allowedVars) {
    allowedNormMap.set(normalizeTag(v.tag), v)
  }

  const customAllowedSet = new Set<string>()
  if (Array.isArray(allowedCustomTags)) {
    for (const t of allowedCustomTags) {
      if (typeof t === 'string') {
        customAllowedSet.add(normalizeTag(t))
      }
    }
  }

  const isFormTrigger =
    !triggerKey ||
    triggerKey === 'welcome' ||
    triggerKey === 'form_inquiry' ||
    triggerKey === 'contact' ||
    triggerKey === 'session_booking' ||
    triggerKey === 'broadcast' ||
    triggerKey.startsWith('form_') ||
    customAllowedSet.size > 0
  const unrecognizedTags: string[] = []
  const nonApplicableTags: { tag: string; reason: string }[] = []
  const issues: VariableValidationIssue[] = []

  for (const rawTag of allUniqueTags) {
    const norm = normalizeTag(rawTag)

    // Check if tag is known globally, matches custom form fields, or matches dynamic document pattern (e.g. {{programme_guide_url}})
    const globalMatch = GLOBAL_VARIABLES_MAP.get(norm)
    const isDynamicDocumentTag = /^[a-z0-9_]+_(url|view_url|viewurl|download_url|trigger_url|trigger_dispatch_url|expiry)$/i.test(norm)
    const isCustomAllowed = customAllowedSet.has(norm)

    if (!globalMatch && !isDynamicDocumentTag && !isCustomAllowed) {
      unrecognizedTags.push(rawTag)
      // Look for fuzzy suggestions (e.g. fist_name -> first_name)
      let suggestion: string | undefined
      for (const [k, v] of GLOBAL_VARIABLES_MAP.entries()) {
        if (levenshteinDistance(norm, k) <= 2) {
          suggestion = v.tag
          break
        }
      }
      issues.push({
        tag: rawTag,
        type: 'unrecognized',
        message: `Variable ${rawTag} is not recognized in the system catalog.`,
        suggestion,
      })
      continue
    }

    if (!globalMatch) {
      // Recognized dynamic document tag or custom form field
      continue
    }

    // Check if tag is applicable to this trigger
    if (!allowedNormMap.has(norm) && !isCustomAllowed) {
      if (norm === 'tracking_table_html' || norm === 'trackingtablehtml') {
        const reason = `Variable ${rawTag} is only resolved in Website Forms admin alert emails.`
        nonApplicableTags.push({ tag: rawTag, reason })
        issues.push({
          tag: rawTag,
          type: 'not_applicable',
          message: reason,
        })
      } else if (globalMatch.category === 'tracking' && !isFormTrigger) {
        const reason = `Form registration parameter ${rawTag} is only available on the "Welcome" trigger. This trigger is dispatched from system events and has no form attribution context.`
        nonApplicableTags.push({ tag: rawTag, reason })
        issues.push({
          tag: rawTag,
          type: 'not_applicable',
          message: reason,
        })
      }
    }
  }

  const isValid = unrecognizedTags.length === 0 && nonApplicableTags.length === 0
  let errorSummary: string | null = null

  if (!isValid) {
    const parts: string[] = []
    if (unrecognizedTags.length > 0) {
      parts.push(`Unrecognized variables: ${unrecognizedTags.join(', ')}`)
    }
    if (nonApplicableTags.length > 0) {
      parts.push(`Not applicable for this trigger: ${nonApplicableTags.map((n) => n.tag).join(', ')}`)
    }
    errorSummary = parts.join(' | ')
  }

  return {
    isValid,
    allTags: allUniqueTags,
    unrecognizedTags,
    nonApplicableTags,
    issues,
    errorSummary,
  }
}

/**
 * Intelligent Email Preview Interpolation.
 *
 * Guarantees:
 * 1. Resolves all known tags with realistic sample values from `globalVariables`.
 * 2. Unresolved / custom tags are safely substituted so images, tables, widths, and links NEVER break.
 * 3. Never leaves broken raw tags in CSS or attributes.
 */
export function interpolateEmailPreview(
  html: string,
  options?: {
    triggerKey?: string
    sampleOverrides?: Record<string, string>
    origin?: string
    cacheBustImages?: boolean | string
  }
): {
  html: string
  unmappedTags: string[]
  resolvedCount: number
} {
  if (!html) {
    return { html: '', unmappedTags: [], resolvedCount: 0 }
  }

  const origin = options?.origin || (typeof window !== 'undefined' && window.location.origin) || 'https://www.studioincubator.com'

  // Build complete sample dictionary
  const sampleMap: Record<string, string> = {
    // Dynamic URLs
    site_url: origin,
    portal_url: `${origin}/account`,
    login_url: `${origin}/log-in`,
    assessment_url: `${origin}/account/assessment`,
    booking_url: `${origin}/book-a-session`,
    programme_url: `${origin}/ai-programme`,
    student_work_url: `${origin}/student-work`,
  }

  // Populate from all known definitions
  for (const def of ALL_KNOWN_VARIABLES) {
    if (!sampleMap[def.key]) {
      sampleMap[def.key] = def.sample
    }
  }

  // Apply user overrides
  if (options?.sampleOverrides) {
    Object.assign(sampleMap, options.sampleOverrides)
  }

  let result = html
  let resolvedCount = 0

  // 1. First pass: Replace all known variables (case-insensitive)
  for (const [key, val] of Object.entries(sampleMap)) {
    const regex = new RegExp(`{{${key}}}`, 'gi')
    if (regex.test(result)) {
      result = result.replace(regex, val)
      resolvedCount++
    }
  }

  // 2. Second pass: Safe Smart Substitution for unmapped variables
  // Prevents layout breaking, broken images, or invalid CSS
  const unmappedTags: string[] = []

  result = result.replace(/\{\{([a-zA-Z0-9_-]+)\}\}/g, (match, rawTag) => {
    unmappedTags.push(rawTag)
    const lower = rawTag.toLowerCase()

    // Smart heuristic substitution by parameter name
    if (lower.includes('url') || lower.includes('link') || lower.includes('href')) {
      return '#'
    }
    if (
      lower.includes('logo') ||
      lower.includes('img') ||
      lower.includes('image') ||
      lower.includes('asset') ||
      lower.includes('icon') ||
      lower.includes('hero')
    ) {
      // Safe placeholder data URI so <img> tags never trigger 404 or layout shifts
      return 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="100" viewBox="0 0 200 100"><rect width="100%" height="100%" fill="%23f1f3f8"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="%237f8699" font-family="sans-serif" font-size="11">Asset: ' + rawTag + '</text></svg>'
    }
    if (lower.includes('percent') || lower.includes('pct')) {
      return '25'
    }
    if (
      lower.includes('credit') ||
      lower.includes('fee') ||
      lower.includes('amount') ||
      lower.includes('score') ||
      lower.includes('count') ||
      lower.includes('step') ||
      lower.includes('seat')
    ) {
      return '2,000'
    }
    if (lower.includes('date') || lower.includes('start') || lower.includes('deadline') || lower.includes('time') || lower.includes('due')) {
      return 'TBA'
    }

    // Default clean fallback: readable placeholder that doesn't break document
    return `[${rawTag}]`
  })

  // 3. Cache-busting for preview iframe images (prevents stale browser cache on re-upload)
  if (options?.cacheBustImages) {
    const bustToken =
      typeof options.cacheBustImages === 'string'
        ? options.cacheBustImages
        : String(Date.now())
    result = result.replace(
      /<img\b([^>]*?)\bsrc=(["'])(.*?)\2([^>]*?)>/gi,
      (match, prefix, quote, srcUrl, suffix) => {
        if (srcUrl.startsWith('data:') || srcUrl.includes('_cb=')) {
          return match
        }
        const delim = srcUrl.includes('?') ? '&' : '?'
        const freshUrl = `${srcUrl}${delim}_cb=${bustToken}`
        return `<img${prefix}src=${quote}${freshUrl}${quote}${suffix}>`
      }
    )
  }

  return {
    html: result,
    unmappedTags: Array.from(new Set(unmappedTags)),
    resolvedCount,
  }
}

// Levenshtein distance helper for fuzzy typo suggestions
function levenshteinDistance(a: string, b: string): number {
  const m = a.length
  const n = b.length
  const d: number[][] = []

  for (let i = 0; i <= m; i++) d[i] = [i]
  for (let j = 0; j <= n; j++) d[0][j] = j

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      d[i][j] = Math.min(
        d[i - 1][j] + 1,
        d[i][j - 1] + 1,
        d[i - 1][j - 1] + cost
      )
    }
  }

  return d[m][n]
}
