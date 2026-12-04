'use client'

import React, { useState, useTransition } from 'react'
import {
  Sparkles,
  Bot,
  Layers,
  Link2,
  Sliders,
  ShieldCheck,
  ShieldAlert,
  RotateCcw,
  ExternalLink,
  ChevronRight,
} from 'lucide-react'
import Link from 'next/link'
import { AdminTabs } from '@/app/(admin)/admin/_components/AdminTabs'
import { AeoVisibilityTab } from './tabs/AeoVisibilityTab'
import { SchemaSyncTab } from './tabs/SchemaSyncTab'
import { InternalLinksTab } from './tabs/InternalLinksTab'
import { MetaOptimizerTab } from './tabs/MetaOptimizerTab'
import { updateAiGatewayMasterToggles } from '@/app/(admin)/_actions/aiSettingsActions'
import type { AiSeoOverviewPayload } from './types'

interface AiSeoClientProps {
  initialPayload: AiSeoOverviewPayload
}

export const AiSeoClient: React.FC<AiSeoClientProps> = ({ initialPayload }) => {
  const [activeTab, setActiveTab] = useState<'aeo' | 'schemas' | 'links' | 'meta'>('aeo')
  const [payload, setPayload] = useState<AiSeoOverviewPayload>(initialPayload)
  const [isPending, startTransition] = useTransition()
  const [toggling, setToggling] = useState(false)

  const handleToggleAutonomousSeo = async () => {
    setToggling(true)
    const nextState = !payload.autonomousSeoEnabled
    try {
      await updateAiGatewayMasterToggles({
        allowAutonomousSeo: nextState,
      })
      setPayload((prev) => ({
        ...prev,
        autonomousSeoEnabled: nextState,
      }))
    } finally {
      setToggling(false)
    }
  }

  const handleRefresh = () => {
    startTransition(() => {
      // In Next.js App Router, soft reload can trigger router refresh or we can re-fetch
      window.location.reload()
    })
  }

  return (
    <div className="w-full space-y-6">
      {/* Breadcrumb Header */}
      <div className="flex items-center justify-between text-xs font-mono text-fg-3">
        <div className="flex items-center gap-2">
          <Link href="/admin/ai/gateway" className="hover:text-ink transition-colors">
            AI Gateway
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-ink font-semibold">AI SEO Suite</span>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleToggleAutonomousSeo}
            disabled={toggling}
            className={`px-3 py-1 rounded-full text-2xs font-mono font-bold border transition-colors flex items-center gap-1.5 ${
              payload.autonomousSeoEnabled
                ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                : 'bg-slate-100 text-fg-3 border-slate-300'
            }`}
          >
            {payload.autonomousSeoEnabled ? (
              <>
                <ShieldCheck className="w-3 h-3 text-emerald-600" />
                <span>Autonomous SEO: Active</span>
              </>
            ) : (
              <>
                <ShieldAlert className="w-3 h-3 text-slate-400" />
                <span>Autonomous SEO: Guarded</span>
              </>
            )}
          </button>

          <Link
            href="/admin/seo"
            className="text-blue-link hover:underline flex items-center gap-1 text-2xs"
          >
            <span>Manual SEO Hub</span>
            <ExternalLink className="w-3 h-3" />
          </Link>
        </div>
      </div>

      {/* Hero Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-[var(--line-2)] shadow-xs">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700 shadow-sm shrink-0">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl font-bold text-ink tracking-tight">AI SEO Suite & Schema Studio</h1>
              <span className="px-2 py-0.5 rounded-full text-2xs font-mono font-bold bg-yellow text-ink border border-amber-300">
                Live Studio
              </span>
            </div>
            <p className="text-xs text-fg-2 mt-1">
              Answer Engine Optimization (AEO), autonomous JSON-LD schema generation, semantic internal linking, and meta snippet audits.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={handleRefresh}
            className="p-2 rounded-xl border border-[var(--line-2)] text-fg-2 hover:text-ink hover:bg-slate-50 transition-colors"
            title="Refresh AI SEO Telemetry"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Standard Top Tab Navigation */}
      <AdminTabs
        tabs={[
          {
            id: 'aeo',
            label: 'AEO & AI Search Studio',
            icon: <Bot className="w-3.5 h-3.5" />,
            badge: `${payload.aeo.averageScore}/100`,
          },
          {
            id: 'schemas',
            label: 'Autonomous Schema Engine',
            icon: <Layers className="w-3.5 h-3.5" />,
            badge: payload.schemas.length,
          },
          {
            id: 'links',
            label: 'Semantic Internal Links',
            icon: <Link2 className="w-3.5 h-3.5" />,
            badge: payload.internalLinks.length,
          },
          {
            id: 'meta',
            label: 'Meta & SERP Optimizer',
            icon: <Sliders className="w-3.5 h-3.5" />,
            badge: `${payload.stats.metaFixesNeededCount} Fixes`,
          },
        ]}
        activeTab={activeTab}
        onChange={setActiveTab}
      />

      {/* Tab Panels */}
      {activeTab === 'aeo' && <AeoVisibilityTab aeo={payload.aeo} />}
      {activeTab === 'schemas' && (
        <SchemaSyncTab schemas={payload.schemas} siteUrl={payload.siteUrl} onRefresh={handleRefresh} />
      )}
      {activeTab === 'links' && (
        <InternalLinksTab
          opportunities={payload.internalLinks}
          onRefresh={handleRefresh}
        />
      )}
      {activeTab === 'meta' && (
        <MetaOptimizerTab items={payload.metaAudit} siteUrl={payload.siteUrl} onRefresh={handleRefresh} />
      )}
    </div>
  )
}
