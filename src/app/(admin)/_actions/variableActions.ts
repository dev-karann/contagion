'use server'

import { db } from '@/db'
import { globalVariables } from '@/db/schema'
import { ensureDatabaseSchema } from '@/db/autoMigrate'
import { eq, asc } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { ALL_GLOBAL_VARIABLES } from '@/lib/globalVariables'
import { FIXED_GLOBAL_VARIABLE_KEYS } from '@/db/variablesMigration'
import { requireAdminSession } from '@/lib/adminAuth'

export interface GlobalVariableItem {
  id: number
  key: string
  token: string
  label: string
  category: string
  value: string
  defaultValue: string
  description: string
  isSystem: boolean
  updatedAt: string
}

// In-memory fallback if database connection is temporarily unavailable
let memoryVariables: GlobalVariableItem[] = ALL_GLOBAL_VARIABLES
  .filter((v) => FIXED_GLOBAL_VARIABLE_KEYS.has(v.key))
  .map((v, idx) => {
    let cleanCat: string = v.category
    if (['video_url', 'video_title', 'logo_url', 'programme_schedule', 'duration'].includes(v.key)) {
      cleanCat = 'brand'
    } else if (v.key.includes('url') || v.key.includes('link')) {
      if (!['linkedin_url', 'instagram_url', 'facebook_url', 'youtube_url', 'twitter_url', 'maps_url', 'whatsapp_link'].includes(v.key)) {
        cleanCat = 'urls'
      }
    }

    let canonicalDefault = v.defaultValue
    if (canonicalDefault.startsWith('/') && !canonicalDefault.startsWith('//')) {
      canonicalDefault = `https://www.studioincubator.com${canonicalDefault}`
    }

    return {
      id: idx + 1,
      key: v.key,
      token: `{{${v.key}}}`,
      label: v.label,
      category: cleanCat,
      value: canonicalDefault,
      defaultValue: canonicalDefault,
      description: v.description || '',
      isSystem: true,
      updatedAt: new Date().toISOString(),
    }
  })

function buildMemoryGlobalVariablesResult(): {
  success: boolean
  variables: GlobalVariableItem[]
  valuesMap: Record<string, string>
} {
  const valuesMap: Record<string, string> = {}
  for (const v of memoryVariables) {
    valuesMap[v.key] = v.value
    valuesMap[v.key.toLowerCase()] = v.value
  }
  return { success: true, variables: memoryVariables, valuesMap }
}

/**
 * Fetch all global variables from the database, categorized and sorted.
 */
export async function getGlobalVariablesAction(): Promise<{
  success: boolean
  variables: GlobalVariableItem[]
  valuesMap: Record<string, string>
  error?: string
}> {
  if (process.env.NEXT_PHASE === 'phase-production-build') {
    return buildMemoryGlobalVariablesResult()
  }

  try {
    await ensureDatabaseSchema()
    const rows = await db.select().from(globalVariables).orderBy(asc(globalVariables.category), asc(globalVariables.key))

    const variables: GlobalVariableItem[] = rows
      .filter((r) => !r.isSystem || FIXED_GLOBAL_VARIABLE_KEYS.has(r.key))
      .map((r) => ({
        id: r.id,
        key: r.key,
        token: `{{${r.key}}}`,
        label: r.label,
        category: r.category,
        value: r.value !== undefined && r.value !== null ? r.value : r.defaultValue,
        defaultValue: r.defaultValue,
        description: r.description || '',
        isSystem: r.isSystem,
        updatedAt: r.updatedAt ? new Date(r.updatedAt).toISOString() : new Date().toISOString(),
      }))

    const valuesMap: Record<string, string> = {}
    for (const v of variables) {
      valuesMap[v.key] = v.value
      valuesMap[v.key.toLowerCase()] = v.value
    }

    return { success: true, variables, valuesMap }
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Database unavailable'
    console.warn('[getGlobalVariablesAction] Using memory fallback:', errorMsg)
    return buildMemoryGlobalVariablesResult()
  }
}

/**
 * Update an existing global variable's value.
 */
export async function updateGlobalVariableAction(
  key: string,
  value: string
): Promise<{
  success: boolean
  variable?: GlobalVariableItem
  error?: string
}> {
  try {
    await requireAdminSession()
    await ensureDatabaseSchema()
    let trimmedVal = value.trim()
    if (trimmedVal.startsWith('/') && !trimmedVal.startsWith('//') && (key.includes('url') || key.includes('link'))) {
      trimmedVal = `https://www.studioincubator.com${trimmedVal}`
    }

    const [updated] = await db
      .update(globalVariables)
      .set({
        value: trimmedVal,
        updatedAt: new Date(),
      })
      .where(eq(globalVariables.key, key))
      .returning()

    if (!updated) {
      return { success: false, error: `Variable "${key}" not found in database.` }
    }

    // Update memory fallback
    const memIdx = memoryVariables.findIndex((m) => m.key === key)
    if (memIdx !== -1) {
      memoryVariables[memIdx].value = trimmedVal
      memoryVariables[memIdx].updatedAt = new Date().toISOString()
    }

    const item: GlobalVariableItem = {
      id: updated.id,
      key: updated.key,
      token: `{{${updated.key}}}`,
      label: updated.label,
      category: updated.category,
      value: updated.value,
      defaultValue: updated.defaultValue,
      description: updated.description || '',
      isSystem: updated.isSystem,
      updatedAt: updated.updatedAt ? new Date(updated.updatedAt).toISOString() : new Date().toISOString(),
    }

    try {
      revalidatePath('/admin/variables')
      revalidatePath('/admin/email-templates')
      revalidatePath('/admin/settings')
      revalidatePath('/blog')
      revalidatePath('/', 'layout')
    } catch {
      // ignore
    }

    return { success: true, variable: item }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to update variable'
    console.error('[updateGlobalVariableAction] Error:', msg)
    return { success: false, error: msg }
  }
}

/**
 * Bulk update multiple global variables in one atomic request.
 */
export async function bulkUpdateGlobalVariablesAction(
  updates: Record<string, string>
): Promise<{
  success: boolean
  updatedCount: number
  error?: string
}> {
  try {
    await requireAdminSession()
    await ensureDatabaseSchema()
    let count = 0

    for (const [key, value] of Object.entries(updates)) {
      const trimmedVal = value.trim()
      await db
        .update(globalVariables)
        .set({
          value: trimmedVal,
          updatedAt: new Date(),
        })
        .where(eq(globalVariables.key, key))

      const memIdx = memoryVariables.findIndex((m) => m.key === key)
      if (memIdx !== -1) {
        memoryVariables[memIdx].value = trimmedVal
      }
      count++
    }

    try {
      revalidatePath('/admin/variables')
      revalidatePath('/admin/email-templates')
      revalidatePath('/', 'layout')
    } catch {
      // ignore
    }

    return { success: true, updatedCount: count }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Bulk update failed'
    return { success: false, updatedCount: 0, error: msg }
  }
}

/**
 * Reset a variable back to its system default value.
 */
export async function resetGlobalVariableAction(
  key: string
): Promise<{
  success: boolean
  variable?: GlobalVariableItem
  error?: string
}> {
  try {
    await requireAdminSession()
    await ensureDatabaseSchema()
    const [existing] = await db
      .select()
      .from(globalVariables)
      .where(eq(globalVariables.key, key))
      .limit(1)

    if (!existing) {
      return { success: false, error: `Variable "${key}" not found.` }
    }

    const [updated] = await db
      .update(globalVariables)
      .set({
        value: existing.defaultValue,
        updatedAt: new Date(),
      })
      .where(eq(globalVariables.key, key))
      .returning()

    const item: GlobalVariableItem = {
      id: updated.id,
      key: updated.key,
      token: `{{${updated.key}}}`,
      label: updated.label,
      category: updated.category,
      value: updated.value,
      defaultValue: updated.defaultValue,
      description: updated.description || '',
      isSystem: updated.isSystem,
      updatedAt: updated.updatedAt ? new Date(updated.updatedAt).toISOString() : new Date().toISOString(),
    }

    try {
      revalidatePath('/admin/variables')
      revalidatePath('/admin/email-templates')
      revalidatePath('/', 'layout')
    } catch {
      // ignore
    }

    return { success: true, variable: item }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to reset variable'
    return { success: false, error: msg }
  }
}

/**
 * Create a new custom global variable.
 */
export async function createCustomGlobalVariableAction(data: {
  key: string
  label: string
  category?: string
  value: string
  description?: string
}): Promise<{
  success: boolean
  variable?: GlobalVariableItem
  error?: string
}> {
  try {
    await requireAdminSession()
    await ensureDatabaseSchema()
    const cleanKey = data.key.toLowerCase().trim().replace(/[^a-z0-9_]/g, '_').replace(/^_+|_+$/g, '')
    if (!cleanKey) {
      return { success: false, error: 'Variable key is required (e.g. webinar_url).' }
    }

    const cleanLabel = data.label.trim() || cleanKey
    const cleanCategory = data.category?.trim().toLowerCase() || 'custom'
    const cleanVal = data.value.trim()
    const cleanDesc = data.description?.trim() || 'Custom fixed variable'

    const [inserted] = await db
      .insert(globalVariables)
      .values({
        key: cleanKey,
        label: cleanLabel,
        category: cleanCategory,
        value: cleanVal,
        defaultValue: cleanVal,
        description: cleanDesc,
        isSystem: false,
      })
      .returning()

    const item: GlobalVariableItem = {
      id: inserted.id,
      key: inserted.key,
      token: `{{${inserted.key}}}`,
      label: inserted.label,
      category: inserted.category,
      value: inserted.value,
      defaultValue: inserted.defaultValue,
      description: inserted.description || '',
      isSystem: inserted.isSystem,
      updatedAt: inserted.updatedAt ? new Date(inserted.updatedAt).toISOString() : new Date().toISOString(),
    }

    memoryVariables.push(item)

    try {
      revalidatePath('/admin/variables')
      revalidatePath('/admin/email-templates')
      revalidatePath('/', 'layout')
    } catch {
      // ignore
    }

    return { success: true, variable: item }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to create custom variable'
    if (msg.includes('unique') || msg.includes('duplicate')) {
      return { success: false, error: `A variable with key "{{${data.key}}}" already exists.` }
    }
    return { success: false, error: msg }
  }
}

/**
 * Delete a user-created custom variable. System variables cannot be deleted.
 */
export async function deleteCustomGlobalVariableAction(
  key: string
): Promise<{
  success: boolean
  error?: string
}> {
  try {
    await requireAdminSession()
    await ensureDatabaseSchema()
    const [existing] = await db
      .select()
      .from(globalVariables)
      .where(eq(globalVariables.key, key))
      .limit(1)

    if (!existing) {
      return { success: false, error: 'Variable not found.' }
    }

    if (existing.isSystem) {
      return { success: false, error: 'System variables cannot be deleted. You can edit their values or reset them to default.' }
    }

    await db.delete(globalVariables).where(eq(globalVariables.key, key))
    memoryVariables = memoryVariables.filter((m) => m.key !== key)

    try {
      revalidatePath('/admin/variables')
      revalidatePath('/admin/email-templates')
      revalidatePath('/', 'layout')
    } catch {
      // ignore
    }

    return { success: true }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to delete variable'
    return { success: false, error: msg }
  }
}

/**
 * Universal helper for dispatchers, blog blocks, and email renderers
 * to get the authoritative live key-value dictionary.
 */
export async function getLiveGlobalVariablesMap(): Promise<Record<string, string>> {
  const res = await getGlobalVariablesAction()
  const baseMap: Record<string, string> = { ...res.valuesMap }

  try {
    const { getCampusSettingsAction } = await import('./settingsActions')
    const settings = await getCampusSettingsAction().catch(() => null)

    const overrides: Record<string, string> = {}

    if (settings) {
      if (settings.instituteLegalName) {
        overrides.studio_name = settings.instituteLegalName
        overrides.institute_name = settings.instituteLegalName
      }
      if (settings.tagline) overrides.tagline = settings.tagline
      if (settings.deskPhone) {
        overrides.studio_phone = settings.deskPhone
        overrides.studio_mobile = settings.deskPhone
        overrides.desk_phone = settings.deskPhone
      }
      if (settings.whatsappPhone) {
        overrides.studio_whatsapp = settings.whatsappPhone
        overrides.whatsapp_phone = settings.whatsappPhone
        overrides.whatsapp_link = `https://wa.me/${settings.whatsappPhone.replace(/\D/g, '')}`
      }
      if (settings.supportEmail) {
        overrides.studio_email = settings.supportEmail
        overrides.support_email = settings.supportEmail
      }
      if (settings.campusLocation) {
        overrides.studio_address = settings.campusLocation
        overrides.campus_location = settings.campusLocation
      }
      if (settings.landmarkNotice) overrides.landmark_notice = settings.landmarkNotice
      if (settings.googleMapsUrl) {
        overrides.maps_url = settings.googleMapsUrl
        overrides.google_maps_url = settings.googleMapsUrl
      }
      if (settings.studioHours) overrides.studio_hours = settings.studioHours
      if (settings.enquiriesHours) overrides.enquiries_hours = settings.enquiriesHours
    }

    for (const [k, v] of Object.entries(overrides)) {
      baseMap[k] = v
      baseMap[k.toLowerCase()] = v
    }
  } catch (err) {
    console.warn('[getLiveGlobalVariablesMap] Could not merge live cohort/settings:', err)
  }

  return baseMap
}
