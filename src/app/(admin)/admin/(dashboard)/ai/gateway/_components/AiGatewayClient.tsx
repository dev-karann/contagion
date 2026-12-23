'use client'

import React, { useState } from 'react'
import { Bot, BookOpen, ShieldAlert, Key, Activity } from 'lucide-react'
import Link from 'next/link'
import { type AiGatewayClientProps, type ApiKeyItem } from './types'
import { MasterTogglesCard } from './sections/MasterTogglesCard'
import { ApiKeyVaultTable } from './sections/ApiKeyVaultTable'
import { AuditLogViewer } from './sections/AuditLogViewer'
import { GenerateApiKeyModal } from './modals/GenerateApiKeyModal'
import { McpSetupExportModal } from './modals/McpSetupExportModal'
import { AdminTabs } from '@/app/(admin)/admin/_components/AdminTabs'

type ActiveGatewayTab = 'killswitches' | 'keys' | 'telemetry'

export function AiGatewayClient({
  initialSettings,
  initialKeys,
  initialAuditLogs,
}: AiGatewayClientProps) {
  const [activeTab, setActiveTab] = useState<ActiveGatewayTab>('killswitches')
  const [settings, setSettings] = useState(initialSettings)
  const [keys, setKeys] = useState<ApiKeyItem[]>(initialKeys)
  const [isGenerateModalOpen, setIsGenerateModalOpen] = useState(false)
  const [isMcpModalOpen, setIsMcpModalOpen] = useState(false)
  const [selectedMcpKey, setSelectedMcpKey] = useState<ApiKeyItem | null>(null)

  const handleKeyGenerated = (newKey: ApiKeyItem) => {
    setKeys((prev) => [newKey, ...prev])
  }

  return (
    <div className="w-full space-y-8 pb-16">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/90 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-yellow flex items-center justify-center text-ink shadow-sm">
            <Bot className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-ink">AI Gateway & MCP Control Center</h1>
              <span className="px-2 py-0.5 rounded-full text-2xs font-mono font-bold bg-slate-900 text-yellow">
                MCP 2024-11
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Secure Model Context Protocol server and REST gateway for autonomous and faculty-assisted AI agents.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/admin/ai/blog-engine"
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-ink bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
          >
            <BookOpen className="w-4 h-4 text-slate-600" />
            Blog Agent Engine & Prompt
          </Link>
        </div>
      </div>

      {/* Tabs */}
      <AdminTabs
        tabs={[
          {
            id: 'killswitches',
            label: 'Master Killswitches',
            icon: <ShieldAlert className="w-3.5 h-3.5" />,
          },
          {
            id: 'keys',
            label: `API Key Vault (${keys.length})`,
            icon: <Key className="w-3.5 h-3.5" />,
          },
          {
            id: 'telemetry',
            label: 'AI Telemetry & Logs',
            icon: <Activity className="w-3.5 h-3.5" />,
          },
        ]}
        activeTab={activeTab}
        onChange={setActiveTab}
      />

      {/* Section 1: Master Killswitches */}
      {activeTab === 'killswitches' && (
        <MasterTogglesCard
          settings={settings}
          onSettingsChange={setSettings}
        />
      )}

      {/* Section 2: API Keys Vault */}
      {activeTab === 'keys' && (
        <ApiKeyVaultTable
          keys={keys}
          onGenerateClick={() => setIsGenerateModalOpen(true)}
          onMcpConfigClick={() => {
            setSelectedMcpKey(null)
            setIsMcpModalOpen(true)
          }}
          onMcpKeyClick={(key) => {
            setSelectedMcpKey(key)
            setIsMcpModalOpen(true)
          }}
          onKeysChange={setKeys}
        />
      )}

      {/* Section 3: Telemetry Stream */}
      {activeTab === 'telemetry' && (
        <AuditLogViewer initialLogs={initialAuditLogs} />
      )}

      {/* Modals */}
      <GenerateApiKeyModal
        isOpen={isGenerateModalOpen}
        onClose={() => setIsGenerateModalOpen(false)}
        onKeyGenerated={handleKeyGenerated}
      />

      <McpSetupExportModal
        isOpen={isMcpModalOpen}
        onClose={() => {
          setIsMcpModalOpen(false)
          setSelectedMcpKey(null)
        }}
        selectedKey={selectedMcpKey}
      />
    </div>
  )
}
