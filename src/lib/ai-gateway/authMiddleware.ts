import crypto from 'crypto'
import { db } from '@/db'
import { aiApiKeys, aiGatewaySettings, type AiApiKey, type AiGatewaySetting } from '@/db/schema'
import { eq, sql } from 'drizzle-orm'
import { formatAiError } from './responseFormatter'
import type { AiGatewayScope, AiErrorEnvelope } from './types'

export interface AuthSuccessResult {
  authenticated: true
  apiKey: AiApiKey
  settings: AiGatewaySetting
}

export interface AuthFailureResult {
  authenticated: false
  error: AiErrorEnvelope
}

export type AuthResult = AuthSuccessResult | AuthFailureResult

export function hashApiKey(key: string): string {
  return crypto.createHash('sha256').update(key.trim()).digest('hex')
}

export function extractBearerToken(req: Request): string | null {
  const authHeader = req.headers.get('authorization')
  if (authHeader && authHeader.toLowerCase().startsWith('bearer ')) {
    return authHeader.substring(7).trim()
  }

  const customHeader = req.headers.get('x-api-key')
  if (customHeader) {
    return customHeader.trim()
  }

  try {
    const url = new URL(req.url)
    const queryKey = url.searchParams.get('apiKey') || url.searchParams.get('key')
    if (queryKey) {
      return queryKey.trim()
    }
  } catch {
    // ignore
  }

  return null
}

export async function verifyAiGatewayRequest(
  req: Request,
  requiredScope?: AiGatewayScope
): Promise<AuthResult> {
  const token = extractBearerToken(req)

  if (!token) {
    return {
      authenticated: false,
      error: formatAiError({
        code: 'MISSING_API_KEY',
        issue: 'No API key provided in Authorization header, x-api-key, or apiKey query parameter.',
        resolution: 'Pass your API key as a Bearer token: "Authorization: Bearer studio_ai_live_..."',
      }),
    }
  }

  const keyHash = hashApiKey(token)

  // 1. Find key
  const [keyRecord] = await db
    .select()
    .from(aiApiKeys)
    .where(eq(aiApiKeys.keyHash, keyHash))
    .limit(1)

  if (!keyRecord) {
    return {
      authenticated: false,
      error: formatAiError({
        code: 'INVALID_API_KEY',
        issue: 'The provided API key is invalid or has been deleted.',
        resolution: 'Generate a new API key in the Studio Admin under AI & Automation > AI Gateway & MCP (/admin/ai/gateway).',
      }),
    }
  }

  // 1. Check for 30-minute inactivity timeout if auto-pause is enabled for this key
  const thirtyMinutesMs = 30 * 60 * 1000
  const lastActiveTimestamp = keyRecord.lastUsedAt
    ? new Date(keyRecord.lastUsedAt).getTime()
    : new Date(keyRecord.createdAt).getTime()
  const isInactiveOver30Min = Date.now() - lastActiveTimestamp > thirtyMinutesMs

  if (keyRecord.autoPauseEnabled && keyRecord.isActive && isInactiveOver30Min) {
    // Auto-disable in database
    db.update(aiApiKeys)
      .set({ isActive: false })
      .where(eq(aiApiKeys.id, keyRecord.id))
      .catch((err) => console.warn('[AI Gateway] Auto-deactivate key failed:', err))

    return {
      authenticated: false,
      error: formatAiError({
        code: 'API_KEY_INACTIVITY_TIMEOUT',
        issue: `API key '${keyRecord.name}' was automatically disabled after 30 minutes of inactivity.`,
        resolution: 'Go to Studio Incubator Admin Console -> AI & Automation -> AI Gateway & MCP (/admin/ai/gateway) and toggle this key back ON to reactivate it.',
        details: {
          keyName: keyRecord.name,
          inactivityMinutes: Math.round((Date.now() - lastActiveTimestamp) / 60000),
          autoPauseThresholdMinutes: 30,
        },
      }),
    }
  }

  if (!keyRecord.isActive) {
    return {
      authenticated: false,
      error: formatAiError({
        code: 'API_KEY_DEACTIVATED',
        issue: `API key '${keyRecord.name}' is currently DISABLED.`,
        resolution: 'Go to Studio Incubator Admin Console -> AI & Automation -> AI Gateway & MCP (/admin/ai/gateway) and toggle this key back ON to reactivate it.',
        details: {
          keyName: keyRecord.name,
        },
      }),
    }
  }

  // 2. Fetch Master Gateway Settings (Singleton)
  let [settings] = await db.select().from(aiGatewaySettings).limit(1)
  if (!settings) {
    // Fallback if table was freshly created
    const [inserted] = await db.insert(aiGatewaySettings).values({}).returning()
    settings = inserted
  }

  // 3. Verify Master Killswitches
  if (requiredScope) {
    const masterKillswitchBlocked = checkMasterKillswitch(requiredScope, settings)
    if (masterKillswitchBlocked) {
      return {
        authenticated: false,
        error: masterKillswitchBlocked,
      }
    }

    // 4. Verify Per-Key Permissions
    const grantedScopes = keyRecord.scopes || []
    if (!grantedScopes.includes(requiredScope)) {
      return {
        authenticated: false,
        error: formatAiError({
          code: 'SCOPE_NOT_GRANTED',
          blockedScope: requiredScope,
          issue: `This API key lacks permission for '${requiredScope}'.`,
          resolution: `Grant the '${requiredScope}' permission to API key '${keyRecord.name}' in /admin/ai/gateway.`,
          details: { grantedScopes },
        }),
      }
    }
  }

  // 5. Update telemetry asynchronously
  db.update(aiApiKeys)
    .set({
      totalRequests: sql`${aiApiKeys.totalRequests} + 1`,
      lastUsedAt: new Date(),
    })
    .where(eq(aiApiKeys.id, keyRecord.id))
    .catch((err) => console.warn('[AI Gateway] Telemetry update failed:', err))

  return {
    authenticated: true,
    apiKey: keyRecord,
    settings,
  }
}

export function checkMasterKillswitch(
  scope: AiGatewayScope,
  settings: AiGatewaySetting
): AiErrorEnvelope | null {
  switch (scope) {
    case 'blogs:create':
      if (!settings.allowBlogCreation) {
        return formatAiError({
          code: 'MASTER_KILLSWITCH_BLOCKED',
          blockedScope: scope,
          issue: 'Blog creation is disabled globally by system administrator.',
          resolution: 'An administrator must enable "Allow Blog Creation (Drafts)" in /admin/ai/gateway.',
        })
      }
      break

    case 'blogs:update':
      if (!settings.allowBlogUpdates) {
        return formatAiError({
          code: 'MASTER_KILLSWITCH_BLOCKED',
          blockedScope: scope,
          issue: 'Blog updates are disabled globally by system administrator.',
          resolution: 'An administrator must enable "Allow Blog Updates" in /admin/ai/gateway.',
        })
      }
      break

    case 'blogs:publish':
      if (!settings.allowBlogPublishing) {
        return formatAiError({
          code: 'MASTER_KILLSWITCH_BLOCKED',
          blockedScope: scope,
          issue: 'Direct live publishing is disabled in Studio Incubator settings.',
          resolution: 'Save the article with status: "draft" instead, or request an administrator to enable "Allow Direct Publishing" in /admin/ai/gateway.',
        })
      }
      break

    case 'blogs:schedule':
      if (!settings.allowBlogScheduling) {
        return formatAiError({
          code: 'MASTER_KILLSWITCH_BLOCKED',
          blockedScope: scope,
          issue: 'Blog scheduling is disabled globally by system administrator.',
          resolution: 'Save as draft or request an administrator to enable "Allow Scheduling" in /admin/ai/gateway.',
        })
      }
      break

    case 'blogs:delete':
      if (!settings.allowBlogDeletion) {
        return formatAiError({
          code: 'MASTER_KILLSWITCH_BLOCKED',
          blockedScope: scope,
          issue: 'Blog deletion by AI agents is disabled globally.',
          resolution: 'Articles can only be deleted manually via the Admin Dashboard (/admin/blogs).',
        })
      }
      break

    case 'media:upload':
      if (!settings.allowMediaUploads) {
        return formatAiError({
          code: 'MASTER_KILLSWITCH_BLOCKED',
          blockedScope: scope,
          issue: 'External media upload via URL is disabled globally.',
          resolution: 'Use existing media from search_media() or ask an administrator to enable "Allow Media Uploads" in /admin/ai/gateway.',
        })
      }
      break

    case 'components:write':
      if (!settings.allowComponentCreation && !settings.allowComponentUpdates) {
        return formatAiError({
          code: 'MASTER_KILLSWITCH_BLOCKED',
          blockedScope: scope,
          issue: 'Component creation and editing is disabled globally.',
          resolution: 'An administrator must enable "Allow Component Creation/Updates" in /admin/ai/gateway.',
        })
      }
      break

    case 'components:delete':
      if (!settings.allowComponentDeletion) {
        return formatAiError({
          code: 'MASTER_KILLSWITCH_BLOCKED',
          blockedScope: scope,
          issue: 'Component deletion by AI agents is disabled globally.',
          resolution: 'An administrator must enable "Allow Component Deletion" in /admin/ai/gateway.',
        })
      }
      break

    case 'categories:write':
      if (!settings.allowCategoryManagement) {
        return formatAiError({
          code: 'MASTER_KILLSWITCH_BLOCKED',
          blockedScope: scope,
          issue: 'Category management is disabled globally.',
          resolution: 'An administrator must enable "Allow Category Management" in /admin/ai/gateway.',
        })
      }
      break

    case 'categories:delete':
      if (!settings.allowCategoryDeletion) {
        return formatAiError({
          code: 'MASTER_KILLSWITCH_BLOCKED',
          blockedScope: scope,
          issue: 'Category deletion by AI agents is disabled globally.',
          resolution: 'An administrator must enable "Allow Category Deletion" in /admin/ai/gateway.',
        })
      }
      break

    case 'seo:write':
      if (!settings.allowAutonomousSeo) {
        return formatAiError({
          code: 'MASTER_KILLSWITCH_BLOCKED',
          blockedScope: scope,
          issue: 'Autonomous SEO suite updates are currently toggled OFF.',
          resolution: 'Enable the Autonomous SEO toggle in /admin/ai/gateway to activate this module.',
        })
      }
      break

    case 'comments:moderate':
      if (!settings.allowCommentModeration) {
        return formatAiError({
          code: 'MASTER_KILLSWITCH_BLOCKED',
          blockedScope: scope,
          issue: 'AI comment moderation is currently toggled OFF.',
          resolution: 'Enable Comment Moderation in /admin/ai/gateway to activate this module.',
        })
      }
      break
  }

  return null
}
