import { db } from '@/db'
import { aiAuditLogs } from '@/db/schema'

export interface LogAiAuditParams {
  apiKeyId?: number | null
  action: string
  status: 'success' | 'denied' | 'error'
  endpoint: string
  ipAddress?: string
  details?: Record<string, any>
}

export async function logAiAudit(params: LogAiAuditParams) {
  try {
    await db.insert(aiAuditLogs).values({
      apiKeyId: params.apiKeyId || null,
      action: params.action,
      status: params.status,
      endpoint: params.endpoint,
      ipAddress: params.ipAddress || null,
      details: params.details || {},
    })
  } catch (err) {
    console.warn('[AI Audit] Failed to record log entry:', err)
  }
}
