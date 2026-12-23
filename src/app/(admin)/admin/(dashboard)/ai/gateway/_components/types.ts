import { type AiGatewaySetting } from '@/db/schema'
import { type AiGatewayScope } from '@/lib/ai-gateway/types'

export interface ApiKeyItem {
  id: number
  name: string
  keyPrefix: string
  secretKey?: string | null
  scopes: string[]
  isActive: boolean
  autoPauseEnabled?: boolean
  rateLimitPerMin: number
  totalRequests: number
  lastUsedAt: Date | string | null
  createdAt: Date | string
  updatedAt: Date | string
}

export interface AuditLogItem {
  id: number
  action: string
  status: string
  endpoint: string
  ipAddress: string | null
  details: Record<string, any> | null
  createdAt: Date | string
  keyName: string | null
  keyPrefix: string | null
}

export interface AiGatewayClientProps {
  initialSettings: AiGatewaySetting
  initialKeys: ApiKeyItem[]
  initialAuditLogs: AuditLogItem[]
}
