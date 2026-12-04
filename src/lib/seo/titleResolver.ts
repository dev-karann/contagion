/**
 * Centralized Title Template & Global SEO Variable Resolver
 * Allows using dynamic template tokens across page metadata and SERP simulators:
 * - {{page_title}} or {{page_name}} or %s
 * - {{site_name}}
 * - {{tagline}}
 * - {{separator}}
 */

export interface TitleVariableDefinition {
  token: string
  label: string
  sample: string
  description: string
}

export const TITLE_SEPARATORS = ['|', '—', '•', '-'] as const
export type TitleSeparator = (typeof TITLE_SEPARATORS)[number]

export const GLOBAL_TITLE_VARIABLES: TitleVariableDefinition[] = [
  {
    token: '{{page_title}}',
    label: 'Page Title',
    sample: 'Home',
    description: 'Current page or article headline',
  },
  {
    token: '{{separator}}',
    label: 'Separator',
    sample: '|',
    description: 'Dynamic separator symbol defined in Site Settings',
  },
  {
    token: '{{site_name}}',
    label: 'Site Name',
    sample: 'Studio Incubator',
    description: 'Primary institute/platform brand name',
  },
  {
    token: '{{tagline}}',
    label: 'Tagline',
    sample: 'AI Product Design & Agentic AI Institute',
    description: 'Brand tagline or mission statement',
  },
]

export interface ResolveTitleParams {
  template?: string | null
  pageTitle?: string | null
  siteName?: string | null
  tagline?: string | null
  separator?: string | null
  fallback?: string
}

/**
 * Resolves dynamic tokens inside a title string or template
 */
export function resolveTitleTemplate({
  template,
  pageTitle = 'Home',
  siteName = 'Studio Incubator',
  tagline = 'AI Product Design & Agentic AI Institute',
  separator = '|',
  fallback,
}: ResolveTitleParams): string {
  const effectivePageTitle = (pageTitle || '').trim() || 'Home'
  const effectiveSiteName = (siteName || '').trim() || 'Studio Incubator'
  const effectiveTagline = (tagline || '').trim() || 'AI Product Design & Agentic AI Institute'
  const effectiveSeparator = (separator || '').trim() || '|'

  const tpl = (template || '').trim()

  if (!tpl) {
    if (fallback) return fallback
    return `${effectivePageTitle} ${effectiveSeparator} ${effectiveSiteName} Pune`
  }

  let result = tpl

  // Handle standard C-style %s placeholder
  if (result.includes('%s')) {
    result = result.replace(/%s/g, effectivePageTitle)
  }

  // Handle template tokens case-insensitively
  result = result.replace(/\{\{\s*page_title\s*\}\}/gi, effectivePageTitle)
  result = result.replace(/\{\{\s*page_name\s*\}\}/gi, effectivePageTitle)
  result = result.replace(/\{\{\s*title\s*\}\}/gi, effectivePageTitle)

  result = result.replace(/\{\{\s*site_name\s*\}\}/gi, effectiveSiteName)
  result = result.replace(/\{\{\s*brand_name\s*\}\}/gi, effectiveSiteName)
  result = result.replace(/\{\{\s*institute_name\s*\}\}/gi, effectiveSiteName)

  result = result.replace(/\{\{\s*tagline\s*\}\}/gi, effectiveTagline)

  result = result.replace(/\{\{\s*separator\s*\}\}/gi, effectiveSeparator)
  result = result.replace(/\{\{\s*sep\s*\}\}/gi, effectiveSeparator)

  // Clean duplicate spaces
  result = result.replace(/\s{2,}/g, ' ').trim()

  return result
}
