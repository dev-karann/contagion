'use client'

import React, { useState, useTransition } from 'react'
import Link from 'next/link'
import {
  Power,
  Sparkles,
  ExternalLink,
  Code2,
  Eye,
  Check,
  AlertCircle,
  Layout,
  ArrowUpToLine,
  ArrowDownToLine,
  Smartphone,
  Tablet,
  Monitor,
  Copy,
  Columns,
  Maximize2,
  Settings2,
  Info,
  X,
} from 'lucide-react'
import { MaintenanceSettingsData, MaintenancePosition } from '@/lib/maintenance/types'
import { MAINTENANCE_PRESETS } from '@/lib/maintenance/presets'
import {
  saveMaintenanceSettingsAction,
  toggleMaintenanceAction,
} from '@/app/(admin)/_actions/maintenanceActions'
import { ConfirmDialog, ConfirmDialogConfig } from '@/components/ui/ConfirmDialog'
import { CodeEditor } from '@/components/ui/CodeEditor'

interface MaintenanceClientProps {
  initialData: MaintenanceSettingsData
}

export function MaintenanceClient({ initialData }: MaintenanceClientProps) {
  const [data, setData] = useState<MaintenanceSettingsData>(initialData)
  const [viewMode, setViewMode] = useState<'split' | 'code' | 'preview'>('split')
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop')
  const [showSettingsDrawer, setShowSettingsDrawer] = useState(false)
  const [showCssBox, setShowCssBox] = useState(false)

  const [isPending, startTransition] = useTransition()
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  )
  const [copied, setCopied] = useState(false)
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogConfig | null>(null)
  const hasCustomCloseBtn = Boolean(
    data.htmlContent &&
      (data.htmlContent.includes('id="si-notice-close"') ||
        data.htmlContent.includes('data-dismiss') ||
        data.htmlContent.includes('si-notice-close'))
  )

  const isDarkBanner = Boolean(
    data.htmlContent &&
      (data.htmlContent.includes('text-white') ||
        data.htmlContent.includes('#132855') ||
        data.htmlContent.includes('bg-midnight') ||
        data.htmlContent.includes('#081330') ||
        data.htmlContent.includes('bg-slate-900') ||
        data.htmlContent.includes('bg-slate-950') ||
        data.htmlContent.includes('bg-black') ||
        data.htmlContent.includes('bg-ink') ||
        data.htmlContent.includes('bg-[#132855]'))
  )


  const showToast = (type: 'success' | 'error', message: string) => {
    setFeedback({ type, message })
    setTimeout(() => setFeedback(null), 3500)
  }

  // 1-Click Master Toggle
  const handleToggle = () => {
    const nextState = !data.isEnabled
    setData((prev) => ({ ...prev, isEnabled: nextState }))

    startTransition(async () => {
      const res = await toggleMaintenanceAction(nextState)
      if (res.success) {
        showToast('success', res.message)
      } else {
        showToast('error', res.message)
        setData((prev) => ({ ...prev, isEnabled: !nextState }))
      }
    })
  }

  // Save full configuration
  const handleSave = () => {
    startTransition(async () => {
      const res = await saveMaintenanceSettingsAction({
        isEnabled: data.isEnabled,
        position: data.position,
        headline: data.headline,
        htmlContent: data.htmlContent,
        customCss: data.customCss,
        allowAdminBypass: data.allowAdminBypass,
        dismissable: data.dismissable,
        isSticky: data.isSticky,
        hideChromeOnPage: data.hideChromeOnPage,
        statusCode: data.statusCode,
      })

      if (res.success) {
        showToast('success', res.message)
      } else {
        showToast('error', res.message)
      }
    })
  }

  // Apply a preset template
  const handleApplyPreset = (presetId: string) => {
    const preset = MAINTENANCE_PRESETS.find((p) => p.id === presetId)
    if (!preset) return

    const apply = () => {
      setData((prev) => ({
        ...prev,
        position: preset.position,
        htmlContent: preset.htmlContent,
        customCss: preset.customCss || prev.customCss,
      }))
      showToast('success', `Loaded "${preset.name}" (${preset.position.toUpperCase()} position).`)
    }

    if (data.htmlContent && data.htmlContent.trim() !== '') {
      setConfirmDialog({
        isOpen: true,
        title: 'Load Preset Template',
        description: (
          <span>
            Load template <strong className="text-[var(--ink)] font-semibold">"{preset.name}"</strong>? This will overwrite your current banner/page HTML and custom CSS.
          </span>
        ),
        confirmLabel: 'Load Template',
        cancelLabel: 'Cancel',
        variant: 'yellow',
        requireConfirmationText: 'CONFIRM',
        onConfirm: apply,
      })
      return
    }

    apply()
  }

  const handleCopyHtml = async () => {
    try {
      await navigator.clipboard.writeText(data.htmlContent)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {}
  }

  return (
    <div className="space-y-3 font-sans max-w-[1600px] mx-auto pb-8">
      {/* Toast Feedback Notification */}
      {feedback && (
        <div
          className={`fixed bottom-5 right-5 z-50 rounded-xl px-4 py-2.5 shadow-xl border flex items-center gap-2.5 transition-all animate-in fade-in slide-in-from-bottom-2 ${
            feedback.type === 'success'
              ? 'bg-slate-900 text-white border-slate-700'
              : 'bg-rose-50 text-rose-800 border-rose-200'
          }`}
        >
          {feedback.type === 'success' ? (
            <Check className="w-4 h-4 text-[var(--yellow)] shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          )}
          <span className="text-xs font-medium">{feedback.message}</span>
        </div>
      )}

      {/* 1. Compact Header Bar (Single Row) */}
      <div className="flex items-center justify-between gap-3 bg-white px-4 py-3 rounded-xl border border-[var(--line-2)] shadow-2xs flex-wrap">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <h1 className="text-base font-bold text-ink">Coming Soon & Maintenance Mode</h1>
            {data.isEnabled ? (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-2xs font-mono font-bold">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                ACTIVE ({data.position.toUpperCase()})
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200 text-2xs font-mono font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                INACTIVE
              </span>
            )}
          </div>
          <span className="hidden lg:inline text-xs text-[var(--dim)] font-mono text-[11px]">
            &bull; Adaptive top/bottom banners & full-page takeovers
          </span>
        </div>

        {/* Right Action Buttons */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowSettingsDrawer((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
              showSettingsDrawer
                ? 'bg-slate-900 text-white border-slate-900'
                : 'border-[var(--line-2)] bg-white text-ink hover:bg-slate-50'
            }`}
            title="Configure advanced settings & bypass"
          >
            <Settings2 className="w-3.5 h-3.5" />
            <span>Options</span>
          </button>

          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[var(--line-2)] bg-white hover:bg-slate-50 text-xs font-semibold text-ink transition-colors cursor-pointer"
          >
            <ExternalLink className="w-3 h-3 text-blue-link" />
            <span className="hidden sm:inline">Live Site</span>
          </Link>

          {/* Explicit Maintenance Notice Mode Switch */}
          <div className="flex items-center gap-2 px-2.5 py-1 rounded-lg border border-[var(--line-2)] bg-slate-50 shadow-3xs">
            <span className="text-xs font-semibold text-ink">Mode:</span>
            <button
              type="button"
              onClick={handleToggle}
              disabled={isPending}
              className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                data.isEnabled ? 'bg-emerald-600' : 'bg-slate-300'
              }`}
              title={
                data.isEnabled
                  ? 'Notice is ACTIVE ON SITE — click to turn OFF'
                  : 'Notice is INACTIVE — click to turn ON'
              }
            >
              <span
                className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-md transition duration-200 ease-in-out ${
                  data.isEnabled ? 'translate-x-4' : 'translate-x-0'
                }`}
              />
            </button>
            <span
              className={`text-[11px] font-mono font-bold tracking-tight ${
                data.isEnabled ? 'text-emerald-700' : 'text-slate-500'
              }`}
            >
              {data.isEnabled ? 'ACTIVE ON SITE' : 'INACTIVE (NORMAL SITE)'}
            </span>
          </div>

          <button
            type="button"
            onClick={handleSave}
            disabled={isPending}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-[var(--yellow)] border border-yellow text-xs font-bold text-ink shadow-2xs hover:brightness-95 transition-all cursor-pointer disabled:opacity-50"
          >
            <span>{isPending ? 'Saving...' : 'Save Changes'}</span>
          </button>
        </div>
      </div>

      {/* 2. Compact Control Strip: Position + Presets + View Modes */}
      <div className="flex items-center justify-between gap-3 bg-white px-3.5 py-2.5 rounded-xl border border-[var(--line-2)] shadow-2xs flex-wrap">
        {/* Left: Position Switcher (Compact Segmented Tabs) */}
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--fg-3)] font-semibold shrink-0">
            Position:
          </span>
          <div className="inline-flex items-center p-0.5 bg-slate-100 rounded-lg border border-[var(--line-2)]">
            <button
              type="button"
              onClick={() => setData((prev) => ({ ...prev, position: 'top' }))}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                data.position === 'top'
                  ? 'bg-slate-900 text-white shadow-2xs'
                  : 'text-[var(--fg-2)] hover:text-ink'
              }`}
              title="Adaptive height top strip"
            >
              <ArrowUpToLine className="w-3 h-3" />
              <span>Top Banner</span>
            </button>
            <button
              type="button"
              onClick={() => setData((prev) => ({ ...prev, position: 'bottom' }))}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                data.position === 'bottom'
                  ? 'bg-slate-900 text-white shadow-2xs'
                  : 'text-[var(--fg-2)] hover:text-ink'
              }`}
              title="Adaptive height fixed bottom bar"
            >
              <ArrowDownToLine className="w-3 h-3" />
              <span>Bottom Banner</span>
            </button>
            <button
              type="button"
              onClick={() => setData((prev) => ({ ...prev, position: 'page' }))}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                data.position === 'page'
                  ? 'bg-slate-900 text-white shadow-2xs'
                  : 'text-[var(--fg-2)] hover:text-ink'
              }`}
              title="Full-page takeover screen"
            >
              <Layout className="w-3 h-3" />
              <span>Page Takeover</span>
            </button>
          </div>
          <span className="text-[11px] text-[var(--dim)] hidden xl:inline">
            (height is adaptive as per HTML)
          </span>
        </div>

        {/* Sticky vs Normal Scroll Toggle */}
        {data.position === 'top' && (
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[var(--line-2)] bg-slate-50 shrink-0">
            <span className="text-[11px] font-mono text-[var(--fg-3)] font-semibold">
              Scroll:
            </span>
            <div className="inline-flex items-center p-0.5 bg-slate-200/70 rounded-md">
              <button
                type="button"
                onClick={() => setData((prev) => ({ ...prev, isSticky: false }))}
                className={`px-2 py-0.5 rounded text-[11px] font-semibold transition-all cursor-pointer ${
                  !data.isSticky
                    ? 'bg-slate-900 text-white shadow-2xs'
                    : 'text-slate-600 hover:text-ink'
                }`}
                title="Banner scrolls away naturally with page content"
              >
                Scroll Away
              </button>
              <button
                type="button"
                onClick={() => setData((prev) => ({ ...prev, isSticky: true }))}
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold transition-all cursor-pointer ${
                  data.isSticky
                    ? 'bg-slate-900 text-white shadow-2xs'
                    : 'text-slate-600 hover:text-ink'
                }`}
                title="Banner stays pinned at top of screen while scrolling"
              >
                <span>Sticky (Pinned)</span>
              </button>
            </div>
          </div>
        )}

        {/* Close Button Quick Toggle */}
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[var(--line-2)] bg-slate-50 shrink-0">
          <span className="text-[11px] font-mono text-[var(--fg-3)] font-semibold">
            Close Button:
          </span>
          <button
            type="button"
            onClick={() => setData((prev) => ({ ...prev, dismissable: !prev.dismissable }))}
            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-[11px] font-bold transition-all cursor-pointer ${
              data.dismissable
                ? 'bg-emerald-600 text-white shadow-2xs'
                : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
            }`}
            title={
              data.dismissable
                ? 'Close button is ENABLED — click to DISABLE'
                : 'Close button is DISABLED — click to ENABLE'
            }
          >
            <span>{data.dismissable ? 'ENABLED (✕)' : 'DISABLED'}</span>
          </button>
        </div>

        {/* Center: 1-Click Presets Pill Bar */}
        <div className="flex items-center gap-1.5 overflow-x-auto max-w-full py-0.5">
          <span className="text-[11px] font-mono text-[var(--dim)] shrink-0 mr-1 flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-blue-link" />
            <span>Presets:</span>
          </span>
          {MAINTENANCE_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => handleApplyPreset(preset.id)}
              className="px-2 py-0.5 rounded-md border border-[var(--line-2)] hover:border-slate-400 bg-slate-50/70 hover:bg-white text-[11px] font-medium text-ink transition-colors cursor-pointer shrink-0"
              title={preset.description}
            >
              {preset.name.split('·')[0].trim()}
            </button>
          ))}
        </div>
      </div>

      {/* 3. Collapsible Options Panel (when clicked) */}
      {showSettingsDrawer && (
        <div className="bg-white p-4 rounded-xl border border-[var(--line-2)] shadow-2xs animate-in fade-in slide-in-from-top-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            {/* Admin Bypass */}
            <label className="flex items-center justify-between p-3 rounded-lg border border-[var(--line-2)] bg-slate-50/50 cursor-pointer">
              <div className="space-y-0.5 pr-2">
                <span className="font-semibold text-ink block">Admin Bypass</span>
                <span className="text-[10.5px] text-[var(--dim)] block leading-tight">
                  Admins see live site with preview badge
                </span>
              </div>
              <input
                type="checkbox"
                checked={data.allowAdminBypass}
                onChange={(e) => setData((prev) => ({ ...prev, allowAdminBypass: e.target.checked }))}
                className="w-4 h-4 rounded accent-ink"
              />
            </label>

            {/* Dismissable Close Button */}
            <label className="flex items-center justify-between p-3 rounded-lg border border-[var(--line-2)] bg-slate-50/50 cursor-pointer">
              <div className="space-y-0.5 pr-2">
                <span className="font-semibold text-ink block">Dismissable Banner</span>
                <span className="text-[10.5px] text-[var(--dim)] block leading-tight">
                  Adds (×) close button for session
                </span>
              </div>
              <input
                type="checkbox"
                checked={data.dismissable}
                onChange={(e) => setData((prev) => ({ ...prev, dismissable: e.target.checked }))}
                className="w-4 h-4 rounded accent-ink"
              />
            </label>

            {/* HTTP Response Code */}
            <div className="p-3 rounded-lg border border-[var(--line-2)] bg-slate-50/50 space-y-1">
              <span className="font-semibold text-ink block">HTTP Status Code</span>
              <div className="flex items-center gap-2 pt-0.5">
                <label className="inline-flex items-center gap-1 text-[11px] text-ink cursor-pointer">
                  <input
                    type="radio"
                    name="statusCode"
                    checked={data.statusCode === 503}
                    onChange={() => setData((prev) => ({ ...prev, statusCode: 503 }))}
                    className="accent-ink"
                  />
                  <span>503 (Maintenance)</span>
                </label>
                <label className="inline-flex items-center gap-1 text-[11px] text-ink cursor-pointer">
                  <input
                    type="radio"
                    name="statusCode"
                    checked={data.statusCode === 200}
                    onChange={() => setData((prev) => ({ ...prev, statusCode: 200 }))}
                    className="accent-ink"
                  />
                  <span>200 (Coming Soon)</span>
                </label>
              </div>
            </div>

            {/* Campaign Name */}
            <div className="p-3 rounded-lg border border-[var(--line-2)] bg-slate-50/50 space-y-1">
              <span className="font-semibold text-ink block">Internal Campaign Label</span>
              <input
                type="text"
                value={data.headline}
                onChange={(e) => setData((prev) => ({ ...prev, headline: e.target.value }))}
                placeholder="e.g. Cohort 1 Pre-Launch"
                className="w-full rounded-md border border-[var(--line-2)] bg-white px-2.5 py-1 text-xs text-ink focus:border-[var(--yellow)] focus:outline-none"
              />
            </div>
          </div>
        </div>
      )}

      {/* 4. Workspace View Toolbar (Icon + Text Toggle Buttons) */}
      <div className="flex items-center justify-between px-3.5 py-2 bg-white rounded-xl border border-[var(--line-2)] shadow-2xs flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--fg-3)] font-semibold shrink-0">
            Workspace:
          </span>
          <div className="inline-flex items-center p-0.5 bg-slate-100 rounded-lg border border-[var(--line-2)]">
            <button
              type="button"
              onClick={() => setViewMode('split')}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                viewMode === 'split'
                  ? 'bg-slate-900 text-white shadow-2xs'
                  : 'text-[var(--fg-2)] hover:text-ink'
              }`}
              title="Side-by-side Code and Live Preview"
            >
              <Columns className="w-3.5 h-3.5" />
              <span>Split View</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('code')}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                viewMode === 'code'
                  ? 'bg-slate-900 text-white shadow-2xs'
                  : 'text-[var(--fg-2)] hover:text-ink'
              }`}
              title="Full-width Code Editor"
            >
              <Code2 className="w-3.5 h-3.5" />
              <span>Code</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('preview')}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                viewMode === 'preview'
                  ? 'bg-slate-900 text-white shadow-2xs'
                  : 'text-[var(--fg-2)] hover:text-ink'
              }`}
              title="Full-width Live Preview"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Preview</span>
            </button>
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs text-[var(--dim)]">
          <span className="hidden sm:inline font-mono text-[11px]">
            {viewMode === 'split'
              ? 'Side-by-side editing & real-time preview'
              : viewMode === 'code'
              ? 'Full-width HTML & CSS editor'
              : 'Full-width live responsive preview'}
          </span>
        </div>
      </div>

      {/* 5. Split / Unified Workspace (Code on Left, Live Preview on Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-start">
        {/* Left Column: Code Editor (shown in 'split' and 'code' modes) */}
        {(viewMode === 'split' || viewMode === 'code') && (
          <div
            className={`bg-white rounded-xl border border-[var(--line-2)] shadow-2xs overflow-hidden flex flex-col ${
              viewMode === 'split' ? 'lg:col-span-6' : 'lg:col-span-12'
            }`}
          >
            {/* Editor Top Bar */}
            <div className="flex items-center justify-between px-3.5 py-2 border-b border-[var(--line-2)] bg-slate-50 text-xs">
              <div className="flex items-center gap-2">
                <Code2 className="w-3.5 h-3.5 text-ink" />
                <span className="font-bold text-ink">Custom HTML</span>
                <span className="inline-flex items-center gap-1 px-1.5 py-0.2 rounded bg-sky-50 text-sky-700 border border-sky-200 text-[10px] font-mono font-semibold">
                  Tailwind Supported ✓
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowCssBox((prev) => !prev)}
                  className={`text-[11px] px-2 py-0.5 rounded transition-colors cursor-pointer ${
                    showCssBox ? 'bg-slate-200 text-ink font-bold' : 'text-[var(--fg-2)] hover:text-ink'
                  }`}
                >
                  {showCssBox ? 'Hide Custom CSS' : '+ Add Custom CSS'}
                </button>
                <button
                  type="button"
                  onClick={handleCopyHtml}
                  className="inline-flex items-center gap-1 text-[11px] text-[var(--fg-2)] hover:text-ink font-medium transition-colors cursor-pointer"
                  title="Copy HTML to clipboard"
                >
                  {copied ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>

            {/* Optional Custom CSS Box */}
            {showCssBox && (
              <div className="border-b border-[var(--line-2)]">
                <div className="flex items-center justify-between px-3.5 py-1.5 bg-slate-900 text-sky-300 font-mono text-xs">
                  <span>Custom Scoped CSS &lt;style&gt;:</span>
                  <span>{data.customCss?.length || 0} chars</span>
                </div>
                <CodeEditor
                  value={data.customCss || ''}
                  onChange={(val) => setData((prev) => ({ ...prev, customCss: val }))}
                  language="html"
                  placeholder={`.my-badge { background: #fffc6a; color: #132855; }`}
                  minHeight="140px"
                  showFormatButtons={false}
                  showFolding={false}
                  className="w-full border-0 rounded-none"
                />
              </div>
            )}

            {/* Main Code Editor Canvas with Line Numbers, HTML Folding, and Find & Replace */}
            <div className="flex-1 min-h-0">
              <CodeEditor
                value={data.htmlContent}
                onChange={(val) => setData((prev) => ({ ...prev, htmlContent: val }))}
                language="html"
                placeholder="<div class='min-h-screen bg-midnight text-white flex items-center justify-center'>...</div>"
                minHeight={viewMode === 'split' ? '520px' : '620px'}
                className="w-full border-0 rounded-none"
                footerSlot={
                  <span className="text-[11px] text-[var(--dim)]">
                    Use standard Tailwind utility classes or custom HTML.
                  </span>
                }
              />
            </div>
          </div>
        )}

        {/* Right Column: Live Interactive Preview (shown in 'split' and 'preview' modes) */}
        {(viewMode === 'split' || viewMode === 'preview') && (
          <div
            className={`bg-white rounded-xl border border-[var(--line-2)] shadow-2xs overflow-hidden flex flex-col ${
              viewMode === 'split' ? 'lg:col-span-6' : 'lg:col-span-12'
            }`}
          >
            {/* Preview Top Bar with Device Toggles */}
            <div className="flex items-center justify-between px-3.5 py-2 border-b border-[var(--line-2)] bg-slate-50 text-xs">
              <div className="flex items-center gap-2">
                <Eye className="w-3.5 h-3.5 text-ink" />
                <span className="font-bold text-ink">Live Preview</span>
                <span className="text-[11px] font-mono uppercase font-semibold text-slate-700 bg-slate-200/70 px-2 py-0.5 rounded">
                  {data.position.toUpperCase()}
                </span>
              </div>

              {/* Responsive Device Toggles */}
              <div className="flex items-center bg-white border border-[var(--line-2)] rounded-lg p-0.5 shadow-3xs">
                <button
                  type="button"
                  onClick={() => setPreviewDevice('desktop')}
                  className={`p-1 rounded transition-colors cursor-pointer ${
                    previewDevice === 'desktop' ? 'bg-slate-900 text-white' : 'text-slate-400 hover:text-ink'
                  }`}
                  title="Desktop (100%)"
                >
                  <Monitor className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewDevice('tablet')}
                  className={`p-1 rounded transition-colors cursor-pointer ${
                    previewDevice === 'tablet' ? 'bg-slate-900 text-white' : 'text-slate-400 hover:text-ink'
                  }`}
                  title="Tablet (768px)"
                >
                  <Tablet className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewDevice('mobile')}
                  className={`p-1 rounded transition-colors cursor-pointer ${
                    previewDevice === 'mobile' ? 'bg-slate-900 text-white' : 'text-slate-400 hover:text-ink'
                  }`}
                  title="Mobile (375px)"
                >
                  <Smartphone className="w-3 h-3" />
                </button>
              </div>
            </div>

            {/* Preview Frame */}
            <div className="p-3 bg-slate-100/80 flex flex-col items-center justify-start min-h-[515px] overflow-y-auto">
              <div
                className={`transition-all bg-white rounded-xl shadow-sm border border-[var(--line-2)] overflow-hidden w-full ${
                  previewDevice === 'mobile'
                    ? 'max-w-[375px]'
                    : previewDevice === 'tablet'
                    ? 'max-w-[768px]'
                    : 'max-w-full'
                }`}
              >
                {/* Simulated Browser URL bar */}
                <div className="bg-slate-900 px-3 py-1.5 flex items-center justify-between text-3xs font-mono text-slate-300 border-b border-slate-800">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-rose-500/80 inline-block" />
                    <span className="w-2 h-2 rounded-full bg-amber-500/80 inline-block" />
                    <span className="w-2 h-2 rounded-full bg-emerald-500/80 inline-block" />
                    <span className="text-slate-400 ml-2">studioincubator.com</span>
                  </div>
                  <span className="text-slate-400 text-[10px]">
                    {data.position === 'top'
                      ? 'Top strip (height adapts)'
                      : data.position === 'bottom'
                      ? 'Bottom strip (height adapts)'
                      : 'Full page takeover'}
                  </span>
                </div>

                {/* Render preview inside */}
                {data.position === 'top' && (
                  <div>
                    {data.customCss && <style dangerouslySetInnerHTML={{ __html: data.customCss }} />}
                    {!data.dismissable && (
                      <style dangerouslySetInnerHTML={{ __html: '#si-notice-close, [data-dismiss], .si-close, button[aria-label*="lose"], button[aria-label*="Close"] { display: none !important; }' }} />
                    )}
                    <div className="relative w-full h-auto min-h-0 border-b border-slate-200">
                      <div
                        className="w-full h-auto min-h-0"
                        dangerouslySetInnerHTML={{ __html: data.htmlContent }}
                      />
                      {data.dismissable && !hasCustomCloseBtn && (
                        <div
                          className={`absolute right-3 top-1/2 -translate-y-1/2 grid h-7 w-7 place-items-center rounded-full z-20 pointer-events-none ${
                            isDarkBanner
                              ? 'bg-white/15 text-white border border-white/20 shadow-sm'
                              : 'bg-ink/10 text-ink border border-ink/15 shadow-sm'
                          }`}
                          title="Dismiss button preview"
                        >
                          <X className={`w-4 h-4 ${isDarkBanner ? 'text-white' : 'text-ink'}`} strokeWidth={2.5} />
                        </div>
                      )}
                    </div>
                    {/* Simulated page content below */}
                    <div className="p-6 text-center bg-slate-50/70 space-y-2">
                      <div className="h-5 w-28 bg-slate-200 rounded mx-auto" />
                      <p className="text-[11px] text-[var(--dim)]">
                        Navbar and website content render below the adaptive top banner.
                      </p>
                      <div className="h-20 max-w-sm bg-slate-100 rounded-lg mx-auto border border-dashed border-slate-300" />
                    </div>
                  </div>
                )}

                {data.position === 'bottom' && (
                  <div className="relative">
                    {/* Simulated page content above */}
                    <div className="p-6 text-center bg-slate-50/70 space-y-2 pb-16">
                      <div className="h-5 w-28 bg-slate-200 rounded mx-auto" />
                      <p className="text-[11px] text-[var(--dim)]">
                        Website content renders above the adaptive bottom banner.
                      </p>
                      <div className="h-20 max-w-sm bg-slate-100 rounded-lg mx-auto border border-dashed border-slate-300" />
                    </div>
                    {/* Bottom custom HTML */}
                    {data.customCss && <style dangerouslySetInnerHTML={{ __html: data.customCss }} />}
                    <div className="relative w-full h-auto min-h-0 border-t border-slate-200 shadow-xl">
                      <div
                        className="w-full h-auto min-h-0"
                        dangerouslySetInnerHTML={{ __html: data.htmlContent }}
                      />
                      {data.dismissable && !hasCustomCloseBtn && (
                        <div
                          className={`absolute right-3 top-3 grid h-7 w-7 place-items-center rounded-full z-20 pointer-events-none ${
                            isDarkBanner
                              ? 'bg-white/15 text-white border border-white/20 shadow-sm'
                              : 'bg-ink/10 text-ink border border-ink/15 shadow-sm'
                          }`}
                          title="Dismiss button preview"
                        >
                          <X className={`w-4 h-4 ${isDarkBanner ? 'text-white' : 'text-ink'}`} strokeWidth={2.5} />
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {data.position === 'page' && (
                  <div>
                    {data.customCss && <style dangerouslySetInnerHTML={{ __html: data.customCss }} />}
                    <div
                      className="w-full min-h-[440px]"
                      dangerouslySetInnerHTML={{ __html: data.htmlContent }}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      <ConfirmDialog dialog={confirmDialog} onClose={() => setConfirmDialog(null)} />
    </div>
  )
}
