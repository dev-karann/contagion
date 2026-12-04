'use server'

import { db } from '@/db'
import { aiAuditLogs, aiApiKeys } from '@/db/schema'
import { desc, eq } from 'drizzle-orm'
import { getAdminSession } from '@/lib/adminAuth'

export async function getAiAuditLogs(limit: number = 50, offset: number = 0) {
  try {
    const session = await getAdminSession()
    if (!session) {
      return { success: false, error: 'Unauthorized: Admin authentication required.', data: [] }
    }

    const rows = await db
      .select({
        id: aiAuditLogs.id,
        action: aiAuditLogs.action,
        status: aiAuditLogs.status,
        endpoint: aiAuditLogs.endpoint,
        ipAddress: aiAuditLogs.ipAddress,
        details: aiAuditLogs.details,
        createdAt: aiAuditLogs.createdAt,
        keyName: aiApiKeys.name,
        keyPrefix: aiApiKeys.keyPrefix,
      })
      .from(aiAuditLogs)
      .leftJoin(aiApiKeys, eq(aiAuditLogs.apiKeyId, aiApiKeys.id))
      .orderBy(desc(aiAuditLogs.createdAt))
      .limit(limit)
      .offset(offset)

    return { success: true, data: rows }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err)
    return { success: false, error: msg, data: [] }
  }
}
