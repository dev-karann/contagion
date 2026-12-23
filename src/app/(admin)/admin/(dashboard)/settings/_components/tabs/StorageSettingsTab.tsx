'use client'

import React, { useState } from 'react'
import {
  HardDrive,
  Cloud,
  Server,
  KeyRound,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  Globe,
  Zap,
} from 'lucide-react'
import { CampusSettingsFormData } from '../types'
import { MediaMigrationHub } from '../MediaMigrationHub'
import { testCloudflarePurgeAction } from '@/app/(admin)/_actions/settingsActions'

interface StorageSettingsTabProps {
  formData: CampusSettingsFormData
  setFormData: React.Dispatch<React.SetStateAction<CampusSettingsFormData>>
  isEditMode: boolean
  showR2SecretKey: boolean
  setShowR2SecretKey: (val: boolean) => void
  isTestingR2: boolean
  r2TestResult: { success: boolean; message: string } | null
  handleTestR2: () => void
}

export function StorageSettingsTab({
  formData,
  setFormData,
  isEditMode,
  showR2SecretKey,
  setShowR2SecretKey,
  isTestingR2,
  r2TestResult,
  handleTestR2,
}: StorageSettingsTabProps) {
  const [showCfToken, setShowCfToken] = useState(false)
  const [isTestingCf, setIsTestingCf] = useState(false)
  const [cfTestResult, setCfTestResult] = useState<{ success: boolean; message: string } | null>(null)

  const handleTestCloudflarePurge = async () => {
    setIsTestingCf(true)
    setCfTestResult(null)
    try {
      const res = await testCloudflarePurgeAction({
        zoneId: formData.cfZoneId,
        apiToken: formData.cfApiToken,
      })
      setCfTestResult(res)
    } finally {
      setIsTestingCf(false)
    }
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-150">
      {/* Driver Selection */}
      <div className="bg-white rounded-2xl border border-[var(--line-2)] p-5 sm:p-6 shadow-2xs space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-[var(--line-2)]">
          <HardDrive className="w-4 h-4 text-[var(--ink)]" />
          <h2 className="text-sm font-bold text-[var(--ink)]">Primary Storage Driver</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label
            className={`relative flex items-start gap-3 p-4 rounded-xl border transition-all cursor-pointer ${
              formData.storageDriver === 'r2'
                ? 'border-[var(--yellow)] bg-[var(--yellow)]/10 ring-1 ring-[var(--yellow)]'
                : 'border-[var(--line-2)] bg-white hover:border-[var(--ink)]/30'
            } ${!isEditMode ? 'opacity-80 pointer-events-none' : ''}`}
          >
            <input
              type="radio"
              name="storageDriver"
              value="r2"
              checked={formData.storageDriver === 'r2'}
              onChange={() => setFormData({ ...formData, storageDriver: 'r2' })}
              disabled={!isEditMode}
              className="mt-0.5"
            />
            <div>
              <div className="flex items-center gap-2">
                <Cloud className="w-4 h-4 text-[var(--ink)]" />
                <span className="text-xs font-bold text-[var(--ink)]">Cloudflare R2 Object Storage</span>
              </div>
              <p className="text-2xs text-[var(--fg-3)] mt-1 leading-relaxed">
                Global distributed edge bucket with zero egress fees, direct CDN delivery, and automatic presigned uploads.
              </p>
            </div>
          </label>

          <label
            className={`relative flex items-start gap-3 p-4 rounded-xl border transition-all cursor-pointer ${
              formData.storageDriver === 'local'
                ? 'border-[var(--yellow)] bg-[var(--yellow)]/10 ring-1 ring-[var(--yellow)]'
                : 'border-[var(--line-2)] bg-white hover:border-[var(--ink)]/30'
            } ${!isEditMode ? 'opacity-80 pointer-events-none' : ''}`}
          >
            <input
              type="radio"
              name="storageDriver"
              value="local"
              checked={formData.storageDriver === 'local'}
              onChange={() => setFormData({ ...formData, storageDriver: 'local' })}
              disabled={!isEditMode}
              className="mt-0.5"
            />
            <div>
              <div className="flex items-center gap-2">
                <Server className="w-4 h-4 text-[var(--ink)]" />
                <span className="text-xs font-bold text-[var(--ink)]">Local Node.js Server Filesystem</span>
              </div>
              <p className="text-2xs text-[var(--fg-3)] mt-1 leading-relaxed">
                Saves uploaded media files directly to the server&apos;s local <code>public/uploads</code> directory.
              </p>
            </div>
          </label>
        </div>
      </div>

      {/* Cloudflare R2 Credentials */}
      <div className="bg-white rounded-2xl border border-[var(--line-2)] p-5 sm:p-6 shadow-2xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[var(--line-2)]">
          <div className="flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-[var(--ink)]" />
            <h2 className="text-sm font-bold text-[var(--ink)]">Cloudflare R2 Bucket &amp; Credentials</h2>
          </div>
          <button
            type="button"
            onClick={handleTestR2}
            disabled={isTestingR2}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-[var(--ink)] bg-white border border-[var(--line-2)] hover:bg-slate-50 transition-colors shadow-2xs cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-[var(--ink)] ${isTestingR2 ? 'animate-spin' : ''}`} />
            <span>{isTestingR2 ? 'Verifying...' : 'Test R2 Connection'}</span>
          </button>
        </div>

        {r2TestResult && (
          <div
            className={`p-3 rounded-xl border text-xs font-medium flex items-center gap-2 ${
              r2TestResult.success
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-red-50 border-red-200 text-red-800'
            }`}
          >
            {r2TestResult.success ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
            )}
            <span>{r2TestResult.message}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1.5 font-semibold">
              R2 Bucket Name
            </label>
            <input
              type="text"
              disabled={!isEditMode}
              value={formData.storageBucket}
              onChange={(e) => setFormData({ ...formData, storageBucket: e.target.value })}
              placeholder="e.g. studio-incubator-media"
              className="w-full px-3.5 py-2 rounded-lg border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] font-mono focus:outline-none focus:border-[var(--yellow)] disabled:bg-[var(--canvas-subtle)]"
            />
          </div>

          <div>
            <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1.5 font-semibold">
              Cloudflare Account ID
            </label>
            <input
              type="text"
              disabled={!isEditMode}
              value={formData.r2AccountId}
              onChange={(e) => setFormData({ ...formData, r2AccountId: e.target.value })}
              placeholder="e.g. 7a7510c188a448e5a90e4234a4ca0f81"
              className="w-full px-3.5 py-2 rounded-lg border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] font-mono focus:outline-none focus:border-[var(--yellow)] disabled:bg-[var(--canvas-subtle)]"
            />
          </div>

          <div>
            <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1.5 font-semibold">
              Access Key ID
            </label>
            <input
              type="text"
              disabled={!isEditMode}
              value={formData.r2AccessKeyId}
              onChange={(e) => setFormData({ ...formData, r2AccessKeyId: e.target.value })}
              placeholder="R2 S3 Client Access Key"
              className="w-full px-3.5 py-2 rounded-lg border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] font-mono focus:outline-none focus:border-[var(--yellow)] disabled:bg-[var(--canvas-subtle)]"
            />
          </div>

          <div>
            <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1.5 font-semibold">
              Secret Access Key
            </label>
            <div className="relative">
              <input
                type={showR2SecretKey ? 'text' : 'password'}
                disabled={!isEditMode}
                value={formData.r2SecretAccessKey}
                onChange={(e) => setFormData({ ...formData, r2SecretAccessKey: e.target.value })}
                placeholder="R2 S3 Client Secret Key"
                className="w-full px-3.5 py-2 pr-10 rounded-lg border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] font-mono focus:outline-none focus:border-[var(--yellow)] disabled:bg-[var(--canvas-subtle)]"
              />
              <button
                type="button"
                onClick={() => setShowR2SecretKey(!showR2SecretKey)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--dim)] hover:text-[var(--ink)] p-1 rounded"
              >
                {showR2SecretKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Delivery Domains */}
      <div className="bg-white rounded-2xl border border-[var(--line-2)] p-5 sm:p-6 shadow-2xs space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-[var(--line-2)]">
          <Globe className="w-4 h-4 text-[var(--ink)]" />
          <h2 className="text-sm font-bold text-[var(--ink)]">Edge Delivery &amp; Custom CDN Domain</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1.5 font-semibold">
              Custom CDN Domain (Primary)
            </label>
            <input
              type="text"
              disabled={!isEditMode}
              value={formData.r2CustomDomain}
              onChange={(e) => setFormData({ ...formData, r2CustomDomain: e.target.value })}
              placeholder="https://media.studioincubator.com"
              className="w-full px-3.5 py-2 rounded-lg border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] font-mono focus:outline-none focus:border-[var(--yellow)] disabled:bg-[var(--canvas-subtle)]"
            />
            <span className="text-2xs text-[var(--dim)] mt-1 block">
              All copied media URLs will automatically use this custom domain.
            </span>
          </div>

          <div>
            <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1.5 font-semibold">
              Public R2 Dev URL (Fallback)
            </label>
            <input
              type="text"
              disabled={!isEditMode}
              value={formData.publicEdgeUrl}
              onChange={(e) => setFormData({ ...formData, publicEdgeUrl: e.target.value })}
              placeholder="https://pub-....r2.dev"
              className="w-full px-3.5 py-2 rounded-lg border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] font-mono focus:outline-none focus:border-[var(--yellow)] disabled:bg-[var(--canvas-subtle)]"
            />
            <span className="text-2xs text-[var(--dim)] mt-1 block">
              Direct r2.dev dev public URL when no custom domain is configured.
            </span>
          </div>
        </div>

        {/* Auto-Purge CDN Cache (Cloudflare Zone API) */}
        <div className="pt-4 mt-2 border-t border-[var(--line-2)] space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2">
              <Zap className="w-4 h-4 text-[var(--ink)] mt-0.5 shrink-0" />
              <div>
                <h3 className="text-xs font-bold text-[var(--ink)]">
                  Cloudflare CDN Auto-Purge (Instant In-Place Replacement)
                </h3>
                <p className="text-2xs text-[var(--fg-3)] mt-0.5 leading-relaxed">
                  Automatically purges Cloudflare edge cache when an R2 file is replaced or deleted so live URLs update immediately instead of waiting 4 hours.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleTestCloudflarePurge}
              disabled={isTestingCf}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-[var(--ink)] bg-white border border-[var(--line-2)] hover:bg-slate-50 transition-colors shadow-2xs cursor-pointer disabled:opacity-50 shrink-0 self-start sm:self-center"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-[var(--ink)] ${isTestingCf ? 'animate-spin' : ''}`} />
              <span>{isTestingCf ? 'Verifying...' : 'Verify Purge Token'}</span>
            </button>
          </div>

          {cfTestResult && (
            <div
              className={`p-3 rounded-xl border text-xs font-medium flex items-center gap-2 ${
                cfTestResult.success
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-red-50 border-red-200 text-red-800'
              }`}
            >
              {cfTestResult.success ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
              )}
              <span>{cfTestResult.message}</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="cf-zone-id"
                className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1.5 font-semibold"
              >
                Cloudflare Zone ID
              </label>
              <input
                id="cf-zone-id"
                type="text"
                disabled={!isEditMode}
                value={formData.cfZoneId}
                onChange={(e) => setFormData({ ...formData, cfZoneId: e.target.value })}
                placeholder="32-char Zone ID from domain Overview sidebar"
                className="w-full px-3.5 py-2 rounded-lg border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] font-mono placeholder:text-[var(--dim)] focus:outline-none focus:border-[var(--yellow)] disabled:bg-[var(--canvas-subtle)]"
              />
            </div>

            <div>
              <label
                htmlFor="cf-api-token"
                className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1.5 font-semibold"
              >
                Cloudflare Cache Purge API Token
              </label>
              <div className="relative">
                <input
                  id="cf-api-token"
                  type={showCfToken ? 'text' : 'password'}
                  disabled={!isEditMode}
                  value={formData.cfApiToken}
                  onChange={(e) => setFormData({ ...formData, cfApiToken: e.target.value })}
                  placeholder="API Token with Zone → Cache Purge → Purge"
                  className="w-full px-3.5 py-2 pr-10 rounded-lg border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] font-mono placeholder:text-[var(--dim)] focus:outline-none focus:border-[var(--yellow)] disabled:bg-[var(--canvas-subtle)]"
                />
                <button
                  type="button"
                  onClick={() => setShowCfToken(!showCfToken)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--dim)] hover:text-[var(--ink)] p-1 rounded"
                >
                  {showCfToken ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Media Storage Migration Hub (Local ⇄ Cloudflare R2) */}
      <MediaMigrationHub />
    </div>
  )
}
