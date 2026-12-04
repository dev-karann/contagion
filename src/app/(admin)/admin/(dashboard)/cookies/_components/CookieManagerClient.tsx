'use client'

import React, { useState, useTransition, useEffect } from 'react'
import {
  CookieConsentSetting,
  CookieAdminTab,
} from './types'
import {
  updateCookieSettingsAction,
  resetCookieSettingsAction,
} from '@/app/(admin)/_actions/cookieActions'
import { GeneralTab } from './tabs/GeneralTab'
import { AppearanceTab } from './tabs/AppearanceTab'
import { ContentTab } from './tabs/ContentTab'
import { CategoriesTab } from './tabs/CategoriesTab'
import { AdvancedTab } from './tabs/AdvancedTab'
import { LivePreviewPanel } from './LivePreviewPanel'
import { AdminBottomSaveBar } from '@/app/(admin)/admin/_components/AdminBottomSaveBar'
import { AdminTabs } from '@/app/(admin)/admin/_components/AdminTabs'
import {
  ShieldCheck,
  Settings,
  Palette,
  Type,
  Sliders,
  Code,
  Save,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react'

interface CookieManagerClientProps {
  initialSettings: CookieConsentSetting
}

export function CookieManagerClient({ initialSettings }: CookieManagerClientProps) {
  const [savedSettings, setSavedSettings] = useState<CookieConsentSetting>(initialSettings)
  const [settings, setSettings] = useState<CookieConsentSetting>(initialSettings)
  const [activeTab, setActiveTab] = useState<CookieAdminTab>('general')
  const [isPending, startTransition] = useTransition()
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null)

  // Track if changes have been made
  const hasChanges = JSON.stringify(settings) !== JSON.stringify(savedSettings)

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ type, message })
    setTimeout(() => {
      setToast((cur) => (cur?.message === message ? null : cur))
    }, 3500)
  }

  const handleUpdate = (patch: Partial<CookieConsentSetting>) => {
    setSettings((prev) => ({ ...prev, ...patch }))
  }

  const handleSave = () => {
    startTransition(async () => {
      try {
        const res = await updateCookieSettingsAction(settings)
        if (res.success && res.settings) {
          setSavedSettings(res.settings)
          setSettings(res.settings)
          showToast('Cookie & Privacy settings saved successfully!')
        } else {
          showToast(res.error || 'Failed to save settings', 'error')
        }
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Error saving settings'
        showToast(msg, 'error')
      }
    })
  }

  const handleReset = () => {
    if (!window.confirm('Reset all cookie consent settings to system defaults?')) {
      return
    }
    startTransition(async () => {
      try {
        const res = await resetCookieSettingsAction()
        if (res.success && res.settings) {
          setSavedSettings(res.settings)
          setSettings(res.settings)
          showToast('Settings restored to system defaults.')
        } else {
          showToast(res.error || 'Failed to reset settings', 'error')
        }
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Error resetting settings'
        showToast(msg, 'error')
      }
    })
  }

  const tabs: { id: CookieAdminTab; label: string; icon: React.ReactNode }[] = [
    { id: 'general', label: 'Placement', icon: <Settings className="w-3.5 h-3.5" /> },
    { id: 'appearance', label: 'Look & Feel', icon: <Palette className="w-3.5 h-3.5" /> },
    { id: 'content', label: 'Content', icon: <Type className="w-3.5 h-3.5" /> },
    { id: 'categories', label: 'Categories', icon: <Sliders className="w-3.5 h-3.5" /> },
    { id: 'advanced', label: 'Advanced', icon: <Code className="w-3.5 h-3.5" /> },
  ]

  return (
    <div className="space-y-6 font-sans pb-24">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 animate-in slide-in-from-bottom-3 duration-200">
          <div
            className={`flex items-center gap-2.5 px-4 py-3 rounded-xl text-xs font-semibold shadow-2xl border ${
              toast.type === 'success'
                ? 'bg-[var(--ink)] text-white border-white/10'
                : 'bg-red-900 text-white border-red-700'
            }`}
          >
            {toast.type === 'success' ? (
              <span className="w-2 h-2 rounded-full bg-[var(--yellow)]" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-300" />
            )}
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--line-2)]">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-[var(--ink)] tracking-tight">
              Cookie Consent &amp; Privacy Manager
            </h1>
            <span
              className={`font-mono text-3xs font-bold px-2 py-0.5 rounded-full ${
                settings.isEnabled
                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                  : 'bg-slate-100 text-slate-600 border border-slate-200'
              }`}
            >
              {settings.isEnabled ? 'Active' : 'Disabled'}
            </span>
          </div>
          <p className="text-xs text-[var(--fg-3)]">
            Configure visitor consent banners, category toggles, GTM dataLayer dispatch, and live interactive placement.
          </p>
        </div>

        {/* Status Chip */}
        <div className="flex items-center gap-2 self-start sm:self-center">
          {hasChanges && (
            <span className="inline-flex items-center gap-1.5 font-mono text-3xs font-semibold px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-600 animate-pulse" />
              Unsaved Changes
            </span>
          )}
        </div>
      </div>

      {/* Main Split Layout: Tabs/Editor (Left) + Interactive Live Preview (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Tab Navigator & Active Tab Content */}
        <div className="lg:col-span-7 space-y-4">
          {/* Standard Tab Navigation Bar */}
          <AdminTabs
            tabs={tabs}
            activeTab={activeTab}
            onChange={setActiveTab}
            fullWidth
            containerClassName="grid grid-cols-2 sm:grid-cols-5"
          />

          {/* Active Tab Panel */}
          <div>
            {activeTab === 'general' && (
              <GeneralTab settings={settings} onChange={handleUpdate} />
            )}
            {activeTab === 'appearance' && (
              <AppearanceTab settings={settings} onChange={handleUpdate} />
            )}
            {activeTab === 'content' && (
              <ContentTab settings={settings} onChange={handleUpdate} />
            )}
            {activeTab === 'categories' && (
              <CategoriesTab settings={settings} onChange={handleUpdate} />
            )}
            {activeTab === 'advanced' && (
              <AdvancedTab settings={settings} onChange={handleUpdate} />
            )}
          </div>
        </div>

        {/* Right Column: Sticky Live Preview Panel */}
        <div className="lg:col-span-5 lg:sticky lg:top-6">
          <LivePreviewPanel settings={settings} />
        </div>
      </div>

      {/* Sticky Bottom Save Strip (Reusable Component) */}
      <AdminBottomSaveBar
        hasChanges={hasChanges}
        isSaving={isPending}
        onSave={handleSave}
        saveLabel="Save Settings"
        savingLabel="Saving..."
        onReset={handleReset}
        resetLabel="Reset Defaults"
        message="Changes update frontend visitors and GTM dataLayer dispatch instantly upon save."
        showShortcut
        enableShortcut
      />
    </div>
  )
}
