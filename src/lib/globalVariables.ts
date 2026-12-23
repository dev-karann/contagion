/**
 * Contagion — Unified Global Variable Provider
 *
 * Single authoritative source of truth for dynamic variable tokens across:
 * - Editorial Blog Articles & Visual Block Studio
 * - Automated Email Templates & Click-to-Copy Palettes
 * - Form Registration Attribution & Hidden Tracking Tokens
 */

export interface GlobalVariableDefinition {
  key: string
  token: string // '{{key}}'
  tag: string // alias of token for email system compatibility
  label: string
  category: 'contact' | 'brand' | 'tracking' | 'article' | 'document' | 'candidate' | 'programme' | 'studio'
  description: string
  desc: string // alias of description
  sample: string
  defaultValue: string // alias of sample
}

function defineVar(
  key: string,
  label: string,
  category: GlobalVariableDefinition['category'],
  description: string,
  sample: string
): GlobalVariableDefinition {
  const token = `{{${key}}}`
  return {
    key,
    token,
    tag: token,
    label,
    category,
    description,
    desc: description,
    sample,
    defaultValue: sample,
  }
}

// -----------------------------------------------------------------------------
// 1. Contact / Recipient Context Variables
// -----------------------------------------------------------------------------
export const CONTACT_VARIABLES: GlobalVariableDefinition[] = [
  defineVar('first_name', 'First Name', 'contact', 'Recipient first name', 'Alex'),
  defineVar('firstName', 'First Name (camelCase)', 'contact', 'Recipient first name alias', 'Alex'),
  defineVar('last_name', 'Last Name', 'contact', 'Recipient last name', 'Morgan'),
  defineVar('lastName', 'Last Name (camelCase)', 'contact', 'Recipient last name alias', 'Morgan'),
  defineVar('full_name', 'Full Name', 'contact', 'Recipient full name', 'Alex Morgan'),
  defineVar('name', 'Full Name (alias)', 'contact', 'Recipient full name alias', 'Alex Morgan'),
  defineVar('recipient_name', 'Recipient Name (alias)', 'contact', 'Recipient full name alias for email templates', 'Alex Morgan'),
  defineVar('recipientName', 'Recipient Name (camelCase alias)', 'contact', 'Recipient full name camelCase alias', 'Alex Morgan'),
  defineVar('email', 'Email Address', 'contact', 'Recipient email address', 'alex@company.com'),
  defineVar('recipient_email', 'Recipient Email (alias)', 'contact', 'Recipient email alias for email templates', 'alex@company.com'),
  defineVar('recipientEmail', 'Recipient Email (camelCase alias)', 'contact', 'Recipient email camelCase alias', 'alex@company.com'),
  defineVar('phone', 'Phone Number', 'contact', 'Phone number', '+91 98220 12345'),
  defineVar('mobile', 'Mobile Number (alias)', 'contact', 'Mobile / phone number', '+91 98220 12345'),
  defineVar('company', 'Company / Organization', 'contact', 'Organization or brand name', 'Acme Corp'),
  defineVar('message', 'Inquiry Message', 'contact', 'Submitted inquiry or project brief message', ''),
]

// -----------------------------------------------------------------------------
// 2. Document Delivery & Expirable Download Link Variables
// -----------------------------------------------------------------------------
export const DOCUMENT_VARIABLES: GlobalVariableDefinition[] = [
  defineVar('document_title', 'Document Title', 'document', 'Full title of the requested document', 'Company Profile (PDF)'),
  defineVar('doc_title', 'Document Title (alias)', 'document', 'Document title short alias', 'Company Profile (PDF)'),
  defineVar('documentTitle', 'Document Title (camelCase alias)', 'document', 'Document title camelCase alias', 'Company Profile (PDF)'),
  defineVar('download_url', 'Expiring Download Link', 'document', 'Personalized, time-limited cryptographic download link', '/d/sample_token'),
  defineVar('downloadUrl', 'Expiring Download Link (camelCase alias)', 'document', 'Personalized cryptographic download link alias', '/d/sample_token'),
  defineVar('view_url', 'Protected Reader Link', 'document', 'Online canvas-rendered view-only reader link', '/d/sample_token?view=1'),
  defineVar('viewUrl', 'Protected Reader Link (camelCase alias)', 'document', 'Protected view-only reader link alias', '/d/sample_token?view=1'),
  defineVar('expiry_hours', 'Link Validity Window', 'document', 'Validity window in hours before token expires', '168'),
  defineVar('expiryHours', 'Link Validity Window (camelCase alias)', 'document', 'Validity window in hours alias', '168'),
  defineVar('token', 'Document Cryptographic Token', 'document', 'Cryptographic access token string', 'sample_token'),
  defineVar('trigger_dispatch_url', '1-Click Webhook Trigger URL', 'document', 'Webhook endpoint to trigger email/WhatsApp dispatch', '/api/documents/trigger-dispatch?token=sample_token&channel=email'),
  defineVar('triggerDispatchUrl', '1-Click Webhook Trigger URL (camelCase alias)', 'document', 'Webhook trigger endpoint alias', '/api/documents/trigger-dispatch?token=sample_token&channel=email'),
]

// -----------------------------------------------------------------------------
// 3. Brand & Organization Settings Variables
// -----------------------------------------------------------------------------
export const BRAND_VARIABLES: GlobalVariableDefinition[] = [
  defineVar('brand_name', 'Brand Name', 'brand', 'Official brand name (Contagion)', 'Contagion'),
  defineVar('studio_name', 'Brand Name (alias)', 'brand', 'Official brand name alias', 'Contagion'),
  defineVar('institute_name', 'Organization Name (alias)', 'brand', 'Official organization name alias', 'Contagion'),
  defineVar('tagline', 'Tagline', 'brand', 'Brand tagline descriptor', 'Brand, Digital & AI-Native Creative Consultancy'),
  defineVar('site_url', 'Website Root URL', 'brand', 'Main public website URL', 'https://contagion.com'),
  defineVar('logo_url', 'Logo URL', 'brand', 'Official brand logo image URL', '/Contagion Logo White.svg'),
  defineVar('support_email', 'Contact Email', 'brand', 'Official contact email', 'hello@contagion.com'),
  defineVar('studio_email', 'Contact Email (alias)', 'brand', 'Official contact email alias', 'hello@contagion.com'),
  defineVar('desk_phone', 'Desk Phone', 'brand', 'Primary telephone number', ''),
  defineVar('studio_phone', 'Desk Phone (alias)', 'brand', 'Primary telephone number alias', ''),
  defineVar('studio_mobile', 'Mobile (alias)', 'brand', 'Primary telephone number alias', ''),
  defineVar('whatsapp_phone', 'WhatsApp Number', 'brand', 'Direct WhatsApp contact number', ''),
  defineVar('studio_whatsapp', 'WhatsApp Number (alias)', 'brand', 'Direct WhatsApp contact alias', ''),
  defineVar('whatsapp_link', 'WhatsApp Click Link', 'brand', 'Direct click-to-chat WhatsApp link', ''),
  defineVar('studio_address', 'Office Address', 'brand', 'Full office address', ''),
  defineVar('campus_location', 'Office Address (alias)', 'brand', 'Office address alias', ''),
  defineVar('maps_url', 'Google Maps Link', 'brand', 'Google Maps directions link', ''),
  defineVar('google_maps_url', 'Google Maps Link (alias)', 'brand', 'Google Maps link alias', ''),
  defineVar('studio_hours', 'Business Hours', 'brand', 'Operational hours', 'Monday to Friday, 9:00 am to 6:00 pm'),
  defineVar('enquiries_hours', 'Enquiries Hours', 'brand', 'Enquiries desk hours', 'Monday to Friday, 9:00 am to 6:00 pm'),
  defineVar('privacy_url', 'Privacy Policy URL', 'brand', 'Link to Privacy Policy', '/privacy'),
  defineVar('privacy_link', 'Privacy Policy Link', 'brand', 'Rendered HTML link to Privacy Policy', '<a href="/privacy" target="_blank" rel="noopener noreferrer" class="text-ink underline underline-offset-[2px] hover:text-blue-link">Privacy Policy</a>'),
  defineVar('privacy_policy', 'Privacy Policy Link (alias)', 'brand', 'Rendered HTML link for Privacy Policy', '<a href="/privacy" target="_blank" rel="noopener noreferrer" class="text-ink underline underline-offset-[2px] hover:text-blue-link">Privacy Policy</a>'),
  defineVar('terms_url', 'Terms & Conditions URL', 'brand', 'Link to Terms & Conditions', '/terms'),
  defineVar('terms_link', 'Terms & Conditions Link', 'brand', 'Rendered HTML link to Terms & Conditions', '<a href="/terms" target="_blank" rel="noopener noreferrer" class="text-ink underline underline-offset-[2px] hover:text-blue-link">Terms and Conditions</a>'),
  defineVar('terms_and_conditions', 'Terms & Conditions Link (alias)', 'brand', 'Rendered HTML link for Terms & Conditions', '<a href="/terms" target="_blank" rel="noopener noreferrer" class="text-ink underline underline-offset-[2px] hover:text-blue-link">Terms and Conditions</a>'),
  defineVar('linkedin_url', 'LinkedIn Page URL', 'brand', 'Official LinkedIn page URL', ''),
  defineVar('instagram_url', 'Instagram Page URL', 'brand', 'Official Instagram profile URL', ''),
  defineVar('facebook_url', 'Facebook Page URL', 'brand', 'Official Facebook page URL', ''),
  defineVar('youtube_url', 'YouTube Channel URL', 'brand', 'Official YouTube channel URL', ''),
  defineVar('twitter_url', 'Twitter / X URL', 'brand', 'Official Twitter / X profile URL', ''),
  defineVar('separator', 'Separator Symbol', 'brand', 'Standard text divider symbol', '|'),
  defineVar('title_separator', 'Title Separator Symbol', 'brand', 'Page title separator symbol', '|'),
]

// -----------------------------------------------------------------------------
// 4. Article & Content Context Variables
// -----------------------------------------------------------------------------
export const ARTICLE_VARIABLES: GlobalVariableDefinition[] = [
  defineVar('article_title', 'Article Title', 'article', "Current article's headline", 'Current Article Headline'),
  defineVar('article_category', 'Article Category', 'article', 'Primary topic taxonomy', 'Brand Strategy'),
  defineVar('author_name', 'Author Name', 'article', 'Lead author or contributor', 'Contagion Editorial'),
  defineVar('reading_time', 'Reading Time', 'article', 'Estimated reading duration', '4 min read'),
  defineVar('year', 'Current Year', 'article', 'Current calendar year', String(new Date().getFullYear())),
]

// -----------------------------------------------------------------------------
// 5. Attribution & Tracking Variables
// -----------------------------------------------------------------------------
export const TRACKING_VARIABLES: GlobalVariableDefinition[] = [
  defineVar('utm_source', 'UTM Source', 'tracking', 'Traffic source parameter', ''),
  defineVar('utm_medium', 'UTM Medium', 'tracking', 'Marketing medium parameter', ''),
  defineVar('utm_campaign', 'UTM Campaign', 'tracking', 'Campaign name parameter', ''),
  defineVar('utm_term', 'UTM Term', 'tracking', 'Paid keyword parameter', ''),
  defineVar('utm_content', 'UTM Content', 'tracking', 'Ad creative/content parameter', ''),
  defineVar('gclid', 'Google Click ID (gclid)', 'tracking', 'Google Ads click identifier', ''),
  defineVar('fbclid', 'Meta Click ID (fbclid)', 'tracking', 'Meta Ads click identifier', ''),
  defineVar('landing_page', 'Landing Page URL', 'tracking', 'First page visited in session', ''),
  defineVar('referrer', 'HTTP Referrer', 'tracking', 'Referring domain or URL', ''),
  defineVar('tracking_summary_html', 'Tracking Summary (HTML Table)', 'tracking', 'Formatted HTML attribution table for admin alerts', ''),
  defineVar('tracking_summary_text', 'Tracking Summary (Plain Text)', 'tracking', 'Formatted plain-text attribution summary', ''),
]

// Backwards-compatible aliases
export const CANDIDATE_VARIABLES = CONTACT_VARIABLES
export const STUDIO_VARIABLES = BRAND_VARIABLES
export const PROGRAMME_VARIABLES: GlobalVariableDefinition[] = []
export const FORM_ATTRIBUTION_VARIABLES = TRACKING_VARIABLES

export const ALL_GLOBAL_VARIABLES: GlobalVariableDefinition[] = [
  ...CONTACT_VARIABLES,
  ...BRAND_VARIABLES,
  ...DOCUMENT_VARIABLES,
  ...ARTICLE_VARIABLES,
  ...TRACKING_VARIABLES,
]

export const GLOBAL_VARIABLES_MAP = new Map<string, GlobalVariableDefinition>(
  ALL_GLOBAL_VARIABLES.map((item) => [item.key, item])
)

export function normalizeVariableTag(tag: string): string {
  return tag.replace(/^\{\{\s*|\s*\}\}$/g, '').trim()
}

export function extractVariableTokens(content?: string | null): string[] {
  if (!content || typeof content !== 'string') return []
  const matches = content.match(/\{\{\s*([a-zA-Z0-9_.-]+)\s*\}\}/g) || []
  return Array.from(new Set(matches.map((m) => normalizeVariableTag(m))))
}

export const GLOBAL_VARIABLE_DEFAULTS: Record<string, string> = ALL_GLOBAL_VARIABLES.reduce(
  (acc, item) => {
    acc[item.key] = item.defaultValue
    return acc
  },
  {} as Record<string, string>
)

/**
 * Interpolates {{variable_name}} tokens (case-insensitive, whitespace-tolerant).
 * Unmatched tokens are preserved untouched.
 */
export function interpolateVariables(
  content: string,
  variables?: Record<string, string | undefined | null>
): string {
  if (!content || typeof content !== 'string') return content || ''
  const merged: Record<string, string> = { ...GLOBAL_VARIABLE_DEFAULTS }
  if (variables) {
    for (const [k, v] of Object.entries(variables)) {
      if (v !== undefined && v !== null) {
        merged[k] = String(v)
      }
    }
  }
  const lowerMap = new Map<string, string>()
  for (const [k, v] of Object.entries(merged)) {
    lowerMap.set(k.toLowerCase(), v)
  }

  return content.replace(/\{\{\s*([a-zA-Z0-9_.-]+)\s*\}\}/g, (fullMatch, rawKey: string) => {
    if (Object.prototype.hasOwnProperty.call(merged, rawKey)) {
      return merged[rawKey]
    }
    const lowerVal = lowerMap.get(rawKey.toLowerCase())
    if (lowerVal !== undefined) {
      return lowerVal
    }
    return fullMatch
  })
}
