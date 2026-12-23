/**
 * Global Variables Engine for Contagion Blog Content.
 *
 * Backed directly by the unified Global Variable Provider (`@/lib/globalVariables`).
 */

import {
  ALL_GLOBAL_VARIABLES,
  GLOBAL_VARIABLE_DEFAULTS,
  interpolateVariables,
} from '@/lib/globalVariables'

export interface BlogVariableDefinition {
  key: string
  token: string
  label: string
  category: string
  defaultValue: string
  description?: string
  isCustom?: boolean
}

const BLOG_EDITORIAL_ALLOWED_CATEGORIES = new Set([
  'brand',
  'article',
])

const BLOG_EDITORIAL_EXCLUDED_KEYS = new Set([
  'institute_name',
  'studio_mobile',
  'desk_phone',
  'whatsapp_phone',
  'support_email',
  'campus_location',
  'google_maps_url',
  'privacy_link',
  'privacy_policy',
  'terms_link',
  'terms_and_conditions',
  'separator',
  'title_separator',
])

export function formatBlogVariableCategoryLabel(rawCategory: string): string {
  switch (rawCategory) {
    case 'brand':
      return 'Brand & Contact'
    case 'article':
      return 'Article Context'
    case 'urls':
      return 'Site URLs'
    case 'custom':
      return 'Custom Workspace Variables'
    default:
      return rawCategory ? rawCategory.charAt(0).toUpperCase() + rawCategory.slice(1) : 'Workspace'
  }
}

export const BLOG_VARIABLE_DEFINITIONS: BlogVariableDefinition[] = ALL_GLOBAL_VARIABLES
  .filter(
    (v) =>
      BLOG_EDITORIAL_ALLOWED_CATEGORIES.has(v.category) &&
      !BLOG_EDITORIAL_EXCLUDED_KEYS.has(v.key)
  )
  .map((v) => ({
    key: v.key,
    token: v.token,
    label: v.label,
    category: formatBlogVariableCategoryLabel(v.category),
    defaultValue: v.defaultValue,
    description: v.description,
    isCustom: false,
  }))

export const DEFAULT_BLOG_VARIABLES: Record<string, string> = {
  ...GLOBAL_VARIABLE_DEFAULTS,
}

export function interpolateBlogVariables(
  content: string,
  contextVariables?: Record<string, string | undefined | null>
): string {
  if (!content || typeof content !== 'string') return content || ''
  return interpolateVariables(content, contextVariables || {})
}
