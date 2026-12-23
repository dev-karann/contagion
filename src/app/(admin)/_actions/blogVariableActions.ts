'use server'

import { asc } from 'drizzle-orm'
import { db } from '@/db'
import { globalVariables } from '@/db/schema'
import { ensureDatabaseSchema } from '@/db/autoMigrate'
import { getCampusSettingsAction } from './settingsActions'
import { GLOBAL_VARIABLE_DEFAULTS } from '@/lib/globalVariables'
import {
  BLOG_VARIABLE_DEFINITIONS,
  type BlogVariableDefinition,
  formatBlogVariableCategoryLabel,
} from '@/lib/blog/blogVariables'

/**
 * Resolves live studio, cohort, custom DB, and article dynamic variables from PostgreSQL.
 * Used across blog articles, previews, and editor so values stay synced and customizable.
 */
export async function getBlogLiveVariablesAction(
  postContext?: Record<string, string | undefined | null>
): Promise<Record<string, string>> {
  try {
    await ensureDatabaseSchema().catch(() => null)
    const [settings, dbGlobalVars] = await Promise.all([
      getCampusSettingsAction().catch(() => null),
      db
        .select()
        .from(globalVariables)
        .orderBy(asc(globalVariables.category), asc(globalVariables.key))
        .catch(() => []),
    ])

    // Merge stored custom_global_variables (so edited studio/alumni vars & custom vars resolve live)
    const dbVarsMap: Record<string, string> = {}
    for (const row of dbGlobalVars) {
      if (row.key && row.value !== undefined && row.value !== null) {
        dbVarsMap[row.key] = row.value
        dbVarsMap[row.key.toLowerCase()] = row.value
      }
    }

    const liveVars: Record<string, string> = {
      ...GLOBAL_VARIABLE_DEFAULTS,
      ...dbVarsMap,

      // Authoritative Campus Settings & Live Cohort Overrides from DB
      studio_name: settings?.instituteLegalName || dbVarsMap.studio_name || GLOBAL_VARIABLE_DEFAULTS.studio_name,
      institute_name: settings?.instituteLegalName || dbVarsMap.studio_name || GLOBAL_VARIABLE_DEFAULTS.institute_name,
      tagline: settings?.tagline || dbVarsMap.tagline || GLOBAL_VARIABLE_DEFAULTS.tagline,
      studio_phone: settings?.deskPhone || dbVarsMap.studio_phone || GLOBAL_VARIABLE_DEFAULTS.studio_phone,
      studio_mobile: settings?.deskPhone || dbVarsMap.studio_phone || GLOBAL_VARIABLE_DEFAULTS.studio_mobile,
      desk_phone: settings?.deskPhone || dbVarsMap.studio_phone || GLOBAL_VARIABLE_DEFAULTS.desk_phone,
      studio_whatsapp: settings?.whatsappPhone || dbVarsMap.studio_whatsapp || GLOBAL_VARIABLE_DEFAULTS.studio_whatsapp,
      whatsapp_phone: settings?.whatsappPhone || dbVarsMap.studio_whatsapp || GLOBAL_VARIABLE_DEFAULTS.whatsapp_phone,
      studio_email: settings?.supportEmail || dbVarsMap.studio_email || GLOBAL_VARIABLE_DEFAULTS.studio_email,
      support_email: settings?.supportEmail || dbVarsMap.studio_email || GLOBAL_VARIABLE_DEFAULTS.support_email,
      studio_address: settings?.campusLocation || dbVarsMap.studio_address || GLOBAL_VARIABLE_DEFAULTS.studio_address,
      campus_location: settings?.campusLocation || dbVarsMap.studio_address || GLOBAL_VARIABLE_DEFAULTS.campus_location,
      landmark_notice: settings?.landmarkNotice || dbVarsMap.landmark_notice || GLOBAL_VARIABLE_DEFAULTS.landmark_notice,
      maps_url: settings?.googleMapsUrl || dbVarsMap.maps_url || GLOBAL_VARIABLE_DEFAULTS.maps_url,
      google_maps_url: settings?.googleMapsUrl || dbVarsMap.maps_url || GLOBAL_VARIABLE_DEFAULTS.google_maps_url,
      studio_hours: settings?.studioHours || dbVarsMap.studio_hours || GLOBAL_VARIABLE_DEFAULTS.studio_hours,
      enquiries_hours: settings?.enquiriesHours || dbVarsMap.enquiries_hours || GLOBAL_VARIABLE_DEFAULTS.enquiries_hours,
      privacy_url: settings?.privacyUrl || dbVarsMap.privacy_url || '/privacy',
      terms_url: settings?.termsUrl || dbVarsMap.terms_url || '/terms',
      linkedin_url: settings?.linkedinUrl || dbVarsMap.linkedin_url || GLOBAL_VARIABLE_DEFAULTS.linkedin_url,
      instagram_url: settings?.instagramUrl || dbVarsMap.instagram_url || GLOBAL_VARIABLE_DEFAULTS.instagram_url,
      facebook_url: settings?.facebookUrl || dbVarsMap.facebook_url || GLOBAL_VARIABLE_DEFAULTS.facebook_url,
      year: String(new Date().getFullYear()),
      whatsapp_link: settings?.whatsappPhone ? `https://wa.me/${settings.whatsappPhone.replace(/\D/g, '')}` : '',
    }

    if (postContext) {
      for (const [k, v] of Object.entries(postContext)) {
        if (v !== undefined && v !== null && typeof v === 'string') {
          liveVars[k.toLowerCase()] = v
        }
      }
    }

    return liveVars
  } catch (err) {
    console.error('Failed to resolve live blog variables:', err)
    return {
      ...GLOBAL_VARIABLE_DEFAULTS,
      ...(postContext as any),
    }
  }
}

/**
 * Returns the curated editorial variable list (Cohort, Pricing/Credits, Studio/Campus,
 * Site URLs, Alumni, Article Context, and any non-system custom DB variables) with live values.
 * Excludes candidate PII, auth passwords, email UTM tracking, and private document tokens.
 */
export async function getEditorialBlogVariablesAction(): Promise<{
  variables: BlogVariableDefinition[]
  valuesMap: Record<string, string>
}> {
  const [liveVars, dbCustomRows] = await Promise.all([
    getBlogLiveVariablesAction(),
    db
      .select()
      .from(globalVariables)
      .orderBy(asc(globalVariables.key))
      .catch(() => []),
  ])

  const knownKeys = new Set(BLOG_VARIABLE_DEFINITIONS.map((d) => d.key))
  const curatedWithLive: BlogVariableDefinition[] = BLOG_VARIABLE_DEFINITIONS.map((def) => ({
    ...def,
    defaultValue: liveVars[def.key] ?? def.defaultValue,
  }))

  // Include admin-created custom global variables (isSystem = false) that don't clash with excluded internal groups
  for (const row of dbCustomRows) {
    if (
      !row.isSystem &&
      !knownKeys.has(row.key) &&
      row.category !== 'candidate' &&
      row.category !== 'tracking' &&
      row.category !== 'document'
    ) {
      curatedWithLive.push({
        key: row.key,
        token: `{{${row.key}}}`,
        label: row.label,
        category: formatBlogVariableCategoryLabel(row.category || 'custom'),
        defaultValue: row.value || row.defaultValue || '',
        description: row.description || 'Custom workspace variable',
        isCustom: true,
      })
    }
  }

  return {
    variables: curatedWithLive,
    valuesMap: liveVars,
  }
}

/**
 * Universal Server Action alias for global variable resolution across emails, blogs, and preview simulators.
 */
export const getLiveGlobalVariablesAction = getBlogLiveVariablesAction

