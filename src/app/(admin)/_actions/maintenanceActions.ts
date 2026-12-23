'use server'

import { eq, sql } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { db } from '@/db'
import { siteMaintenanceSettings } from '@/db/schema'
import { ensureDatabaseSchema } from '@/db/autoMigrate'
import { MaintenanceSettingsData, MaintenancePosition } from '@/lib/maintenance/types'
import { MAINTENANCE_PRESETS } from '@/lib/maintenance/presets'
import { getAdminSession } from '@/lib/adminAuth'

const globalForMaintenance = globalThis as unknown as { __maintenanceColumnsEnsured?: boolean }

// Self-healing direct migration helper for production resilience
async function ensureMaintenanceColumns(): Promise<void> {
  if (process.env.NEXT_PHASE === 'phase-production-build') return
  if (globalForMaintenance.__maintenanceColumnsEnsured) return
  try {
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS custom_site_maintenance (
        id SERIAL PRIMARY KEY,
        is_enabled BOOLEAN NOT NULL DEFAULT false,
        position TEXT NOT NULL DEFAULT 'page',
        headline TEXT DEFAULT 'Under Scheduled Maintenance',
        html_content TEXT NOT NULL DEFAULT '',
        custom_css TEXT DEFAULT '',
        allow_admin_bypass BOOLEAN NOT NULL DEFAULT true,
        dismissable BOOLEAN NOT NULL DEFAULT false,
        is_sticky BOOLEAN NOT NULL DEFAULT false,
        hide_chrome_on_page BOOLEAN NOT NULL DEFAULT true,
        status_code INTEGER NOT NULL DEFAULT 503,
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
      ALTER TABLE custom_site_maintenance ADD COLUMN IF NOT EXISTS headline TEXT DEFAULT 'Under Scheduled Maintenance';
      ALTER TABLE custom_site_maintenance ADD COLUMN IF NOT EXISTS html_content TEXT NOT NULL DEFAULT '';
      ALTER TABLE custom_site_maintenance ADD COLUMN IF NOT EXISTS custom_css TEXT DEFAULT '';
      ALTER TABLE custom_site_maintenance ADD COLUMN IF NOT EXISTS allow_admin_bypass BOOLEAN NOT NULL DEFAULT true;
      ALTER TABLE custom_site_maintenance ADD COLUMN IF NOT EXISTS dismissable BOOLEAN NOT NULL DEFAULT false;
      ALTER TABLE custom_site_maintenance ADD COLUMN IF NOT EXISTS is_sticky BOOLEAN NOT NULL DEFAULT false;
      ALTER TABLE custom_site_maintenance ADD COLUMN IF NOT EXISTS hide_chrome_on_page BOOLEAN NOT NULL DEFAULT true;
      ALTER TABLE custom_site_maintenance ADD COLUMN IF NOT EXISTS status_code INTEGER NOT NULL DEFAULT 503;
    `)
    globalForMaintenance.__maintenanceColumnsEnsured = true
  } catch (e) {
    console.warn('[Maintenance] Auto-column check warning:', e)
  }
}

function buildDefaultMaintenanceSettings(): MaintenanceSettingsData {
  const defaultPreset = MAINTENANCE_PRESETS[0]
  return {
    id: 1,
    isEnabled: false,
    position: 'page',
    headline: 'Under Scheduled Maintenance',
    htmlContent: defaultPreset.htmlContent,
    customCss: '',
    allowAdminBypass: true,
    dismissable: false,
    hideChromeOnPage: true,
    statusCode: 503,
  }
}

export async function getMaintenanceSettingsAction(): Promise<{
  success: boolean
  data: MaintenanceSettingsData
}> {
  if (process.env.NEXT_PHASE === 'phase-production-build') {
    return {
      success: true,
      data: buildDefaultMaintenanceSettings(),
    }
  }

  await ensureMaintenanceColumns()
  await ensureDatabaseSchema().catch(() => {})

  try {
    const rows = await db
      .select()
      .from(siteMaintenanceSettings)
      .where(eq(siteMaintenanceSettings.id, 1))
      .limit(1)

    if (rows.length > 0) {
      const r = rows[0]
      return {
        success: true,
        data: {
          id: r.id,
          isEnabled: Boolean(r.isEnabled),
          position: (r.position as MaintenancePosition) || 'page',
          headline: r.headline || 'Under Scheduled Maintenance',
          htmlContent: r.htmlContent || '',
          customCss: r.customCss || '',
          allowAdminBypass: Boolean(r.allowAdminBypass),
          dismissable: Boolean(r.dismissable),
          isSticky: Boolean(r.isSticky),
          hideChromeOnPage: Boolean(r.hideChromeOnPage),
          statusCode: r.statusCode || 503,
          updatedAt: r.updatedAt ? new Date(r.updatedAt).toISOString() : undefined,
        },
      }
    }

    // Fallback default
    return {
      success: true,
      data: buildDefaultMaintenanceSettings(),
    }
  } catch (err) {
    console.error('Failed to get maintenance settings:', err)
    return {
      success: false,
      data: buildDefaultMaintenanceSettings(),
    }
  }
}

export async function saveMaintenanceSettingsAction(data: {
  isEnabled: boolean
  position: MaintenancePosition
  headline?: string
  htmlContent: string
  customCss?: string
  allowAdminBypass?: boolean
  dismissable?: boolean
  isSticky?: boolean
  hideChromeOnPage?: boolean
  statusCode?: number
}): Promise<{ success: boolean; message: string }> {
  const session = await getAdminSession()
  if (!session) {
    return { success: false, message: 'Unauthorized: Admin authentication required.' }
  }
  await ensureMaintenanceColumns()
  await ensureDatabaseSchema().catch(() => {})

  try {
    const isEnabled = Boolean(data.isEnabled)
    const position = data.position || 'page'
    const headline = data.headline?.trim() || 'Under Scheduled Maintenance'
    const htmlContent = data.htmlContent || ''
    const customCss = data.customCss || ''
    const allowAdminBypass = data.allowAdminBypass !== false
    const dismissable = Boolean(data.dismissable)
    const isSticky = Boolean(data.isSticky)
    const hideChromeOnPage = data.hideChromeOnPage !== false
    const statusCode = data.statusCode || 503

    const existing = await db
      .select({ id: siteMaintenanceSettings.id })
      .from(siteMaintenanceSettings)
      .where(eq(siteMaintenanceSettings.id, 1))
      .limit(1)

    if (existing.length > 0) {
      await db
        .update(siteMaintenanceSettings)
        .set({
          isEnabled,
          position,
          headline,
          htmlContent,
          customCss,
          allowAdminBypass,
          dismissable,
          isSticky,
          hideChromeOnPage,
          statusCode,
          updatedAt: new Date(),
        })
        .where(eq(siteMaintenanceSettings.id, 1))
    } else {
      await db.insert(siteMaintenanceSettings).values({
        id: 1,
        isEnabled,
        position,
        headline,
        htmlContent,
        customCss,
        allowAdminBypass,
        dismissable,
        isSticky,
        hideChromeOnPage,
        statusCode,
      })
    }

    // Invalidate public caches so the mode reflects immediately
    revalidatePath('/', 'layout')
    revalidatePath('/admin/maintenance')

    return {
      success: true,
      message: isEnabled
        ? `Site notice/maintenance mode activated (${position.toUpperCase()} position).`
        : 'Site notice/maintenance mode disabled.',
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    return { success: false, message: `Failed to save maintenance settings: ${msg}` }
  }
}

export async function toggleMaintenanceAction(
  isEnabled: boolean
): Promise<{ success: boolean; message: string }> {
  const session = await getAdminSession()
  if (!session) {
    return { success: false, message: 'Unauthorized: Admin authentication required.' }
  }
  await ensureMaintenanceColumns()
  await ensureDatabaseSchema().catch(() => {})

  try {
    await db
      .update(siteMaintenanceSettings)
      .set({
        isEnabled,
        updatedAt: new Date(),
      })
      .where(eq(siteMaintenanceSettings.id, 1))

    revalidatePath('/', 'layout')
    revalidatePath('/admin/maintenance')

    return {
      success: true,
      message: isEnabled
        ? 'Maintenance mode is now LIVE across public pages.'
        : 'Maintenance mode has been turned OFF.',
    }
  } catch (err) {
    return { success: false, message: 'Failed to toggle maintenance mode.' }
  }
}
