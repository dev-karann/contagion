'use server'

import crypto from 'crypto'
import { db } from '@/db'
import { aiApiKeys } from '@/db/schema'
import { eq, desc, inArray } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { ensureDatabaseSchema } from '@/db/autoMigrate'
import { hashApiKey } from '@/lib/ai-gateway/authMiddleware'
import { ALL_AI_SCOPES } from '@/lib/ai-gateway/types'
import { getAdminSession, requireAdminSession } from '@/lib/adminAuth'
import { encryptVaultSecret, decryptVaultSecret } from '@/lib/security/secretVault'

function resolveAdminSecretKey(row: {
  keyPrefix: string
  encryptedSecret?: string | null
}): string | null {
  const decrypted = decryptVaultSecret(row.encryptedSecret)
  if (decrypted) return decrypted
  if (!row.keyPrefix.endsWith('...') && row.keyPrefix.length > 26) {
    return row.keyPrefix
  }
  return null
}

export interface CreateAiApiKeyInput {
  name: string
  scopes?: string[]
  rateLimitPerMin?: number
  autoPauseEnabled?: boolean
}

export async function generateAiApiKey(input: CreateAiApiKeyInput) {
  try {
    await requireAdminSession()
    await ensureDatabaseSchema()
    if (!input.name || !input.name.trim()) {
      return { success: false, error: 'A descriptive name for the API key is required.' }
    }

    // 1. Generate secure secret token
    const randomHex = crypto.randomBytes(24).toString('hex')
    const rawKey = `contagion_ai_live_${randomHex}`
    const keyPrefix = `${rawKey.slice(0, 20)}...`
    const keyHash = hashApiKey(rawKey)
    const encryptedSecret = encryptVaultSecret(rawKey)

    // 2. Default to safe scopes if none provided
    const defaultScopes = input.scopes && input.scopes.length > 0
      ? input.scopes
      : [
          'blogs:read',
          'blogs:create',
          'blogs:update',
          'media:read',
          'media:upload',
          'components:read',
          'categories:read',
        ]

    // 3. Persist into PostgreSQL
    const [inserted] = await db
      .insert(aiApiKeys)
      .values({
        name: input.name.trim(),
        keyPrefix,
        keyHash,
        encryptedSecret,
        scopes: defaultScopes,
        isActive: true,
        autoPauseEnabled: input.autoPauseEnabled ?? false,
        rateLimitPerMin: input.rateLimitPerMin || 60,
        totalRequests: 0,
        lastUsedAt: new Date(),
      })
      .returning({
        id: aiApiKeys.id,
        name: aiApiKeys.name,
        keyPrefix: aiApiKeys.keyPrefix,
        scopes: aiApiKeys.scopes,
        isActive: aiApiKeys.isActive,
        autoPauseEnabled: aiApiKeys.autoPauseEnabled,
        rateLimitPerMin: aiApiKeys.rateLimitPerMin,
        totalRequests: aiApiKeys.totalRequests,
        lastUsedAt: aiApiKeys.lastUsedAt,
        createdAt: aiApiKeys.createdAt,
      })

    try {
      revalidatePath('/admin/ai/gateway')
    } catch {
      // ignore when called outside Next.js request context
    }

    return {
      success: true,
      rawKey,
      data: {
        ...inserted,
        secretKey: rawKey,
      },
    }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err)
    return { success: false, error: msg }
  }
}

export async function getAiApiKeys() {
  try {
    await requireAdminSession()
    await ensureDatabaseSchema()
    const keys = await db
      .select({
        id: aiApiKeys.id,
        name: aiApiKeys.name,
        keyPrefix: aiApiKeys.keyPrefix,
        encryptedSecret: aiApiKeys.encryptedSecret,
        scopes: aiApiKeys.scopes,
        isActive: aiApiKeys.isActive,
        autoPauseEnabled: aiApiKeys.autoPauseEnabled,
        rateLimitPerMin: aiApiKeys.rateLimitPerMin,
        totalRequests: aiApiKeys.totalRequests,
        lastUsedAt: aiApiKeys.lastUsedAt,
        createdAt: aiApiKeys.createdAt,
      })
      .from(aiApiKeys)
      .orderBy(desc(aiApiKeys.createdAt))

    // Auto-sync keys that have autoPauseEnabled=true and have exceeded 30-min inactivity limit
    const now = Date.now()
    const thirtyMins = 30 * 60 * 1000
    const timedOutIds: number[] = []

    const syncedKeys = keys.map((k) => {
      const { encryptedSecret, ...rest } = k
      const secretKey = resolveAdminSecretKey(k)

      if (!k.autoPauseEnabled) {
        return { ...rest, secretKey }
      }
      const lastActive = k.lastUsedAt ? new Date(k.lastUsedAt).getTime() : new Date(k.createdAt).getTime()
      if (k.isActive && now - lastActive > thirtyMins) {
        timedOutIds.push(k.id)
        return { ...rest, isActive: false, secretKey }
      }
      return { ...rest, secretKey }
    })

    if (timedOutIds.length > 0) {
      db.update(aiApiKeys)
        .set({ isActive: false })
        .where(inArray(aiApiKeys.id, timedOutIds))
        .catch((err) => console.warn('[AI Gateway] Timeout sync failed:', err))
    }

    return { success: true, data: syncedKeys }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err)
    return { success: false, error: msg, data: [] }
  }
}

export async function toggleAiApiKeyAutoPause(id: number, autoPauseEnabled: boolean) {
  try {
    await requireAdminSession()
    await db
      .update(aiApiKeys)
      .set({ autoPauseEnabled })
      .where(eq(aiApiKeys.id, id))

    try {
      revalidatePath('/admin/ai/gateway')
    } catch {}
    return { success: true }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err)
    return { success: false, error: msg }
  }
}

export async function toggleAiApiKeyStatus(id: number, isActive: boolean) {
  try {
    await requireAdminSession()
    const updateData: Record<string, any> = { isActive }
    if (isActive) {
      // When reactivating, reset lastUsedAt to now so the 30-min idle window starts fresh
      updateData.lastUsedAt = new Date()
    }

    await db
      .update(aiApiKeys)
      .set(updateData)
      .where(eq(aiApiKeys.id, id))

    try {
      revalidatePath('/admin/ai/gateway')
    } catch {}
    return { success: true }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err)
    return { success: false, error: msg }
  }
}

export async function updateAiApiKeyScopes(id: number, scopes: string[]) {
  try {
    await requireAdminSession()
    await db
      .update(aiApiKeys)
      .set({ scopes })
      .where(eq(aiApiKeys.id, id))

    try {
      revalidatePath('/admin/ai/gateway')
    } catch {}
    return { success: true }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err)
    return { success: false, error: msg }
  }
}

export async function updateAiApiKey(
  id: number,
  data: {
    name?: string
    scopes?: string[]
    rateLimitPerMin?: number
    autoPauseEnabled?: boolean
  }
) {
  try {
    await requireAdminSession()
    const updateData: Record<string, any> = {}
    if (data.name !== undefined && data.name.trim()) updateData.name = data.name.trim()
    if (data.scopes !== undefined) updateData.scopes = data.scopes
    if (data.rateLimitPerMin !== undefined) updateData.rateLimitPerMin = data.rateLimitPerMin
    if (data.autoPauseEnabled !== undefined) updateData.autoPauseEnabled = data.autoPauseEnabled

    const [updated] = await db
      .update(aiApiKeys)
      .set(updateData)
      .where(eq(aiApiKeys.id, id))
      .returning({
        id: aiApiKeys.id,
        name: aiApiKeys.name,
        keyPrefix: aiApiKeys.keyPrefix,
        scopes: aiApiKeys.scopes,
        isActive: aiApiKeys.isActive,
        autoPauseEnabled: aiApiKeys.autoPauseEnabled,
        rateLimitPerMin: aiApiKeys.rateLimitPerMin,
        totalRequests: aiApiKeys.totalRequests,
        lastUsedAt: aiApiKeys.lastUsedAt,
        createdAt: aiApiKeys.createdAt,
      })

    try {
      revalidatePath('/admin/ai/gateway')
    } catch {}

    return { success: true, data: updated }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err)
    return { success: false, error: msg }
  }
}

export async function regenerateAiApiKeySecret(id: number) {
  try {
    await requireAdminSession()
    await ensureDatabaseSchema()
    const randomHex = crypto.randomBytes(24).toString('hex')
    const rawKey = `contagion_ai_live_${randomHex}`
    const keyHash = hashApiKey(rawKey)
    const encryptedSecret = encryptVaultSecret(rawKey)

    const [updated] = await db
      .update(aiApiKeys)
      .set({
        keyPrefix: `${rawKey.slice(0, 20)}...`,
        keyHash,
        encryptedSecret,
        isActive: true,
        lastUsedAt: new Date(),
      })
      .where(eq(aiApiKeys.id, id))
      .returning({
        id: aiApiKeys.id,
        name: aiApiKeys.name,
        keyPrefix: aiApiKeys.keyPrefix,
        scopes: aiApiKeys.scopes,
        isActive: aiApiKeys.isActive,
        autoPauseEnabled: aiApiKeys.autoPauseEnabled,
        rateLimitPerMin: aiApiKeys.rateLimitPerMin,
        totalRequests: aiApiKeys.totalRequests,
        lastUsedAt: aiApiKeys.lastUsedAt,
        createdAt: aiApiKeys.createdAt,
      })

    try {
      revalidatePath('/admin/ai/gateway')
    } catch {}

    return {
      success: true,
      rawKey,
      data: updated ? { ...updated, secretKey: rawKey } : undefined,
    }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err)
    return { success: false, error: msg }
  }
}

export async function revokeAiApiKey(id: number) {
  try {
    await requireAdminSession()
    await db.delete(aiApiKeys).where(eq(aiApiKeys.id, id))
    try {
      revalidatePath('/admin/ai/gateway')
    } catch {}
    return { success: true }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err)
    return { success: false, error: msg }
  }
}
