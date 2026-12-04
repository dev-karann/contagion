'use client'

import React, { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import {
  getMigrationStatsAction,
  migrateLocalToR2Action,
  migrateR2ToLocalAction,
  MigrationStats,
  MigrationExecutionResult,
} from '@/app/(admin)/_actions/migrationActions'
import {
  ArrowLeftRight,
  CloudUpload,
  CloudDownload,
  HardDrive,
  Cloud,
  Database,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Sparkles,
  Check,
  X,
  ShieldCheck,
  AlertTriangle,
} from 'lucide-react'

export const MediaMigrationHub: React.FC = () => {
  const [stats, setStats] = useState<MigrationStats | null>(null)
  const [isLoadingStats, setIsLoadingStats] = useState(false)
  const [isMigrating, setIsMigrating] = useState(false)
  const [activeDirection, setActiveDirection] = useState<'to-r2' | 'to-local' | null>(null)
  const [batchLimit, setBatchLimit] = useState<number>(3)
  const [lastResult, setLastResult] = useState<MigrationExecutionResult | null>(null)
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null)
  const [mounted, setMounted] = useState(false)
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean
    direction: 'to-r2' | 'to-local'
    batchLimit: number
  } | null>(null)

  const loadStats = async () => {
    setIsLoadingStats(true)
    try {
      const data = await getMigrationStatsAction()
      setStats(data)
    } catch (err) {
      console.error('Failed to load migration stats:', err)
    } finally {
      setIsLoadingStats(false)
    }
  }

  useEffect(() => {
    setMounted(true)
    loadStats()
  }, [])

  const formatSize = (bytes: number): string => {
    if (!bytes || bytes === 0) return '0 B'
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
  }

  const handleMigrateToR2 = async () => {
    if (isMigrating) return
    setIsMigrating(true)
    setActiveDirection('to-r2')
    setLastResult(null)

    try {
      const res = await migrateLocalToR2Action({ limit: batchLimit })
      setLastResult(res)
      await loadStats()
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Migration failed'
      setLastResult({
        success: false,
        direction: 'local-to-r2',
        transferredCount: 0,
        skippedCount: 0,
        failedCount: 1,
        items: [],
        message: msg,
      })
    } finally {
      setIsMigrating(false)
      setActiveDirection(null)
    }
  }

  const handleMigrateToLocal = async () => {
    if (isMigrating) return
    setIsMigrating(true)
    setActiveDirection('to-local')
    setLastResult(null)

    try {
      const res = await migrateR2ToLocalAction({ limit: batchLimit })
      setLastResult(res)
      await loadStats()
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Reverse migration failed'
      setLastResult({
        success: false,
        direction: 'r2-to-local',
        transferredCount: 0,
        skippedCount: 0,
        failedCount: 1,
        items: [],
        message: msg,
      })
    } finally {
      setIsMigrating(false)
      setActiveDirection(null)
    }
  }

  const handleCopyUrl = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url)
      setCopiedUrl(url)
      setTimeout(() => setCopiedUrl(null), 2000)
    } catch {}
  }

  return (
    <div className="bg-white rounded-2xl border border-[var(--line-2)] p-5 sm:p-6 shadow-2xs space-y-5 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-[var(--line-2)]">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[var(--yellow)]/30 border border-[var(--yellow)]/60 flex items-center justify-center text-[var(--ink)]">
            <ArrowLeftRight className="w-4 h-4 text-[var(--ink)]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-[var(--ink)]">
                Media Storage Migration Hub
              </h2>
              <span className="font-mono text-3xs px-2 py-0.5 rounded-full bg-[var(--canvas-subtle)] text-[var(--fg-3)] border border-[var(--line-2)]">
                Local ⇄ Cloudflare R2
              </span>
            </div>
            <p className="text-2xs text-[var(--fg-3)] mt-0.5">
              Bidirectional batch sync and live transfer between local server disk and Cloudflare R2 bucket.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={loadStats}
          disabled={isLoadingStats || isMigrating}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-[var(--ink)] bg-white border border-[var(--line-2)] hover:bg-slate-50 transition-colors shadow-2xs cursor-pointer disabled:opacity-50 self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoadingStats ? 'animate-spin' : ''}`} />
          <span>Refresh Stats</span>
        </button>
      </div>

      {/* 3-Column Metrics Comparison */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {/* Local Server Disk */}
        <div className="p-3.5 rounded-xl border border-[var(--line-2)] bg-[var(--canvas-subtle)]/50 space-y-1">
          <div className="flex items-center justify-between text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)]">
            <span className="flex items-center gap-1.5 font-semibold">
              <HardDrive className="w-3.5 h-3.5 text-slate-700" />
              <span>Local Storage</span>
            </span>
            <span className="text-3xs font-mono px-1.5 py-0.2 rounded bg-white border border-[var(--line-2)]">
              /public/disk
            </span>
          </div>
          <div className="text-lg font-bold text-[var(--ink)] font-mono">
            {stats ? stats.local.totalCount : '—'}{' '}
            <span className="text-xs font-normal text-[var(--dim)]">files</span>
          </div>
          <div className="text-3xs font-mono text-[var(--dim)] truncate">
            Total Size: {stats ? formatSize(stats.local.totalBytes) : '—'}
          </div>
        </div>

        {/* Cloudflare R2 Bucket */}
        <div className="p-3.5 rounded-xl border border-[var(--line-2)] bg-[var(--canvas-subtle)]/50 space-y-1">
          <div className="flex items-center justify-between text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)]">
            <span className="flex items-center gap-1.5 font-semibold">
              <Cloud className="w-3.5 h-3.5 text-amber-500" />
              <span>Cloudflare R2</span>
            </span>
            <span className="text-3xs font-mono px-1.5 py-0.2 rounded bg-amber-50 text-amber-900 border border-amber-200">
              Active Bucket
            </span>
          </div>
          <div className="text-lg font-bold text-[var(--ink)] font-mono">
            {stats ? stats.r2.totalCount : '—'}{' '}
            <span className="text-xs font-normal text-[var(--dim)]">objects</span>
          </div>
          <div className="text-3xs font-mono text-[var(--dim)] truncate">
            Bucket: {stats?.r2.bucket || 'studio-incubator-media'} • {stats ? formatSize(stats.r2.totalBytes) : '—'}
          </div>
        </div>

        {/* Database Index */}
        <div className="p-3.5 rounded-xl border border-[var(--line-2)] bg-[var(--canvas-subtle)]/50 space-y-1">
          <div className="flex items-center justify-between text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)]">
            <span className="flex items-center gap-1.5 font-semibold">
              <Database className="w-3.5 h-3.5 text-blue-600" />
              <span>Database Registry</span>
            </span>
            <span className="text-3xs font-mono px-1.5 py-0.2 rounded bg-blue-50 text-blue-900 border border-blue-200">
              PostgreSQL
            </span>
          </div>
          <div className="text-lg font-bold text-[var(--ink)] font-mono">
            {stats ? stats.database.totalAssets : '—'}{' '}
            <span className="text-xs font-normal text-[var(--dim)]">assets</span>
          </div>
          <div className="text-3xs font-mono text-[var(--dim)] truncate">
            {stats?.database.r2UrlCount ?? 0} on CDN • {stats?.database.localUrlCount ?? 0} on Local
          </div>
        </div>
      </div>

      {/* Migration Action Bar */}
      <div className="p-4 rounded-xl border border-[var(--line-2)] bg-slate-50 space-y-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Batch Size Selector */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-[var(--ink)]">Batch Size:</span>
            <div className="inline-flex items-center p-0.5 rounded-lg bg-white border border-[var(--line-2)] text-2xs font-mono">
              {[
                { label: '3 images (Test)', val: 3 },
                { label: '10 images', val: 10 },
                { label: '25 images', val: 25 },
                { label: 'All (100)', val: 100 },
              ].map((opt) => (
                <button
                  key={opt.val}
                  type="button"
                  onClick={() => setBatchLimit(opt.val)}
                  disabled={isMigrating}
                  className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                    batchLimit === opt.val
                      ? 'bg-[var(--ink)] text-white font-bold shadow-2xs'
                      : 'text-[var(--fg-3)] hover:text-[var(--ink)] hover:bg-slate-100'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              type="button"
              onClick={() => setConfirmModal({ isOpen: true, direction: 'to-r2', batchLimit })}
              disabled={isMigrating}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-[var(--ink)] bg-[var(--yellow)] hover:bg-[#fff945] transition-all shadow-xs cursor-pointer disabled:opacity-50"
            >
              {isMigrating && activeDirection === 'to-r2' ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Migrating to R2...</span>
                </>
              ) : (
                <>
                  <CloudUpload className="w-3.5 h-3.5" />
                  <span>Migrate to Cloudflare R2 ({batchLimit})</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setConfirmModal({ isOpen: true, direction: 'to-local', batchLimit })}
              disabled={isMigrating}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold text-[var(--ink)] bg-white border border-[var(--line-2)] hover:bg-slate-100 transition-colors shadow-2xs cursor-pointer disabled:opacity-50"
            >
              {isMigrating && activeDirection === 'to-local' ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Downloading...</span>
                </>
              ) : (
                <>
                  <CloudDownload className="w-3.5 h-3.5" />
                  <span>Reverse Migrate to Local ({batchLimit})</span>
                </>
              )}
            </button>
          </div>
        </div>

        <p className="text-3xs text-[var(--dim)] leading-relaxed">
          💡 <strong>Safe Migration Mode</strong>: Running with batch size {batchLimit} migrates a controlled slice of images without touching your active production traffic. Once uploaded to R2, database image delivery URLs immediately switch to the Cloudflare R2 public CDN.
        </p>
      </div>

      {/* Migration Results Banner / Card */}
      {lastResult && (
        <div
          className={`p-4 rounded-xl border text-xs space-y-3 animate-in fade-in duration-200 ${
            lastResult.success
              ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
              : 'bg-red-50 border-red-200 text-red-900'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-bold">
              {lastResult.success ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
              )}
              <span>{lastResult.message}</span>
            </div>
            <span className="font-mono text-3xs font-semibold px-2 py-0.5 rounded-md bg-white/80 border border-emerald-300">
              {lastResult.transferredCount} transferred • {lastResult.failedCount} failed
            </span>
          </div>

          {/* Transferred Files Detail List */}
          {lastResult.items.length > 0 && (
            <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
              {lastResult.items.map((item, idx) => (
                <div
                  key={idx}
                  className={`flex items-center justify-between gap-3 p-2 rounded-lg text-2xs ${
                    item.status === 'failed'
                      ? 'bg-red-50/90 border border-red-200/80 text-red-900'
                      : 'bg-white/90 border border-emerald-200/80'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                        item.status === 'failed' ? 'bg-red-500' : 'bg-emerald-500'
                      }`}
                    />
                    <span className="font-semibold text-[var(--ink)] truncate" title={item.filename}>
                      {item.filename}
                    </span>
                    <span className="font-mono text-3xs text-[var(--dim)] shrink-0">
                      ({formatSize(item.size)})
                    </span>
                    {item.error && (
                      <span className="text-3xs text-red-600 truncate font-mono" title={item.error}>
                        — {item.error}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {item.url && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleCopyUrl(item.url)}
                          className="px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-3xs font-mono text-[var(--ink)] transition-colors cursor-pointer inline-flex items-center gap-1"
                        >
                          {copiedUrl === item.url ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-600" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <span>Copy URL</span>
                          )}
                        </button>
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noreferrer"
                          className="p-1 text-[var(--dim)] hover:text-[var(--ink)] transition-colors"
                          title="Open uploaded file in new tab"
                        >
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Confirmation Modal */}
      {confirmModal && mounted && createPortal(
        <div
          onClick={() => setConfirmModal(null)}
          className="fixed inset-0 !m-0 !top-0 !left-0 !right-0 !bottom-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150 font-sans"
          style={{ margin: 0 }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-[var(--line-2)] overflow-hidden animate-in zoom-in-95 duration-150"
            role="dialog"
            aria-modal="true"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--line-2)] bg-[var(--canvas-subtle)]">
              <div className="flex items-center gap-2.5">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                  confirmModal.direction === 'to-r2'
                    ? 'bg-[var(--yellow)]/30 border border-[var(--yellow)]/60 text-[var(--ink)]'
                    : 'bg-blue-100 border border-blue-200 text-blue-700'
                }`}>
                  {confirmModal.direction === 'to-r2' ? (
                    <CloudUpload className="w-4 h-4" />
                  ) : (
                    <CloudDownload className="w-4 h-4" />
                  )}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[var(--ink)]">
                    {confirmModal.direction === 'to-r2'
                      ? 'Confirm Cloudflare R2 Migration'
                      : 'Confirm Reverse Migration to Local'}
                  </h3>
                  <p className="text-3xs text-[var(--fg-3)]">
                    {confirmModal.direction === 'to-r2'
                      ? 'Upload local server images to Cloudflare R2 CDN bucket'
                      : 'Download Cloudflare R2 assets to local disk'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setConfirmModal(null)}
                className="p-1 rounded-md text-[var(--dim)] hover:text-[var(--ink)] hover:bg-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4">
              {/* Transfer Details Card */}
              <div className="p-3.5 rounded-xl border border-[var(--line-2)] bg-slate-50 space-y-2.5 text-xs">
                <div className="flex items-center justify-between text-2xs">
                  <span className="font-semibold text-[var(--fg-3)]">Transfer Route:</span>
                  <span className="font-mono font-bold text-[var(--ink)]">
                    {confirmModal.direction === 'to-r2'
                      ? 'Local Disk ➔ Cloudflare R2'
                      : 'Cloudflare R2 ➔ Local Disk'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-2xs">
                  <span className="font-semibold text-[var(--fg-3)]">Batch Size:</span>
                  <span className="font-mono font-bold px-2 py-0.5 rounded bg-white border border-[var(--line-2)] text-[var(--ink)]">
                    {confirmModal.batchLimit} image(s)
                  </span>
                </div>
                <div className="flex items-center justify-between text-2xs">
                  <span className="font-semibold text-[var(--fg-3)]">Target CDN / Delivery:</span>
                  <span className="font-mono text-3xs text-[var(--ink)] truncate max-w-[260px]">
                    {confirmModal.direction === 'to-r2'
                      ? 'https://media.studioincubator.com/...'
                      : '/uploads/...'}
                  </span>
                </div>
              </div>

              {/* Safety Assurance Callout */}
              <div className="p-3.5 rounded-xl border border-amber-200/80 bg-amber-50/70 text-xs text-amber-950 space-y-1.5">
                <div className="flex items-center gap-1.5 font-bold text-amber-900 text-2xs">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span>Non-Destructive & Safe Operation</span>
                </div>
                <p className="text-3xs text-amber-900/90 leading-relaxed">
                  {confirmModal.direction === 'to-r2' ? (
                    <>
                      Local disk files in <code className="font-mono bg-white/80 px-1 py-0.2 rounded border border-amber-200">/public/images</code> are <strong>never deleted</strong>. Files are safely copied to Cloudflare R2, and database references are updated to point to the CDN.
                    </>
                  ) : (
                    <>
                      Cloudflare R2 bucket objects are <strong>preserved in place</strong>. Downloaded files will be written to <code className="font-mono bg-white/80 px-1 py-0.2 rounded border border-amber-200">/public/uploads</code>, and database records will be switched to local URLs.
                    </>
                  )}
                </p>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-end gap-2.5 px-6 py-3.5 border-t border-[var(--line-2)] bg-[var(--canvas-subtle)]">
              <button
                type="button"
                onClick={() => setConfirmModal(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-[var(--fg-2)] bg-white border border-[var(--line-2)] hover:bg-slate-100 transition-colors shadow-2xs cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  const dir = confirmModal.direction
                  setConfirmModal(null)
                  if (dir === 'to-r2') {
                    handleMigrateToR2()
                  } else {
                    handleMigrateToLocal()
                  }
                }}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer ${
                  confirmModal.direction === 'to-r2'
                    ? 'text-[var(--ink)] bg-[var(--yellow)] hover:bg-[#fff945]'
                    : 'text-white bg-[var(--ink)] hover:bg-slate-800'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>
                  Confirm & Start {confirmModal.direction === 'to-r2' ? 'R2 Migration' : 'Local Download'} ({confirmModal.batchLimit})
                </span>
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  )
}
