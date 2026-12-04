import { NextRequest } from 'next/server'
import { getAdminSession } from '@/lib/adminAuth'
import { hashApiKey } from '@/lib/ai-gateway/authMiddleware'

export interface ExternalApiAuthResult {
  authorized: boolean
  user?: { id: number; email: string; name: string; role: string }
  type?: 'admin_session' | 'api_key'
  apiKeyName?: string
  error?: string
}

export interface VerifyExternalApiAuthOptions {
  allowedScopes: string[]
  requiredScope?: string
  scopeErrorMessage?: (keyName: string) => string
}

/**
 * Shared authentication helper for external automation & admin REST APIs (n8n, Zapier, webhooks).
 * Validates incoming requests via:
 * 1. Active Admin user session cookie, OR
 * 2. Static env automation secrets (ADMIN_API_KEY, N8N_WEBHOOK_SECRET, etc.), OR
 * 3. Campus Settings webhookSecret, OR
 * 4. Scoped AI Gateway API Key (passed via x-api-key, x-webhook-secret, Bearer, ?key=, or ?api_key=).
 */
export async function verifyExternalApiAuth(
  req: NextRequest,
  options: VerifyExternalApiAuthOptions
): Promise<ExternalApiAuthResult> {
  // 1. Check active Admin user session cookie
  try {
    const session = await getAdminSession()
    if (session) {
      return {
        authorized: true,
        user: session,
        type: 'admin_session',
      }
    }
  } catch {
    // Session check failed or absent, proceed to API key validation
  }

  // 2. Check API Key for external automations (AI Gateway, n8n, webhooks, cURL)
  const headerKey = req.headers.get('x-api-key') || req.headers.get('x-webhook-secret')
  const authHeader = req.headers.get('authorization')
  const bearerKey = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : null
  const queryKey = req.nextUrl.searchParams.get('key') || req.nextUrl.searchParams.get('api_key')

  const candidateKey = (headerKey || bearerKey || queryKey)?.trim()

  if (candidateKey) {
    // A. Check static environment secrets
    const allowedSecrets = [
      process.env.ADMIN_API_KEY,
      process.env.ADMIN_AUTH_SECRET,
      process.env.AUTH_SECRET,
      process.env.N8N_WEBHOOK_SECRET,
    ].filter(Boolean) as string[]

    if (allowedSecrets.includes(candidateKey)) {
      return { authorized: true, type: 'api_key' }
    }

    // B. Check campus settings webhook secret from DB
    try {
      const { db } = await import('@/db')
      const { campusSettings } = await import('@/db/schema')
      const [settings] = await db.select({ webhookSecret: campusSettings.webhookSecret }).from(campusSettings).limit(1)
      if (settings?.webhookSecret && settings.webhookSecret.trim() === candidateKey) {
        return { authorized: true, type: 'api_key' }
      }
    } catch {}

    // C. Check AI Gateway API keys (hashed in database)
    try {
      const keyHash = hashApiKey(candidateKey)
      const { db } = await import('@/db')
      const { aiApiKeys } = await import('@/db/schema')
      const { eq, sql } = await import('drizzle-orm')

      const [keyRecord] = await db
        .select()
        .from(aiApiKeys)
        .where(eq(aiApiKeys.keyHash, keyHash))
        .limit(1)

      if (keyRecord) {
        // Check auto-pause timeout if enabled for this key
        const thirtyMinutesMs = 30 * 60 * 1000
        const lastActiveTimestamp = keyRecord.lastUsedAt
          ? new Date(keyRecord.lastUsedAt).getTime()
          : new Date(keyRecord.createdAt).getTime()
        const isInactiveOver30Min = Date.now() - lastActiveTimestamp > thirtyMinutesMs

        if (keyRecord.autoPauseEnabled && keyRecord.isActive && isInactiveOver30Min) {
          db.update(aiApiKeys)
            .set({ isActive: false })
            .where(eq(aiApiKeys.id, keyRecord.id))
            .catch(() => {})

          return {
            authorized: false,
            error: `API key '${keyRecord.name}' auto-paused after 30 min of inactivity. Reactivate it in AI Gateway (/admin/ai/gateway).`,
          }
        }

        if (!keyRecord.isActive) {
          return {
            authorized: false,
            error: `API key '${keyRecord.name}' is paused or disabled. Turn it ON in AI Gateway (/admin/ai/gateway).`,
          }
        }

        // Check required scope and allowed scopes
        const grantedScopes = keyRecord.scopes || []
        const { allowedScopes, requiredScope, scopeErrorMessage } = options

        if (requiredScope && !grantedScopes.includes(requiredScope) && !grantedScopes.includes('*')) {
          return {
            authorized: false,
            error: `API key '${keyRecord.name}' lacks scope '${requiredScope}'. Granted: ${grantedScopes.join(', ')}`,
          }
        }

        const hasScopeAccess =
          grantedScopes.includes('*') || allowedScopes.some((scope) => grantedScopes.includes(scope))

        if (!hasScopeAccess) {
          return {
            authorized: false,
            error: scopeErrorMessage
              ? scopeErrorMessage(keyRecord.name)
              : `API key '${keyRecord.name}' lacks required permissions (${allowedScopes.join(', ')}).`,
          }
        }

        // Update telemetry async
        db.update(aiApiKeys)
          .set({
            lastUsedAt: new Date(),
            totalRequests: sql`${aiApiKeys.totalRequests} + 1`,
          })
          .where(eq(aiApiKeys.id, keyRecord.id))
          .catch(() => {})

        return {
          authorized: true,
          type: 'api_key',
          apiKeyName: keyRecord.name,
        }
      }
    } catch (err) {
      console.error('[ApiKeyAuth] Error checking AI Gateway key:', err)
    }
  }

  return {
    authorized: false,
    error: 'Unauthorized: Active admin login or valid API authorization key required.',
  }
}

export async function verifyStudentApiAuth(req: NextRequest): Promise<ExternalApiAuthResult> {
  return verifyExternalApiAuth(req, {
    allowedScopes: ['students:read'],
    requiredScope: 'students:read',
    scopeErrorMessage: (keyName) =>
      `API key '${keyName}' does not have student read permissions (requires students:read).`,
  })
}

export async function verifyFormSubmissionsApiAuth(req: NextRequest): Promise<ExternalApiAuthResult> {
  return verifyExternalApiAuth(req, {
    allowedScopes: ['forms:read'],
    requiredScope: 'forms:read',
    scopeErrorMessage: (keyName) =>
      `API key '${keyName}' lacks required scope 'forms:read'. Please grant 'Read Forms & Submissions' in AI Gateway (/admin/ai/gateway).`,
  })
}

export async function verifySessionApiAuth(req: NextRequest): Promise<ExternalApiAuthResult> {
  return verifyExternalApiAuth(req, {
    allowedScopes: ['sessions:read'],
    requiredScope: 'sessions:read',
    scopeErrorMessage: (keyName) =>
      `API key '${keyName}' lacks required scope 'sessions:read'. Please grant 'Read Sessions & Bookings' in AI Gateway (/admin/ai/gateway).`,
  })
}

