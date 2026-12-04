'use client'

import React, { useState } from 'react'
import {
  Layers,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Code,
  ArrowRight,
  ExternalLink,
  RefreshCw,
  Eye,
} from 'lucide-react'
import Link from 'next/link'
import { batchSyncBlogSchemasAction } from '@/app/(admin)/_actions/aiSeoActions'
import { SchemaPreviewModal } from '../modals/SchemaPreviewModal'
import type { SchemaSyncItem } from '../types'

interface SchemaSyncTabProps {
  schemas: SchemaSyncItem[]
  siteUrl?: string
  onRefresh: () => void
}

export const SchemaSyncTab: React.FC<SchemaSyncTabProps> = ({ schemas, siteUrl, onRefresh }) => {
  const [syncing, setSyncing] = useState(false)
  const [syncMessage, setSyncMessage] = useState<string | null>(null)
  const [previewItem, setPreviewItem] = useState<{
    routePath: string
    title: string
    schemaType: string
    json: Record<string, unknown>
  } | null>(null)

  const activeBaseUrl = siteUrl || (typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000')

  const syncedCount = schemas.filter((s) => s.status === 'synced').length
  const partialCount = schemas.filter((s) => s.status === 'partial').length
  const missingCount = schemas.filter((s) => s.status === 'missing').length
  const totalCount = schemas.length

  const handleBatchSync = async () => {
    setSyncing(true)
    setSyncMessage(null)
    try {
      const res = await batchSyncBlogSchemasAction()
      if (res.success) {
        setSyncMessage(`✓ Successfully synchronized schemas! Created: ${res.createdCount}, Updated: ${res.updatedCount}`)
        onRefresh()
      } else {
        setSyncMessage(`Failed: ${res.error}`)
      }
    } catch (err: unknown) {
      setSyncMessage(`Error: ${err instanceof Error ? err.message : String(err)}`)
    } finally {
      setSyncing(false)
    }
  }

  const handlePreview = (item: SchemaSyncItem, type: string) => {
    // Generate mockup JSON-LD for preview
    const sample = {
      '@context': 'https://schema.org',
      '@type': type,
      name: item.title,
      url: `${activeBaseUrl}${item.routePath}`,
      publisher: {
        '@type': 'EducationalOrganization',
        name: 'Studio Incubator',
        url: activeBaseUrl,
      },
    }

    setPreviewItem({
      routePath: item.routePath,
      title: item.title,
      schemaType: type,
      json: sample,
    })
  }

  return (
    <div className="space-y-6">
      {/* Top Banner with 1-Click Batch Sync Button */}
      <div className="p-6 rounded-2xl bg-white border border-[var(--line-2)] shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-ink">Autonomous JSON-LD Multi-Schema Engine</h2>
            <span className="px-2 py-0.5 rounded-full text-2xs font-mono font-bold bg-amber-100 text-amber-800">
              Active
            </span>
          </div>
          <p className="text-xs text-fg-2 max-w-2xl leading-relaxed">
            Auto-generate Google Rich Snippet & AI Search structured data (Article, Course, FAQPage, Organization) directly from article metadata and curriculum specifications.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handleBatchSync}
            disabled={syncing}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-yellow text-ink hover:bg-[#fff945] transition-all shadow-xs cursor-pointer select-none active:scale-95 disabled:opacity-50"
          >
            <Sparkles className="w-4 h-4" />
            <span>{syncing ? 'Generating & Syncing...' : 'Batch Sync All Blog Schemas'}</span>
          </button>
          <Link
            href="/admin/seo/schemas"
            className="px-3.5 py-2 rounded-xl border border-[var(--line-2)] text-xs font-medium text-ink bg-slate-50 hover:bg-slate-100 transition-colors flex items-center gap-1.5"
          >
            <Layers className="w-3.5 h-3.5" /> Manual Schema Studio
          </Link>
        </div>
      </div>

      {syncMessage && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-medium flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{syncMessage}</span>
        </div>
      )}

      {/* Coverage Status Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-white border border-[var(--line-2)] space-y-1">
          <div className="text-2xs font-mono text-emerald-700 font-bold uppercase flex items-center justify-between">
            <span>Fully Synchronized</span>
            <CheckCircle2 className="w-3.5 h-3.5" />
          </div>
          <div className="text-2xl font-extrabold text-ink">{syncedCount} / {totalCount}</div>
          <p className="text-2xs text-fg-3">All recommended schema types active in &lt;head&gt;</p>
        </div>

        <div className="p-4 rounded-xl bg-white border border-[var(--line-2)] space-y-1">
          <div className="text-2xs font-mono text-amber-700 font-bold uppercase flex items-center justify-between">
            <span>Partial Schemas</span>
            <AlertCircle className="w-3.5 h-3.5" />
          </div>
          <div className="text-2xl font-extrabold text-ink">{partialCount}</div>
          <p className="text-2xs text-fg-3">Has base schema, but missing FAQs or secondary type</p>
        </div>

        <div className="p-4 rounded-xl bg-white border border-[var(--line-2)] space-y-1">
          <div className="text-2xs font-mono text-red-700 font-bold uppercase flex items-center justify-between">
            <span>Missing Structured Data</span>
            <AlertCircle className="w-3.5 h-3.5" />
          </div>
          <div className="text-2xl font-extrabold text-ink">{missingCount}</div>
          <p className="text-2xs text-fg-3">Requires 1-click batch generation to activate</p>
        </div>
      </div>

      {/* Schema Inventory Table */}
      <div className="bg-white rounded-2xl border border-[var(--line-2)] shadow-xs overflow-hidden">
        <div className="p-4 border-b border-[var(--line-2)] bg-slate-50/50 flex items-center justify-between">
          <span className="text-xs font-bold text-ink">Structured Data Inventory by Route</span>
          <span className="text-2xs font-mono text-fg-3">{schemas.length} tracked endpoints</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--line-2)] bg-slate-50/80 text-fg-3 font-mono text-2xs uppercase">
                <th className="py-3 px-4">Page / Endpoint</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Active Schemas</th>
                <th className="py-3 px-4">Recommended</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--line-2)]/60">
              {schemas.map((s) => (
                <tr key={s.routePath} className="hover:bg-slate-50/50 transition-colors">
                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-ink line-clamp-1">{s.title}</div>
                    <div className="text-2xs font-mono text-fg-3 flex items-center gap-1.5 mt-0.5">
                      <span className="px-1.5 py-0.2 rounded bg-slate-100 text-fg-2">{s.category}</span>
                      <span>{s.routePath}</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-full text-2xs font-bold font-mono ${
                        s.status === 'synced'
                          ? 'bg-emerald-100 text-emerald-800'
                          : s.status === 'partial'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {s.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {s.existingSchemas.length > 0 ? (
                        s.existingSchemas.map((type) => (
                          <span
                            key={type}
                            className="font-mono text-2xs px-2 py-0.5 rounded-md bg-slate-100 text-ink font-semibold border border-slate-200"
                          >
                            {type}
                          </span>
                        ))
                      ) : (
                        <span className="text-2xs text-fg-3 font-mono">None active</span>
                      )}
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {s.recommendedSchemas.map((type) => (
                        <span
                          key={type}
                          className="font-mono text-2xs px-2 py-0.5 rounded-md bg-amber-50 text-amber-900 font-semibold border border-amber-200/60"
                        >
                          +{type}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <button
                      onClick={() => handlePreview(s, s.recommendedSchemas[0] || 'Article')}
                      className="px-2.5 py-1 rounded-lg border border-[var(--line-2)] hover:bg-slate-100 text-ink text-2xs font-medium inline-flex items-center gap-1 transition-colors"
                    >
                      <Eye className="w-3 h-3" /> Preview JSON-LD
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {previewItem && (
        <SchemaPreviewModal
          isOpen={Boolean(previewItem)}
          onClose={() => setPreviewItem(null)}
          routePath={previewItem.routePath}
          title={previewItem.title}
          schemaType={previewItem.schemaType}
          jsonContent={previewItem.json}
        />
      )}
    </div>
  )
}
