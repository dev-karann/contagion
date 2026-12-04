'use client'

import React, { useState, useTransition } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import {
  Globe,
  Bot,
  Layers,
  Code,
  FileCode,
  Activity,
  Sparkles,
  TrendingUp,
  CheckCircle2,
  RefreshCw,
  ExternalLink,
} from 'lucide-react'
import {
  SeoOverviewPayload,
  PageMetadataData,
} from '@/lib/seo/types'
import { PagesDirectoryTable } from './PagesDirectoryTable'
import { EditPageSeoDrawer } from './EditPageSeoDrawer'
import { GlobalSeoSettingsSection } from './GlobalSeoSettingsSection'
import { AeoAiSearchSection } from './AeoAiSearchSection'
import { MultiSchemaStudioSection } from './MultiSchemaStudioSection'
import { TrackingScriptsSection } from './TrackingScriptsSection'
import { SitemapsRobotsSection } from './SitemapsRobotsSection'

interface SeoManagerClientProps {
  initialData: SeoOverviewPayload
}

export type SeoTab = 'pages' | 'global' | 'aeo' | 'schemas' | 'scripts' | 'sitemaps'

export function SeoManagerClient({ initialData }: SeoManagerClientProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const searchParams = useSearchParams()
  const tabParam = searchParams?.get('tab') as SeoTab | null
  const [activeTab, setActiveTabState] = useState<SeoTab>(
    tabParam && ['pages', 'global', 'aeo', 'schemas', 'scripts', 'sitemaps'].includes(tabParam)
      ? tabParam
      : 'pages'
  )

  const handleTabChange = (tabId: SeoTab) => {
    setActiveTabState(tabId)
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', `/admin/seo?tab=${tabId}`)
    }
  }
  const [selectedPageForEdit, setSelectedPageForEdit] = useState<PageMetadataData | null>(null)

  const handleRefresh = () => {
    startTransition(() => {
      router.refresh()
    })
  }

  const { stats, pages, schemas, scripts, globalSettings } = initialData

  return (
    <div className="space-y-8 font-sans pb-16">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[var(--dim)] mb-1">
            <Globe className="w-3.5 h-3.5 text-ink" />
            <span>Growth & Search Engine Optimization</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-ink tracking-tight">
            SEO, AEO & Tracking Control Center
          </h1>
          <p className="text-xs sm:text-sm text-[var(--fg-2)] mt-1">
            Manage search metadata, AI answer engine citations, multiple JSON-LD schemas, and
            code placement across Header, Body, and Footer.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={isPending}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-[var(--line-2)] text-xs font-semibold text-ink hover:bg-slate-50 transition-colors shadow-2xs disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isPending ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>

          <a
            href="/sitemap"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-semibold transition-colors shadow-2xs"
          >
            <span>Live Sitemap</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* KPI Stats Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs">
          <div className="text-[11px] font-mono uppercase text-[var(--dim)] font-medium">
            Pages Discovered
          </div>
          <div className="text-2xl font-semibold text-ink mt-1">
            {stats.totalDiscovered}
          </div>
          <div className="text-[11px] text-[var(--fg-3)] mt-0.5">
            {stats.publicPages} core • {stats.blogPages} blog
          </div>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs">
          <div className="text-[11px] font-mono uppercase text-[var(--dim)] font-medium">
            Average SEO Health
          </div>
          <div className="text-2xl font-semibold text-emerald-600 mt-1">
            {stats.averageHealthScore}%
          </div>
          <div className="text-[11px] text-[var(--fg-3)] mt-0.5">
            Across all frontend routes
          </div>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs">
          <div className="text-[11px] font-mono uppercase text-[var(--dim)] font-medium">
            Active Schemas
          </div>
          <div className="text-2xl font-semibold text-ink mt-1">
            {stats.activeSchemasCount}
          </div>
          <div className="text-[11px] text-[var(--fg-3)] mt-0.5">
            JSON-LD Rich Snippets
          </div>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs">
          <div className="text-[11px] font-mono uppercase text-[var(--dim)] font-medium">
            Active Scripts
          </div>
          <div className="text-2xl font-semibold text-ink mt-1">
            {stats.activeScriptsCount}
          </div>
          <div className="text-[11px] text-[var(--fg-3)] mt-0.5">
            Head, Body & Footer
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="border-b border-[var(--line-2)] flex flex-wrap gap-1 sm:gap-2 bg-transparent select-none">
        {[
          { id: 'pages', label: 'Pages & Health Audit', icon: Globe, count: pages.length },
          { id: 'global', label: 'Global SEO & Social', icon: Sparkles },
          { id: 'aeo', label: 'AEO & AI Search', icon: Bot },
          { id: 'schemas', label: 'Multi-Schema Studio', icon: Layers, count: schemas.length },
          { id: 'scripts', label: 'Tracking & Scripts', icon: Code, count: scripts.length },
          { id: 'sitemaps', label: 'Sitemaps', icon: FileCode },
        ].map((tab) => {
          const Icon = tab.icon
          const isActive = activeTab === tab.id

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleTabChange(tab.id as SeoTab)}
              className={`flex items-center gap-2 py-3 px-4 text-xs font-semibold border-b-2 transition-all cursor-pointer ${
                isActive
                  ? 'border-[var(--ink)] text-ink bg-white rounded-t-xl shadow-2xs'
                  : 'border-transparent text-[var(--dim)] hover:text-ink hover:bg-slate-100/60 rounded-t-xl'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span
                  className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full ${
                    isActive ? 'bg-[var(--yellow)] text-ink' : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          )
        })}
      </div>

      {/* Tab Content Panes */}
      <div>
        {activeTab === 'pages' && (
          <PagesDirectoryTable
            pages={pages}
            onEditPage={(p) => setSelectedPageForEdit(p)}
          />
        )}

        {activeTab === 'global' && (
          <GlobalSeoSettingsSection
            initialSettings={globalSettings}
            onSaved={handleRefresh}
          />
        )}

        {activeTab === 'aeo' && (
          <AeoAiSearchSection
            initialSettings={globalSettings}
            pages={pages}
            onSaved={handleRefresh}
          />
        )}

        {activeTab === 'schemas' && (
          <MultiSchemaStudioSection
            schemas={schemas}
            pages={pages}
            onUpdated={handleRefresh}
          />
        )}

        {activeTab === 'scripts' && (
          <TrackingScriptsSection
            scripts={scripts}
            pages={pages}
            globalSettings={globalSettings}
            onUpdated={handleRefresh}
          />
        )}

        {activeTab === 'sitemaps' && (
          <SitemapsRobotsSection
            pages={pages}
            globalSettings={globalSettings}
          />
        )}
      </div>

      {/* Edit Page SEO Drawer */}
      {selectedPageForEdit && (
        <EditPageSeoDrawer
          page={selectedPageForEdit}
          onClose={() => setSelectedPageForEdit(null)}
          onSaved={handleRefresh}
        />
      )}
    </div>
  )
}
