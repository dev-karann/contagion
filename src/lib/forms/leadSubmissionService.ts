import { db } from '@/db'
import { ensureDatabaseSchema } from '@/db/autoMigrate'
import { formConfigs } from '@/db/schema'
import { eq } from 'drizzle-orm'
import {
  INITIAL_FORM_CONFIGS,
  type FormConfigItem,
} from '@/app/(admin)/admin/(dashboard)/leads/_components/types'

/**
 * Recursively strips out literal "$undefined", "undefined", or JS undefined, converting them to null.
 */
export function sanitizeFormPayload(data: Record<string, unknown>): Record<string, unknown> {
  const result: Record<string, unknown> = {}
  for (const [key, val] of Object.entries(data)) {
    if (val === undefined || val === '$undefined' || val === 'undefined') {
      result[key] = null
    } else if (
      typeof val === 'string' &&
      (val.trim() === '$undefined' || val.trim() === 'undefined')
    ) {
      result[key] = null
    } else if (typeof val === 'object' && val !== null && !Array.isArray(val)) {
      result[key] = sanitizeFormPayload(val as Record<string, unknown>)
    } else {
      result[key] = val
    }
  }
  return result
}

/**
 * Maps a database form_configs row into the structured FormConfigItem UI/service model.
 */
export function mapFormConfigRow(row: typeof formConfigs.$inferSelect): FormConfigItem {
  return {
    id: row.slug,
    slug: row.slug,
    name: row.name,
    route: row.route,
    description: row.description || '',
    badgeColor: row.badgeColor || 'bg-slate-100 text-slate-700 border-slate-200',
    dotColor: row.dotColor || 'bg-slate-500',
    status: (row.status as FormConfigItem['status']) || 'Live',
    submissionCount: 0,
    fields: (row.fields as unknown as FormConfigItem['fields']) || [],
    submitConfig: (row.submitConfig as unknown as FormConfigItem['submitConfig']) || undefined,
    clientTemplate: (row.clientTemplate as unknown as FormConfigItem['clientTemplate']) || {
      enabled: false,
      subject: '',
      body: '',
    },
    adminTemplate: (row.adminTemplate as unknown as FormConfigItem['adminTemplate']) || {
      enabled: false,
      subject: '',
      body: '',
    },
    notifications: (row.notifications as unknown as FormConfigItem['notifications']) || {
      enabled: false,
      emailNotificationsEnabled: false,
      adminRecipients: '',
      clientAutoReplyEnabled: false,
      webhookEnabled: false,
      webhookUrl: '',
      inAppAlertsEnabled: false,
    },
  }
}

/**
 * Fetches full unredacted form configuration internally on the server (including admin recipients & webhooks).
 * Public client-facing queries must use redacted actions instead.
 */
export async function getFormConfigInternal(slugOrId: string): Promise<FormConfigItem | null> {
  try {
    await ensureDatabaseSchema()
    const [row] = await db
      .select()
      .from(formConfigs)
      .where(eq(formConfigs.slug, slugOrId))
      .limit(1)

    if (row) {
      return mapFormConfigRow(row)
    }
  } catch (err) {
    console.error(`Error fetching form config for slug ${slugOrId}:`, err)
  }

  return INITIAL_FORM_CONFIGS.find((f) => f.slug === slugOrId || f.id === slugOrId) || null
}
