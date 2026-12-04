'use client'

import React, { useState, useEffect } from 'react'
import {
  Send,
  Server,
  Shield,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  Settings2,
  ChevronDown,
  ChevronUp,
  Save,
  Radio,
  Zap,
  Bookmark,
  Trash2,
  Layers,
} from 'lucide-react'
import {
  testSecondarySmtpAction,
  getSecondarySmtpSettingsAction,
  getSavedSmtpRelaysAction,
  saveSmtpRelayAction,
  deleteSmtpRelayAction,
  type SecondarySmtpConfig,
  type SavedSmtpRelay,
} from '@/app/(admin)/_actions/emailDispatchActions'
import {
  SMTP_PROVIDER_TEMPLATES,
  type SmtpProviderTemplate,
} from './smtpTemplates'

export interface BroadcastChannelSectionProps {
  channel: 'primary' | 'secondary'
  onChannelChange: (ch: 'primary' | 'secondary') => void
  secondaryConfig: SecondarySmtpConfig
  onSecondaryConfigChange: (cfg: SecondarySmtpConfig) => void
  testEmail: string
  onTestEmailChange: (email: string) => void
  onSendTest: () => void
  isTestSending: boolean
  canSendTest: boolean
  onNotify: (text: string, type?: 'success' | 'error') => void
}

export function BroadcastChannelSection({
  channel,
  onChannelChange,
  secondaryConfig,
  onSecondaryConfigChange,
  testEmail,
  onTestEmailChange,
  onSendTest,
  isTestSending,
  canSendTest,
  onNotify,
}: BroadcastChannelSectionProps) {
  const [showDrawer, setShowDrawer] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [isTestingSocket, setIsTestingSocket] = useState(false)
  const [isSavingSecondary, setIsSavingSecondary] = useState(false)
  const [profileName, setProfileName] = useState(secondaryConfig.profileName || '')
  const [savedRelays, setSavedRelays] = useState<SavedSmtpRelay[]>([])
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('custom')
  const [selectedSavedRelayId, setSelectedSavedRelayId] = useState<string>('')
  const [socketStatus, setSocketStatus] = useState<{
    tested: boolean
    success: boolean
    message: string
    latencyMs?: number
  } | null>(null)

  // Load saved secondary SMTP settings and saved relay list on initial mount
  useEffect(() => {
    let isMounted = true
    getSecondarySmtpSettingsAction().then((saved) => {
      if (isMounted && saved.host) {
        onSecondaryConfigChange(saved)
        if (saved.profileName) setProfileName(saved.profileName)
      }
    })

    getSavedSmtpRelaysAction().then((list) => {
      if (isMounted) setSavedRelays(list)
    })

    return () => {
      isMounted = false
    }
  }, [onSecondaryConfigChange])

  // Apply SMTP Provider Template (Gmail, Outlook, Resend, SendGrid, etc.)
  const handleApplyTemplate = (templateId: string) => {
    setSelectedTemplateId(templateId)
    const tpl = SMTP_PROVIDER_TEMPLATES.find((t) => t.id === templateId)
    if (!tpl) return

    if (tpl.id === 'custom') {
      return
    }

    onSecondaryConfigChange({
      ...secondaryConfig,
      host: tpl.host,
      port: tpl.port,
      secure: tpl.secure,
      user: tpl.userHint?.startsWith('apikey') || tpl.userHint === 'resend' ? tpl.userHint : secondaryConfig.user,
    })

    if (!profileName.trim()) {
      setProfileName(tpl.name)
    }

    onNotify(`Applied ${tpl.name} template settings.`)
  }

  // Load an existing saved relay profile
  const handleSelectSavedRelay = (relayId: string) => {
    setSelectedSavedRelayId(relayId)
    const relay = savedRelays.find((r) => r.id === relayId)
    if (!relay) return

    setProfileName(relay.name)
    onSecondaryConfigChange({
      host: relay.host,
      port: relay.port,
      user: relay.user,
      password: relay.password || secondaryConfig.password || '',
      fromName: relay.fromName,
      fromEmail: relay.fromEmail,
      secure: relay.secure,
      enabled: true,
      profileName: relay.name,
    })

    // Detect if matching a known template
    const matchedTpl = SMTP_PROVIDER_TEMPLATES.find((t) => t.host && t.host.toLowerCase() === relay.host.toLowerCase())
    if (matchedTpl) {
      setSelectedTemplateId(matchedTpl.id)
    } else {
      setSelectedTemplateId('custom')
    }

    onNotify(`Loaded saved relay profile "${relay.name}".`)
  }

  // Delete a saved relay profile
  const handleDeleteSavedRelay = async (relayId: string) => {
    try {
      const res = await deleteSmtpRelayAction(relayId)
      if (res.success) {
        setSavedRelays(res.savedRelays)
        if (selectedSavedRelayId === relayId) {
          setSelectedSavedRelayId('')
        }
        onNotify('Relay profile removed.', 'success')
      } else {
        onNotify(res.message, 'error')
      }
    } catch {
      onNotify('Failed to delete relay profile.', 'error')
    }
  }

  // Probe SMTP Socket Connection
  const handleTestSocket = async () => {
    if (!secondaryConfig.host.trim()) {
      onNotify('Please enter a secondary SMTP host to test.', 'error')
      return
    }

    setIsTestingSocket(true)
    setSocketStatus(null)

    try {
      const res = await testSecondarySmtpAction({
        host: secondaryConfig.host,
        port: secondaryConfig.port,
        user: secondaryConfig.user,
        password: secondaryConfig.password,
        secure: secondaryConfig.secure,
      })

      setSocketStatus({
        tested: true,
        success: res.success,
        message: res.message,
        latencyMs: res.latencyMs,
      })

      if (res.success) {
        onNotify(res.message, 'success')
      } else {
        onNotify(res.message, 'error')
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to test connection'
      setSocketStatus({
        tested: true,
        success: false,
        message: msg,
      })
      onNotify(msg, 'error')
    } finally {
      setIsTestingSocket(false)
    }
  }

  // Save Secondary SMTP profile so it can be reused later (does not overwrite primary default)
  const handleSaveSecondary = async () => {
    if (!secondaryConfig.host.trim()) {
      onNotify('Please provide an SMTP host before saving.', 'error')
      return
    }

    setIsSavingSecondary(true)
    try {
      const name = profileName.trim() || secondaryConfig.host
      const res = await saveSmtpRelayAction({
        id: selectedSavedRelayId || undefined,
        name,
        host: secondaryConfig.host,
        port: secondaryConfig.port,
        user: secondaryConfig.user,
        password: secondaryConfig.password,
        fromName: secondaryConfig.fromName,
        fromEmail: secondaryConfig.fromEmail,
        secure: secondaryConfig.secure,
      })

      if (res.success) {
        setSavedRelays(res.savedRelays)
        if (res.savedRelay) {
          setSelectedSavedRelayId(res.savedRelay.id)
        }
        onNotify(res.message, 'success')
      } else {
        onNotify(res.message, 'error')
      }
    } catch {
      onNotify('Error saving secondary SMTP settings.', 'error')
    } finally {
      setIsSavingSecondary(false)
    }
  }

  const isConfigured = Boolean(secondaryConfig.host && secondaryConfig.host.trim().length > 0)
  const activeTemplate = SMTP_PROVIDER_TEMPLATES.find((t) => t.id === selectedTemplateId)

  return (
    <div className="p-4 rounded-xl bg-slate-50/90 border border-[var(--line-2)] space-y-3.5 shadow-2xs">
      {/* Header */}
      <div className="flex items-center justify-between pb-2 border-b border-[var(--line-2)]">
        <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] font-semibold">
          Channel &amp; Test Send
        </label>
        <span
          className={`text-2xs font-mono px-2 py-0.5 rounded-md border font-semibold ${
            channel === 'primary'
              ? 'bg-blue-50 text-blue-800 border-blue-200'
              : isConfigured
              ? 'bg-amber-50 text-amber-800 border-amber-200'
              : 'bg-rose-50 text-rose-800 border-rose-200'
          }`}
        >
          {channel === 'primary'
            ? 'Primary Channel'
            : isConfigured
            ? profileName.trim() ? profileName : `Secondary: ${secondaryConfig.host}`
            : 'Secondary (Unconfigured)'}
        </span>
      </div>

      {/* Channel Switcher Pills */}
      <div className="space-y-1.5">
        <span className="text-2xs font-mono uppercase text-[var(--dim)] font-semibold block">
          Dispatch Route:
        </span>
        <div className="grid grid-cols-2 gap-1.5 p-1 bg-white rounded-lg border border-[var(--line-2)] shadow-3xs">
          <button
            type="button"
            onClick={() => onChannelChange('primary')}
            className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-md text-xs font-semibold cursor-pointer transition-all ${
              channel === 'primary'
                ? 'bg-[var(--ink)] text-white shadow-2xs'
                : 'text-[var(--fg-2)] hover:bg-slate-100 hover:text-[var(--ink)]'
            }`}
          >
            <Radio className="w-3 h-3" />
            <span>Primary SMTP</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onChannelChange('secondary')
              if (!isConfigured) setShowDrawer(true)
            }}
            className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-md text-xs font-semibold cursor-pointer transition-all ${
              channel === 'secondary'
                ? 'bg-[var(--ink)] text-white shadow-2xs'
                : 'text-[var(--fg-2)] hover:bg-slate-100 hover:text-[var(--ink)]'
            }`}
          >
            <Server className="w-3 h-3 text-[var(--yellow)]" />
            <span>Secondary Relay</span>
          </button>
        </div>
      </div>

      {/* Primary Channel Notice */}
      {channel === 'primary' && (
        <div className="p-2.5 rounded-lg bg-blue-50/70 border border-blue-100/80 text-2xs text-blue-900 leading-relaxed flex items-start gap-2">
          <Shield className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5" />
          <span>
            Using system SMTP default. Safe for announcements. All candidate login credentials and verification triggers remain 100% on primary.
          </span>
        </div>
      )}

      {/* Secondary Channel Drawer Toggle & Inline Status */}
      {channel === 'secondary' && (
        <div className="space-y-2">
          <div className="flex items-center justify-between p-2 rounded-lg bg-amber-50/70 border border-amber-200/60">
            <div className="flex items-center gap-1.5 text-xs text-amber-900 font-medium">
              <Zap className="w-3.5 h-3.5 text-amber-600" />
              <span>
                {isConfigured ? (
                  <>Relay: <strong className="font-mono text-2xs">{secondaryConfig.host}:{secondaryConfig.port}</strong></>
                ) : (
                  'Configure bulk / custom SMTP relay'
                )}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setShowDrawer((prev) => !prev)}
              className="inline-flex items-center gap-1 px-2 py-1 rounded bg-white hover:bg-amber-100/60 border border-amber-300/70 text-2xs font-semibold text-amber-900 cursor-pointer shadow-3xs transition-colors"
            >
              <Settings2 className="w-3 h-3 text-amber-700" />
              <span>{showDrawer ? 'Hide Settings' : 'Configure'}</span>
              {showDrawer ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>
          </div>

          {/* Expandable Configuration Drawer */}
          {showDrawer && (
            <div className="p-3 bg-white rounded-xl border border-[var(--line-2)] space-y-3 shadow-2xs animate-in fade-in duration-150">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <span className="text-2xs font-mono font-bold uppercase tracking-wider text-[var(--ink)] flex items-center gap-1.5">
                  <Server className="w-3 h-3 text-blue-600" />
                  <span>Secondary SMTP Configuration</span>
                </span>
                <span className="text-3xs text-[var(--dim)] font-mono">Isolated for Blasts</span>
              </div>

              {/* 1. SMTP Template / Provider Dropdown */}
              <div className="space-y-1">
                <label className="block text-3xs font-mono uppercase text-[var(--fg-3)] font-semibold flex items-center justify-between">
                  <span className="flex items-center gap-1">
                    <Layers className="w-3 h-3 text-amber-600" />
                    <span>SMTP Template / Preset</span>
                  </span>
                  <span className="text-3xs font-normal text-[var(--dim)] font-sans">
                    Auto-fills host &amp; port
                  </span>
                </label>
                <select
                  value={selectedTemplateId}
                  onChange={(e) => handleApplyTemplate(e.target.value)}
                  className="w-full text-xs font-mono bg-white border border-[var(--line-2)] rounded-lg px-2.5 py-1.5 text-[var(--ink)] outline-none focus:border-[var(--yellow)] shadow-3xs cursor-pointer"
                >
                  {SMTP_PROVIDER_TEMPLATES.map((tpl) => (
                    <option key={tpl.id} value={tpl.id}>
                      {tpl.name} {tpl.host ? `(${tpl.host})` : ''}
                    </option>
                  ))}
                </select>
                {activeTemplate?.notes && (
                  <p className="text-3xs text-amber-800 bg-amber-50/80 px-2 py-1 rounded border border-amber-200/60 leading-tight">
                    💡 {activeTemplate.notes}
                  </p>
                )}
              </div>

              {/* 2. Saved Relays Dropdown (for quick reuse) */}
              {savedRelays.length > 0 && (
                <div className="p-2 rounded-lg bg-slate-50 border border-slate-200/80 space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="block text-3xs font-mono uppercase text-[var(--fg-3)] font-semibold flex items-center gap-1">
                      <Bookmark className="w-3 h-3 text-indigo-600" />
                      <span>Saved Relay Profiles ({savedRelays.length})</span>
                    </label>
                    <span className="text-3xs text-[var(--dim)] font-mono">Reusable</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <select
                      value={selectedSavedRelayId}
                      onChange={(e) => handleSelectSavedRelay(e.target.value)}
                      className="flex-1 text-xs font-mono bg-white border border-[var(--line-2)] rounded-lg px-2 py-1 text-[var(--ink)] outline-none focus:border-[var(--yellow)] shadow-3xs cursor-pointer"
                    >
                      <option value="">Select a saved profile to load...</option>
                      {savedRelays.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.name} ({r.host}:{r.port})
                        </option>
                      ))}
                    </select>
                    {selectedSavedRelayId && (
                      <button
                        type="button"
                        onClick={() => handleDeleteSavedRelay(selectedSavedRelayId)}
                        className="p-1.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-600 cursor-pointer shadow-3xs transition-colors shrink-0"
                        title="Delete this saved profile"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Profile Name Field */}
              <div className="space-y-1">
                <label className="block text-3xs font-mono uppercase text-[var(--fg-3)] font-semibold">
                  Relay Profile Name (for future reuse)
                </label>
                <input
                  type="text"
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  placeholder="e.g. Resend Marketing Relay or Outlook Broadcast"
                  className="w-full text-xs bg-white border border-[var(--line-2)] rounded-lg px-2.5 py-1.5 text-[var(--ink)] placeholder:text-[var(--dim)] outline-none focus:border-[var(--yellow)] shadow-3xs"
                />
              </div>

              {/* Host & Port Row */}
              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-2 space-y-1">
                  <label className="block text-3xs font-mono uppercase text-[var(--fg-3)] font-semibold">
                    SMTP Host *
                  </label>
                  <input
                    type="text"
                    value={secondaryConfig.host}
                    onChange={(e) =>
                      onSecondaryConfigChange({ ...secondaryConfig, host: e.target.value })
                    }
                    placeholder={activeTemplate?.host || 'e.g. smtp.resend.com'}
                    className="w-full text-xs font-mono bg-white border border-[var(--line-2)] rounded-lg px-2.5 py-1.5 text-[var(--ink)] placeholder:text-[var(--dim)] outline-none focus:border-[var(--yellow)] shadow-3xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-3xs font-mono uppercase text-[var(--fg-3)] font-semibold">
                    Port *
                  </label>
                  <input
                    type="number"
                    value={secondaryConfig.port}
                    onChange={(e) =>
                      onSecondaryConfigChange({
                        ...secondaryConfig,
                        port: Number(e.target.value) || 587,
                      })
                    }
                    placeholder="587"
                    className="w-full text-xs font-mono bg-white border border-[var(--line-2)] rounded-lg px-2 py-1.5 text-[var(--ink)] placeholder:text-[var(--dim)] outline-none focus:border-[var(--yellow)] shadow-3xs"
                  />
                </div>
              </div>

              {/* Username & Password Row */}
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="block text-3xs font-mono uppercase text-[var(--fg-3)] font-semibold">
                    Username
                  </label>
                  <input
                    type="text"
                    value={secondaryConfig.user}
                    onChange={(e) =>
                      onSecondaryConfigChange({ ...secondaryConfig, user: e.target.value })
                    }
                    placeholder={activeTemplate?.userHint || 'resend / api key'}
                    className="w-full text-xs font-mono bg-white border border-[var(--line-2)] rounded-lg px-2.5 py-1.5 text-[var(--ink)] placeholder:text-[var(--dim)] outline-none focus:border-[var(--yellow)] shadow-3xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-3xs font-mono uppercase text-[var(--fg-3)] font-semibold">
                    Password / API Key
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={secondaryConfig.password || ''}
                      onChange={(e) =>
                        onSecondaryConfigChange({ ...secondaryConfig, password: e.target.value })
                      }
                      placeholder={activeTemplate?.passwordHint || '••••••••••••'}
                      className="w-full text-xs font-mono bg-white border border-[var(--line-2)] rounded-lg pl-2.5 pr-7 py-1.5 text-[var(--ink)] placeholder:text-[var(--dim)] outline-none focus:border-[var(--yellow)] shadow-3xs"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((p) => !p)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--dim)] hover:text-[var(--ink)] cursor-pointer"
                      title={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              </div>

              {/* From Name & From Email */}
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="block text-3xs font-mono uppercase text-[var(--fg-3)] font-semibold">
                    From Name
                  </label>
                  <input
                    type="text"
                    value={secondaryConfig.fromName}
                    onChange={(e) =>
                      onSecondaryConfigChange({ ...secondaryConfig, fromName: e.target.value })
                    }
                    placeholder="Studio Incubator Announcements"
                    className="w-full text-xs bg-white border border-[var(--line-2)] rounded-lg px-2.5 py-1.5 text-[var(--ink)] placeholder:text-[var(--dim)] outline-none focus:border-[var(--yellow)] shadow-3xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-3xs font-mono uppercase text-[var(--fg-3)] font-semibold">
                    From Email
                  </label>
                  <input
                    type="email"
                    value={secondaryConfig.fromEmail}
                    onChange={(e) =>
                      onSecondaryConfigChange({ ...secondaryConfig, fromEmail: e.target.value })
                    }
                    placeholder="announcements@domain.com"
                    className="w-full text-xs font-mono bg-white border border-[var(--line-2)] rounded-lg px-2.5 py-1.5 text-[var(--ink)] placeholder:text-[var(--dim)] outline-none focus:border-[var(--yellow)] shadow-3xs"
                  />
                </div>
              </div>

              {/* SSL Checkbox */}
              <label className="flex items-center gap-2 cursor-pointer pt-0.5">
                <input
                  type="checkbox"
                  checked={secondaryConfig.secure}
                  onChange={(e) =>
                    onSecondaryConfigChange({ ...secondaryConfig, secure: e.target.checked })
                  }
                  className="rounded border-[var(--line-2)] text-[var(--ink)] cursor-pointer"
                />
                <span className="text-2xs text-[var(--fg-2)] font-medium">
                  SSL / TLS Connection (Required for port 465)
                </span>
              </label>

              {/* Live Socket Status Feedback */}
              {socketStatus && (
                <div
                  className={`p-2 rounded-lg text-2xs flex items-start gap-1.5 border leading-relaxed ${
                    socketStatus.success
                      ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
                      : 'bg-red-50 text-red-900 border-red-200'
                  }`}
                >
                  {socketStatus.success ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-3.5 h-3.5 text-red-600 shrink-0 mt-0.5" />
                  )}
                  <span>{socketStatus.message}</span>
                </div>
              )}

              {/* Action Buttons: Test Connection & Save */}
              <div className="flex items-center justify-between pt-1 gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={handleTestSocket}
                  disabled={isTestingSocket || !secondaryConfig.host.trim()}
                  className="px-2.5 py-1.5 rounded-lg border border-[var(--line-2)] bg-slate-50 hover:bg-slate-100 text-2xs font-semibold text-[var(--ink)] cursor-pointer disabled:opacity-50 transition-colors flex items-center gap-1.5 shadow-3xs"
                  title="Probe TCP/TLS connection and verify credentials"
                >
                  {isTestingSocket ? (
                    <div className="w-3 h-3 border-2 border-[var(--ink)]/30 border-t-[var(--ink)] rounded-full animate-spin" />
                  ) : (
                    <Zap className="w-3 h-3 text-amber-600" />
                  )}
                  <span>{isTestingSocket ? 'Testing...' : 'Test Connection'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleSaveSecondary}
                  disabled={isSavingSecondary || !secondaryConfig.host.trim()}
                  className="px-3.5 py-1.5 rounded-lg border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-2xs font-semibold text-emerald-800 cursor-pointer disabled:opacity-50 transition-colors flex items-center gap-1.5 shadow-3xs"
                  title="Save this secondary relay profile so it can be reused later. Primary system default SMTP remains untouched."
                >
                  {isSavingSecondary ? (
                    <div className="w-3 h-3 border-2 border-emerald-700/30 border-t-emerald-700 rounded-full animate-spin" />
                  ) : (
                    <Save className="w-3 h-3 text-emerald-700" />
                  )}
                  <span>{isSavingSecondary ? 'Saving...' : 'Save'}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Target Audience Checkbox */}
      <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-[var(--ink)]">
        <input
          type="checkbox"
          checked={true}
          disabled={true}
          className="rounded border-[var(--line-2)] text-[var(--ink)]"
        />
        <span>Send to Candidates ({`{{email}}`})</span>
      </label>

      {/* Test Email Section */}
      <div className="pt-1 space-y-1.5">
        <span className="text-2xs font-mono uppercase text-[var(--dim)] font-semibold block">
          Dispatch Real Test Copy (Custom Email):
        </span>
        <div className="flex items-center gap-1.5">
          <input
            type="email"
            value={testEmail}
            onChange={(e) => onTestEmailChange(e.target.value)}
            placeholder="custom-test@example.com"
            className="flex-1 text-xs bg-white border border-[var(--line-2)] rounded-lg px-2.5 py-1.5 text-[var(--ink)] font-mono min-w-0 outline-none focus:border-[var(--yellow)] shadow-2xs"
          />
          <button
            type="button"
            onClick={onSendTest}
            disabled={isTestSending || !canSendTest || !testEmail.trim()}
            className="px-3 py-1.5 rounded-lg border border-[var(--line-2)] bg-white hover:bg-slate-100 text-xs font-semibold text-[var(--ink)] whitespace-nowrap cursor-pointer disabled:opacity-50 transition-colors shadow-2xs flex items-center gap-1.5 shrink-0"
            title={
              !canSendTest
                ? 'Enter a Subject and HTML content first to send a test copy'
                : !testEmail.trim()
                ? 'Enter a custom test email address'
                : `Dispatch a test copy to ${testEmail.trim()} via ${channel === 'secondary' ? 'Secondary Relay' : 'Primary SMTP'}`
            }
          >
            {isTestSending ? (
              <div className="w-3.5 h-3.5 border-2 border-[var(--ink)]/30 border-t-[var(--ink)] rounded-full animate-spin" />
            ) : (
              <Send className="w-3 h-3 text-blue-600" />
            )}
            <span>{isTestSending ? 'Sending...' : 'Test Send'}</span>
          </button>
        </div>
        <p className="text-[10.5px] text-[var(--dim)]">
          Sends only to this custom test email, separate from your target audience / recipient list.
        </p>
      </div>
    </div>
  )
}

