/**
 * Global Variables Engine for Studio Incubator Blog Content.
 *
 * Backed directly by the unified Global Variable Provider (`@/lib/globalVariables`).
 * Variable definitions are maintained at a single authoritative place in `src/lib/globalVariables.ts`.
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
}

/**
 * Standard registry of available blog variables for editor autocomplete and documentation.
 * Derived automatically from the unified global catalog.
 */
export const BLOG_VARIABLE_DEFINITIONS: BlogVariableDefinition[] = ALL_GLOBAL_VARIABLES.map((v) => ({
  key: v.key,
  token: v.token,
  label: v.label,
  category:
    v.category === 'programme'
      ? 'Cohort & Admissions'
      : v.category === 'studio'
      ? 'Studio & Campus'
      : v.category === 'article'
      ? 'Article Context'
      : v.category === 'candidate'
      ? 'Candidate Context'
      : 'Quick Links & Tracking',
  defaultValue: v.defaultValue,
  description: v.description,
}))

/**
 * Built-in lookup dictionary mapping variable keys to their default values.
 * Directly re-exports the unified default values map.
 */
export const DEFAULT_BLOG_VARIABLES: Record<string, string> = {
  ...GLOBAL_VARIABLE_DEFAULTS,
}

/**
 * Interpolates global variables into blog text.
 * Replaces {{variable_name}} tokens (case-insensitive and tolerant of inner whitespace).
 * Leaves unmatched tokens untouched so custom curly syntax isn't mangled.
 *
 * @param content The raw text or markdown containing {{tokens}}
 * @param contextVariables Optional runtime variables (e.g. from post metadata or live DB settings)
 */
export function interpolateBlogVariables(
  content: string,
  contextVariables?: Record<string, string | undefined | null>
): string {
  if (!content || typeof content !== 'string') return content || ''
  return interpolateVariables(content, contextVariables || {})
}
