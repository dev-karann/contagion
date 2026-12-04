'use client'

import React, { useState, useTransition } from 'react'
import {
  Code,
  Plus,
  Trash2,
  Edit3,
  CheckCircle2,
  AlertCircle,
  Save,
  Activity,
  Layers,
  Sparkles,
  BookOpen,
} from 'lucide-react'
import { InjectedScriptData, PageMetadataData, SeoGlobalSettingsData, ScriptPlacement, ScriptScope } from '@/lib/seo/types'
import {
  saveInjectedScriptAction,
  deleteInjectedScriptAction,
  toggleInjectedScriptAction,
  saveGlobalSeoSettingsAction,
} from '@/app/(admin)/_actions/seoActions'
import { Drawer } from '@/components/ui/Drawer'
import { CustomSelect } from '@/components/ui/form/CustomSelect'
import { AdminTabs } from '@/app/(admin)/admin/_components/AdminTabs'
import { Combobox } from '@/components/ui/form/Combobox'
import { getAllScopeOptions } from '@/lib/seo/postTypes'
import { ConfirmDialog, ConfirmDialogConfig } from '@/components/ui/ConfirmDialog'

interface TrackingScriptsSectionProps {
  scripts: InjectedScriptData[]
  pages: PageMetadataData[]
  globalSettings: SeoGlobalSettingsData
  onUpdated: () => void
}

export function TrackingScriptsSection({
  scripts,
  pages,
  globalSettings,
  onUpdated,
}: TrackingScriptsSectionProps) {
  const [isPending, startTransition] = useTransition()
  const [localScripts, setLocalScripts] = useState<InjectedScriptData[]>(scripts)
  const [editingScript, setEditingScript] = useState<InjectedScriptData | null>(null)
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null)
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogConfig | null>(null)
  const [activeTab, setActiveTab] = useState<'presets' | 'custom'>('presets')
  const [placementFilter, setPlacementFilter] = useState<'all' | ScriptPlacement>('all')
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'paused'>('all')

  // Synchronize local state with fresh server props
  React.useEffect(() => {
    setLocalScripts(scripts)
  }, [scripts])

  const filteredScripts = localScripts.filter((s) => {
    const matchesPlacement = placementFilter === 'all' || s.placement === placementFilter
    const matchesStatus =
      statusFilter === 'all' || (statusFilter === 'active' ? s.isEnabled : !s.isEnabled)
    return matchesPlacement && matchesStatus
  })

  const headCount = localScripts.filter((s) => s.placement === 'head').length
  const bodyStartCount = localScripts.filter((s) => s.placement === 'body_start').length
  const bodyEndCount = localScripts.filter((s) => s.placement === 'body_end').length
  const activeScriptsCount = localScripts.filter((s) => s.isEnabled).length
  const pausedScriptsCount = localScripts.filter((s) => !s.isEnabled).length

  // 1-Click Preset States
  const [gtmId, setGtmId] = useState(globalSettings.gtmContainerId || '')
  const [ga4Id, setGa4Id] = useState(globalSettings.ga4MeasurementId || '')
  const [metaPixelId, setMetaPixelId] = useState(globalSettings.metaPixelId || '')
  const [clarityId, setClarityId] = useState(globalSettings.clarityProjectId || '')
  const [hotjarId, setHotjarId] = useState(globalSettings.hotjarSiteId || '')

  // Custom Script Drawer Form State
  const [name, setName] = useState('')
  const [placement, setPlacement] = useState<ScriptPlacement>('head')
  const [scope, setScope] = useState<ScriptScope>('global')
  const [routePath, setRoutePath] = useState('/')
  const [codeContent, setCodeContent] = useState('')
  const [priority, setPriority] = useState(10)
  const [isEnabled, setIsEnabled] = useState(true)

  const handleOpenCreate = () => {
    setEditingScript(null)
    setName('')
    setPlacement('head')
    setScope('global')
    setRoutePath('/')
    setCodeContent('')
    setPriority(10)
    setIsEnabled(true)
    setIsDrawerOpen(true)
  }

  const handleOpenEdit = (script: InjectedScriptData) => {
    setEditingScript(script)
    setName(script.name)
    setPlacement(script.placement)
    setScope(script.scope)
    setRoutePath(script.routePath)
    setCodeContent(script.codeContent)
    setPriority(script.priority)
    setIsEnabled(script.isEnabled)
    setIsDrawerOpen(true)
  }

  const handleScopeChange = (newScope: string) => {
    setScope(newScope)
    if (newScope === 'global') {
      setRoutePath('*')
    } else if (newScope === 'collection_blog') {
      setRoutePath('/blog/*')
    } else if (newScope === 'page') {
      if (routePath === '*' || routePath.endsWith('/*')) {
        setRoutePath(pages[0]?.routePath || '/')
      }
    }
  }

  const handleSavePresets = () => {
    setFeedback(null)
    startTransition(async () => {
      const res = await saveGlobalSeoSettingsAction({
        gtmContainerId: gtmId.trim(),
        ga4MeasurementId: ga4Id.trim(),
        metaPixelId: metaPixelId.trim(),
        clarityProjectId: clarityId.trim(),
        hotjarSiteId: hotjarId.trim(),
      })

      if (res.success) {
        setFeedback({ type: 'success', message: 'Tracking presets saved and auto-injected.' })
        onUpdated()
      } else {
        setFeedback({ type: 'error', message: res.message })
      }
    })
  }

  const handleSaveDrawer = () => {
    if (!name.trim() || !codeContent.trim()) {
      setConfirmDialog({
        isOpen: true,
        title: 'Missing Required Fields',
        description: 'Please provide both a script name and the tracking code snippet before saving.',
        confirmLabel: 'Understood',
        variant: 'info',
        hideCancelButton: true,
        onConfirm: () => {},
      })
      return
    }

    startTransition(async () => {
      const finalRoutePath =
        scope === 'global' ? '*' : scope === 'collection_blog' ? '/blog/*' : routePath

      const res = await saveInjectedScriptAction({
        id: editingScript ? editingScript.id : undefined,
        name: name.trim(),
        placement,
        scope,
        routePath: finalRoutePath,
        scriptType: 'html_snippet',
        codeContent: codeContent.trim(),
        isEnabled,
        priority: Number(priority) || 10,
        isPreset: false,
      })

      if (res.success) {
        setIsDrawerOpen(false)
        setEditingScript(null)
        setFeedback({ type: 'success', message: res.message })
        onUpdated()
      } else {
        setFeedback({ type: 'error', message: res.message })
      }
    })
  }

  const handleToggle = (id: number, currentEnabled: boolean) => {
    const nextState = !currentEnabled
    // Optimistic local state update
    setLocalScripts((prev) =>
      prev.map((s) => (s.id === id ? { ...s, isEnabled: nextState } : s))
    )
    startTransition(async () => {
      const res = await toggleInjectedScriptAction(id, nextState)
      if (res.success) {
        setFeedback({
          type: 'success',
          message: `Script ${nextState ? 'enabled' : 'disabled'} successfully.`,
        })
        onUpdated()
      } else {
        // Rollback on failure
        setLocalScripts((prev) =>
          prev.map((s) => (s.id === id ? { ...s, isEnabled: currentEnabled } : s))
        )
        setFeedback({ type: 'error', message: res.message })
      }
    })
  }

  const handleDelete = (id: number) => {
    const target = scripts.find((s) => s.id === id)
    setConfirmDialog({
      isOpen: true,
      title: 'Remove Injected Script',
      description: (
        <span>
          Are you sure you want to delete script{' '}
          <strong className="text-[var(--ink)] font-semibold">{target?.name || `#${id}`}</strong>?
          It will immediately stop executing on live pages.
        </span>
      ),
      confirmLabel: 'Delete Script',
      cancelLabel: 'Cancel',
      variant: 'danger',
      requireConfirmationText: 'CONFIRM',
      onConfirm: async () => {
        const res = await deleteInjectedScriptAction(id)
        if (res.success) {
          onUpdated()
        }
      },
    })
  }

  // Combobox options for routes with Post Type badges
  const routeOptions = pages.map((p) => {
    const isBlog = p.category === 'blog' || p.routePath.startsWith('/blog/')
    return {
      label: `${p.routePath} (${p.pageName})`,
      value: p.routePath,
      badge: isBlog ? 'Blog Article' : 'Site Page',
    }
  })

  return (
    <div className="space-y-6 font-sans w-full">
      {feedback && (
        <div
          className={`p-4 rounded-xl text-xs flex items-center gap-2.5 ${
            feedback.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : 'bg-rose-50 text-rose-800 border border-rose-200'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Primary Section Switcher Tabs & New Script Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--line-2)] pb-4">
        <AdminTabs
          tabs={[
            {
              id: 'presets',
              label: '1-Click Analytics Presets',
              icon: <Sparkles className="w-3.5 h-3.5" />,
              badge: 'GTM • GA4 • Meta • Clarity',
            },
            {
              id: 'custom',
              label: 'Custom Injected Scripts',
              icon: <Code className="w-3.5 h-3.5" />,
              badge: `${scripts.length} Scripts`,
            },
          ]}
          activeTab={activeTab}
          onChange={setActiveTab}
        />

        <button
          type="button"
          onClick={handleOpenCreate}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--yellow)] border border-yellow text-ink font-semibold text-xs shadow-2xs hover:opacity-90 transition-opacity cursor-pointer shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New Custom Script</span>
        </button>
      </div>

      {/* TAB 1: 1-Click Integration Presets Card */}
      {activeTab === 'presets' && (
        <div className="bg-white rounded-2xl border border-[var(--line-2)] shadow-2xs overflow-hidden">
          <div className="p-5 sm:p-6 border-b border-[var(--line-2)] bg-slate-50/70 flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-purple-600" />
                <h4 className="text-sm font-semibold text-ink">1-Click Analytics &amp; Tracking Presets</h4>
              </div>
              <p className="text-xs text-[var(--fg-3)] mt-0.5">
                Provide your tracking container IDs below. Studio Incubator will automatically assemble and
                inject the compliant head and body noscript tags across all pages.
              </p>
            </div>
          </div>

          <div className="p-5 sm:p-6 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              <div>
                <label className="text-xs font-medium text-ink block mb-1">
                  Google Tag Manager (GTM ID)
                </label>
                <input
                  type="text"
                  value={gtmId}
                  onChange={(e) => setGtmId(e.target.value)}
                  placeholder="e.g. GTM-XXXXXXX"
                  className="w-full text-xs py-2.5 px-3 rounded-xl border border-[var(--line-2)] bg-white text-ink font-mono focus:border-[var(--yellow)] focus:outline-none"
                />
                <span className="text-[10.5px] text-[var(--dim)] mt-1 block">
                  Auto-injects &lt;head&gt; script and &lt;body&gt; noscript iframe
                </span>
              </div>

              <div>
                <label className="text-xs font-medium text-ink block mb-1">
                  Google Analytics 4 (GA4 ID)
                </label>
                <input
                  type="text"
                  value={ga4Id}
                  onChange={(e) => setGa4Id(e.target.value)}
                  placeholder="e.g. G-XXXXXXXXXX"
                  className="w-full text-xs py-2.5 px-3 rounded-xl border border-[var(--line-2)] bg-white text-ink font-mono focus:border-[var(--yellow)] focus:outline-none"
                />
                <span className="text-[10.5px] text-[var(--dim)] mt-1 block">
                  Optional if already routed via GTM container
                </span>
              </div>

              <div>
                <label className="text-xs font-medium text-ink block mb-1">
                  Meta (Facebook) Pixel ID
                </label>
                <input
                  type="text"
                  value={metaPixelId}
                  onChange={(e) => setMetaPixelId(e.target.value)}
                  placeholder="e.g. 123456789012345"
                  className="w-full text-xs py-2.5 px-3 rounded-xl border border-[var(--line-2)] bg-white text-ink font-mono focus:border-[var(--yellow)] focus:outline-none"
                />
                <span className="text-[10.5px] text-[var(--dim)] mt-1 block">
                  Standard lead and pageview tracking
                </span>
              </div>

              <div>
                <label className="text-xs font-medium text-ink block mb-1">
                  Microsoft Clarity Project ID
                </label>
                <input
                  type="text"
                  value={clarityId}
                  onChange={(e) => setClarityId(e.target.value)}
                  placeholder="e.g. n8xxxxxxxx"
                  className="w-full text-xs py-2.5 px-3 rounded-xl border border-[var(--line-2)] bg-white text-ink font-mono focus:border-[var(--yellow)] focus:outline-none"
                />
                <span className="text-[10.5px] text-[var(--dim)] mt-1 block">
                  Injected in footer for heatmaps &amp; session recordings
                </span>
              </div>

              <div>
                <label className="text-xs font-medium text-ink block mb-1">
                  Hotjar Site ID
                </label>
                <input
                  type="text"
                  value={hotjarId}
                  onChange={(e) => setHotjarId(e.target.value)}
                  placeholder="e.g. 3812345"
                  className="w-full text-xs py-2.5 px-3 rounded-xl border border-[var(--line-2)] bg-white text-ink font-mono focus:border-[var(--yellow)] focus:outline-none"
                />
                <span className="text-[10.5px] text-[var(--dim)] mt-1 block">
                  Injected in footer for feedback &amp; heatmaps
                </span>
              </div>
            </div>
          </div>

          {/* Docked Save Bar for Presets */}
          <div className="p-4 sm:p-5 border-t border-[var(--line-2)] bg-[var(--canvas-subtle)] flex items-center justify-between">
            <span className="text-2xs text-[var(--dim)] font-mono">
              Presets are immediately active and auto-injected sitewide.
            </span>
            <button
              type="button"
              onClick={handleSavePresets}
              disabled={isPending}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[var(--yellow)] border border-yellow text-ink font-semibold text-xs shadow-2xs hover:opacity-90 transition-opacity disabled:opacity-50 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{isPending ? 'Updating...' : 'Save Analytics Presets'}</span>
            </button>
          </div>
        </div>
      )}

      {/* TAB 2: Custom Injected Scripts Table */}
      {activeTab === 'custom' && (
        <div className="bg-white rounded-2xl border border-[var(--line-2)] shadow-2xs overflow-hidden">
          {/* Header & Placement Filters */}
          <div className="p-5 sm:p-6 border-b border-[var(--line-2)] bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <Code className="w-4 h-4 text-ink" />
                <h4 className="text-sm font-semibold text-ink">Injected Scripts &amp; Tags</h4>
                <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-slate-200/70 text-ink font-medium">
                  {filteredScripts.length} of {scripts.length}
                </span>
              </div>
              <p className="text-xs text-[var(--fg-3)] mt-0.5">
                Custom JavaScript snippets, tracking pixels, and noscript widgets with precise DOM placement.
              </p>
            </div>

            {/* Filter Group: Status & Placement */}
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {/* Status Filter */}
              <div className="flex items-center bg-white border border-[var(--line-2)] rounded-xl p-0.5 shadow-2xs">
                {[
                  { id: 'all', label: 'All', count: localScripts.length },
                  { id: 'active', label: 'Active', count: activeScriptsCount },
                  { id: 'paused', label: 'Disabled', count: pausedScriptsCount },
                ].map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setStatusFilter(s.id as any)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-2xs font-medium transition-all cursor-pointer ${
                      statusFilter === s.id
                        ? 'bg-slate-900 text-white font-semibold shadow-2xs'
                        : 'text-[var(--fg-2)] hover:text-ink hover:bg-slate-100'
                    }`}
                  >
                    <span>{s.label}</span>
                    <span
                      className={`text-[10px] font-mono px-1 py-0.2 rounded-full ${
                        statusFilter === s.id ? 'bg-white/20 text-white' : 'text-slate-400'
                      }`}
                    >
                      {s.count}
                    </span>
                  </button>
                ))}
              </div>

              {/* Placement Filter Pills */}
              <div className="flex items-center gap-1">
                {[
                  { id: 'all', label: 'All DOM', count: localScripts.length },
                  { id: 'head', label: 'Head', count: headCount },
                  { id: 'body_start', label: 'Body Start', count: bodyStartCount },
                  { id: 'body_end', label: 'Footer', count: bodyEndCount },
                ].map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPlacementFilter(p.id as any)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                      placementFilter === p.id
                        ? 'bg-slate-900 text-white shadow-2xs font-semibold'
                        : 'bg-white border border-[var(--line-2)] text-[var(--fg-2)] hover:bg-slate-100 hover:text-ink'
                    }`}
                  >
                    <span>{p.label}</span>
                    <span
                      className={`px-1.5 py-0.2 rounded-full font-mono text-[10px] ${
                        placementFilter === p.id ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {p.count}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {filteredScripts.length === 0 ? (
            <div className="p-8 text-center text-xs text-[var(--dim)]">
              No custom scripts found for this placement filter. Click &quot;New Custom Script&quot; above to inject one.
            </div>
          ) : (
            <div className="divide-y divide-[var(--line-2)]">
              {filteredScripts.map((script) => (
                <div
                  key={script.id}
                  className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/60 transition-colors"
                >
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`text-2xs font-mono uppercase font-medium px-2 py-0.5 rounded-md border ${
                          script.placement === 'head'
                            ? 'bg-blue-50 text-blue-700 border-blue-200'
                            : script.placement === 'body_start'
                              ? 'bg-amber-50 text-amber-700 border-amber-200'
                              : 'bg-purple-50 text-purple-700 border-purple-200'
                        }`}
                      >
                        {script.placement === 'head'
                          ? 'Header (<head>)'
                          : script.placement === 'body_start'
                            ? 'Body Start (<body>)'
                            : 'Footer (</body>)'}
                      </span>
                      <span className="text-xs font-semibold text-ink truncate">{script.name}</span>
                      {script.isPreset && (
                        <span className="text-3xs font-mono px-1.5 py-0.5 rounded bg-slate-100 text-[var(--dim)]">
                          Preset
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-[var(--dim)] font-mono text-2xs">
                      <span>
                        Scope: {script.scope === 'global' || script.routePath === '*'
                          ? 'Global (All Pages)'
                          : script.scope === 'collection_blog' || script.routePath === '/blog/*'
                          ? 'All Blog Posts (/blog/*)'
                          : script.routePath}
                      </span>
                      <span>• Priority: {script.priority}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0 self-end sm:self-auto">
                    {/* Enable / Disable Interactive Switch + Status Badge */}
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        role="switch"
                        id={`toggle-script-${script.id}`}
                        aria-checked={script.isEnabled}
                        aria-label={`Toggle ${script.name} status`}
                        onClick={() => handleToggle(script.id, script.isEnabled)}
                        disabled={isPending}
                        className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none disabled:opacity-50 ${
                          script.isEnabled ? 'bg-emerald-500' : 'bg-slate-300'
                        }`}
                        title={script.isEnabled ? 'Click to disable script' : 'Click to enable script'}
                      >
                        <span
                          className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                            script.isEnabled ? 'translate-x-4' : 'translate-x-0'
                          }`}
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggle(script.id, script.isEnabled)}
                        disabled={isPending}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-2xs font-mono font-medium transition-all cursor-pointer ${
                          script.isEnabled
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                            : 'bg-slate-100 text-slate-500 border border-slate-300 hover:bg-slate-200'
                        }`}
                        title="Click to toggle status"
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${script.isEnabled ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                        <span>{script.isEnabled ? 'Active' : 'Disabled'}</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleOpenEdit(script)}
                      className="p-1.5 text-slate-400 hover:text-ink transition-colors cursor-pointer rounded-lg hover:bg-slate-100"
                      title="Edit Script"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>

                    {!script.isPreset && (
                      <button
                        type="button"
                        onClick={() => handleDelete(script.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer rounded-lg hover:bg-rose-50"
                        title="Delete Script"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SLIDE-OVER DRAWER */}
      <Drawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        size="2xl"
        title={editingScript ? 'Edit Injected Script' : 'Inject Custom Script or Tag'}
        description="Configure target placement (Header, Body Start, Footer) and page scoping rules."
        footer={
          <div className="flex items-center justify-between w-full">
            <button
              type="button"
              onClick={() => setIsDrawerOpen(false)}
              className="px-4 py-2 text-xs font-medium text-[var(--fg-2)] hover:text-ink cursor-pointer"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={handleSaveDrawer}
              disabled={isPending}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--yellow)] border border-yellow text-ink font-semibold text-xs shadow-2xs hover:opacity-90 disabled:opacity-50 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{isPending ? 'Saving...' : 'Save Script'}</span>
            </button>
          </div>
        }
      >
        <div className="space-y-5">
          {/* Script Execution Status Card */}
          <div className="p-3.5 rounded-xl border border-[var(--line-2)] bg-slate-50/80 flex items-center justify-between">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-ink">Script Execution Status</span>
                <span
                  className={`text-2xs font-mono font-medium px-2 py-0.5 rounded-full border ${
                    isEnabled
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : 'bg-slate-100 text-slate-500 border-slate-300'
                  }`}
                >
                  {isEnabled ? 'Active' : 'Disabled'}
                </span>
              </div>
              <p className="text-2xs text-[var(--fg-3)]">
                {isEnabled
                  ? 'When active, this script executes on targeted pages.'
                  : 'When disabled, script injection is paused without deleting the snippet.'}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              id="drawer-script-status-toggle"
              aria-checked={isEnabled}
              aria-label="Toggle script active state"
              onClick={() => setIsEnabled(!isEnabled)}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                isEnabled ? 'bg-emerald-500' : 'bg-slate-300'
              }`}
              title={isEnabled ? 'Click to disable' : 'Click to enable'}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                  isEnabled ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div>
            <label className="text-xs font-semibold text-ink block mb-1.5">Script Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Google Ads Conversion Tag or Hotjar Analytics"
              className="w-full text-xs py-2.5 px-3 rounded-xl border border-[var(--line-2)] bg-white text-ink"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-ink block mb-1.5">
                DOM Placement Target
              </label>
              <CustomSelect
                options={[
                  { label: 'Header (<head>)', value: 'head', description: 'Early tags & analytics containers' },
                  { label: 'Top of Body (immediately after <body>)', value: 'body_start', description: 'GTM noscript iframes & top widgets' },
                  { label: 'Footer / Bottom of Body (before </body>)', value: 'body_end', description: 'Pixels, heatmaps & bottom chat widgets' },
                ]}
                value={placement}
                onChange={(val) => setPlacement(val)}
                sizeVariant="md"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-ink block mb-1.5">Scope</label>
              <CustomSelect
                options={getAllScopeOptions().map((opt) => ({
                  label: opt.label,
                  value: opt.value,
                  description: opt.description,
                  badge: opt.badge,
                }))}
                value={scope}
                onChange={(val) => handleScopeChange(val)}
                sizeVariant="md"
              />
            </div>
          </div>

          {scope === 'page' ? (
            <div>
              <label className="text-xs font-semibold text-ink block mb-1.5">
                Target Page (Searchable Combobox)
              </label>
              <Combobox
                options={routeOptions}
                value={routePath}
                onChange={(val) => setRoutePath(val)}
                placeholder="Select target route..."
                searchPlaceholder="Filter routes (e.g. /fees, /apply)..."
                sizeVariant="sm"
              />
            </div>
          ) : scope === 'collection_blog' ? (
            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 flex items-start gap-2.5">
              <BookOpen className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <div className="text-xs">
                <span className="font-semibold text-amber-950 block">All Blog Posts (/blog/*)</span>
                <span className="text-[11px] text-amber-800 leading-relaxed block mt-0.5">
                  This script executes automatically across all published blog articles.
                </span>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 flex items-start gap-2.5">
              <Sparkles className="w-4 h-4 text-slate-600 shrink-0 mt-0.5" />
              <div className="text-xs">
                <span className="font-semibold text-ink block">Sitewide Injection (*)</span>
                <span className="text-[11px] text-[var(--fg-3)] leading-relaxed block mt-0.5">
                  This script executes across all public pages on the website.
                </span>
              </div>
            </div>
          )}

          {/* Code Content */}
          <div>
            <label className="text-xs font-semibold text-ink block mb-1.5">
              Code Snippet (HTML, &lt;script&gt;, or tracking pixel)
            </label>
            <textarea
              rows={12}
              value={codeContent}
              onChange={(e) => setCodeContent(e.target.value)}
              placeholder={`<script>\n  // Tracking code snippet here\n</script>`}
              className="w-full text-xs p-3.5 rounded-xl border border-slate-800 font-mono bg-slate-900 text-slate-100 resize-none leading-relaxed"
            />
          </div>
        </div>
      </Drawer>

      {/* CONFIRM DIALOG */}
      <ConfirmDialog
        dialog={confirmDialog}
        onClose={() => setConfirmDialog(null)}
      />
    </div>
  )
}
