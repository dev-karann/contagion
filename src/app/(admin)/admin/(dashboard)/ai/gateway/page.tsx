import React from 'react'
import { getAiGatewaySettings } from '@/app/(admin)/_actions/aiSettingsActions'
import { getAiApiKeys } from '@/app/(admin)/_actions/aiKeyActions'
import { getAiAuditLogs } from '@/app/(admin)/_actions/aiAuditActions'
import { AiGatewayClient } from './_components/AiGatewayClient'

export const dynamic = 'force-dynamic'

export default async function AiGatewayAdminPage() {
  const [settingsRes, keysRes, auditRes] = await Promise.all([
    getAiGatewaySettings(),
    getAiApiKeys(),
    getAiAuditLogs(40),
  ])

  return (
    <AiGatewayClient
      initialSettings={settingsRes.data}
      initialKeys={(keysRes.data || []) as any}
      initialAuditLogs={(auditRes.data || []) as any}
    />
  )
}
