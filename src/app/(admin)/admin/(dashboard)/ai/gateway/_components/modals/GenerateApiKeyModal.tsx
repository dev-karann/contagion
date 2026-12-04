'use client'

import React, { useState } from 'react'
import { X, Key, Copy, Check, ShieldCheck, AlertCircle } from 'lucide-react'
import { ALL_AI_SCOPES, type AiGatewayScope } from '@/lib/ai-gateway/types'
import { generateAiApiKey } from '@/app/(admin)/_actions/aiKeyActions'
import { type ApiKeyItem } from '../types'

interface GenerateApiKeyModalProps {
  isOpen: boolean
  onClose: () => void
  onKeyGenerated: (newKey: ApiKeyItem) => void
}

export function GenerateApiKeyModal({
  isOpen,
  onClose,
  onKeyGenerated,
}: GenerateApiKeyModalProps) {
  const [name, setName] = useState('')
  const [rateLimit, setRateLimit] = useState(60)
  const [selectedScopes, setSelectedScopes] = useState<string[]>([
    'blogs:read',
    'blogs:create',
    'blogs:update',
    'media:read',
    'media:upload',
    'components:read',
    'categories:read',
  ])
  const [autoPauseEnabled, setAutoPauseEnabled] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [revealedKey, setRevealedKey] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  if (!isOpen) return null

  const handleToggleScope = (scopeId: string) => {
    setSelectedScopes((prev) =>
      prev.includes(scopeId) ? prev.filter((s) => s !== scopeId) : [...prev, scopeId]
    )
  }

  const handleToggleGroup = (groupName: string) => {
    const groupScopeIds = ALL_AI_SCOPES.filter((s) => s.group === groupName).map((s) => s.id)
    const allGroupSelected = groupScopeIds.every((id) => selectedScopes.includes(id))

    if (allGroupSelected) {
      // Deselect all in this group
      setSelectedScopes((prev) => prev.filter((id) => !groupScopeIds.includes(id as any)))
    } else {
      // Select all in this group
      setSelectedScopes((prev) => Array.from(new Set([...prev, ...groupScopeIds])))
    }
  }

  const handleSelectAll = () => {
    setSelectedScopes(ALL_AI_SCOPES.map((s) => s.id))
  }

  const handleClearAll = () => {
    setSelectedScopes([])
  }

  const handleSelectSafe = () => {
    setSelectedScopes([
      'blogs:read',
      'blogs:create',
      'blogs:update',
      'media:read',
      'media:upload',
      'components:read',
      'categories:read',
    ])
  }

  const handleSelectForms = () => {
    setSelectedScopes(['forms:read', 'students:read'])
    if (!name.trim()) {
      setName('Inbound Forms Bot')
    }
  }

  const handleSelectDocuments = () => {
    setSelectedScopes([
      'documents:read',
      'documents:create_link',
      'documents:dispatch',
    ])
    if (!name.trim()) {
      setName('AI Programme Guide Bot')
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) {
      setError('Please provide a name for this API key.')
      return
    }

    setIsSubmitting(true)
    setError(null)

    try {
      const res = await generateAiApiKey({
        name: name.trim(),
        scopes: selectedScopes,
        rateLimitPerMin: rateLimit,
        autoPauseEnabled,
      })

      if (res.success && res.rawKey && res.data) {
        setRevealedKey(res.rawKey)
        onKeyGenerated(res.data as any)
      } else {
        setError(res.error || 'Failed to generate key.')
      }
    } catch (err) {
      setError('Network error while generating API key.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCopyKey = () => {
    if (revealedKey) {
      navigator.clipboard.writeText(revealedKey)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const handleClose = () => {
    setName('')
    setRevealedKey(null)
    setError(null)
    onClose()
  }

  const scopeGroups = Array.from(new Set(ALL_AI_SCOPES.map((s) => s.group)))

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-fade-in font-sans">
      <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[92vh] shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/60 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-yellow/40 border border-yellow flex items-center justify-center text-ink shadow-xs">
              <Key className="w-4.5 h-4.5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-ink">
                {revealedKey ? 'API Key Generated Successfully' : 'Generate New AI Client Key'}
              </h3>
              <p className="text-2xs text-slate-500">
                Create scoped Bearer secrets for AI Programme Guide, n8n automations, MCP agents, and external webhooks.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-ink hover:bg-slate-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Revealed Secret State */}
        {revealedKey ? (
          <div className="p-6 space-y-4 overflow-y-auto">
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-3">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <strong className="font-semibold">Copy your secret key immediately!</strong>
                <p className="mt-0.5 text-amber-800">
                  For security, this raw key will never be displayed again. Store it securely in your MCP client, n8n webhook, or environment variables.
                </p>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-600">Raw Bearer Key</label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={revealedKey}
                  className="w-full px-3 py-2.5 font-mono text-xs bg-slate-50 border border-slate-200 rounded-xl text-ink select-all focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleCopyKey}
                  className="shrink-0 px-4 py-2.5 text-xs font-bold text-ink bg-yellow hover:bg-[#fff945] rounded-xl flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-700" /> : <Copy className="w-4 h-4" />}
                  {copied ? 'Copied!' : 'Copy Key'}
                </button>
              </div>
            </div>

            <div className="pt-3 text-right">
              <button
                type="button"
                onClick={handleClose}
                className="px-5 py-2 text-xs font-bold text-white bg-ink rounded-xl hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          /* Form State */
          <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0 overflow-hidden">
            <div className="p-6 space-y-4 overflow-y-auto flex-1">
              {error && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                  {error}
                </div>
              )}

              {/* Client Name & Rate Limit Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2 space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Client / Agent Name *</label>
                  <input
                    type="text"
                    placeholder="e.g. AI Programme Guide Bot"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-yellow"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Rate Limit (reqs/min)</label>
                  <input
                    type="number"
                    min={5}
                    max={600}
                    value={rateLimit}
                    onChange={(e) => setRateLimit(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs font-mono rounded-xl border border-slate-200 focus:outline-none focus:border-yellow"
                    required
                  />
                </div>
              </div>

              {/* Multi-Column Permission Scopes Section */}
              <div className="space-y-2.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-2">
                  <div>
                    <label className="text-xs font-semibold text-slate-800 block">
                      Permission Scopes ({selectedScopes.length} of {ALL_AI_SCOPES.length} selected)
                    </label>
                    <p className="text-3xs text-slate-500">
                      Multi-column grouped access control. Use quick presets or category toggles below.
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 text-2xs flex-wrap">
                    <button
                      type="button"
                      onClick={handleSelectForms}
                      className="text-amber-700 font-semibold hover:underline bg-amber-50 px-2 py-0.5 rounded-lg border border-amber-200 cursor-pointer shadow-2xs"
                      title="Select forms:read and students:read"
                    >
                      📋 Inbound Forms Bot
                    </button>
                    <span className="text-slate-300">•</span>
                    <button
                      type="button"
                      onClick={handleSelectDocuments}
                      className="text-purple-700 font-semibold hover:underline bg-purple-50 px-2 py-0.5 rounded-lg border border-purple-200 cursor-pointer shadow-2xs"
                      title="Select documents:read, documents:create_link, and documents:dispatch"
                    >
                      📄 Programme Guide Bot
                    </button>
                    <span className="text-slate-300">•</span>
                    <button
                      type="button"
                      onClick={handleSelectSafe}
                      className="text-blue-600 hover:underline font-medium cursor-pointer"
                    >
                      Safe Defaults
                    </button>
                    <span className="text-slate-300">•</span>
                    <button
                      type="button"
                      onClick={handleSelectAll}
                      className="text-blue-600 hover:underline font-medium cursor-pointer"
                    >
                      Select All
                    </button>
                    <span className="text-slate-300">•</span>
                    <button
                      type="button"
                      onClick={handleClearAll}
                      className="text-slate-500 hover:text-rose-600 hover:underline cursor-pointer"
                    >
                      Clear
                    </button>
                  </div>
                </div>

                {/* Categorized Multi-Column Scopes Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {scopeGroups.map((group) => {
                    const groupScopes = ALL_AI_SCOPES.filter((s) => s.group === group)
                    const selectedCount = groupScopes.filter((s) => selectedScopes.includes(s.id)).length
                    const allSelected = selectedCount === groupScopes.length

                    return (
                      <div
                        key={group}
                        className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 flex flex-col justify-between space-y-2 shadow-2xs"
                      >
                        {/* Group Header & Access Check Toggle */}
                        <div className="flex items-center justify-between border-b border-slate-200/60 pb-1.5">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-bold text-slate-800">{group}</span>
                            <span className="text-3xs font-mono px-1.5 py-0.2 rounded bg-white border border-slate-200 text-slate-600">
                              {selectedCount}/{groupScopes.length}
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleToggleGroup(group)}
                            className="text-3xs font-mono font-medium text-blue-600 hover:text-blue-800 hover:underline cursor-pointer"
                            title={allSelected ? 'Uncheck all in this category' : 'Check all in this category'}
                          >
                            {allSelected ? 'Uncheck All' : 'Check All'}
                          </button>
                        </div>

                        {/* Scopes in Group */}
                        <div className="space-y-1.5 flex-1">
                          {groupScopes.map((scope) => {
                            const isChecked = selectedScopes.includes(scope.id)
                            return (
                              <label
                                key={scope.id}
                                className={`flex items-start gap-2 p-1.5 rounded-lg border cursor-pointer transition-all ${
                                  isChecked
                                    ? 'bg-white border-purple-200 shadow-2xs'
                                    : 'bg-white/50 border-slate-200/80 hover:bg-white'
                                }`}
                              >
                                <input
                                  type="checkbox"
                                  checked={isChecked}
                                  onChange={() => handleToggleScope(scope.id)}
                                  className="mt-0.5 rounded text-ink border-slate-300 focus:ring-0 focus:outline-none"
                                />
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    <span className="text-xs font-semibold text-ink leading-tight">
                                      {scope.label}
                                    </span>
                                    <code className="text-3xs font-mono text-slate-500 bg-slate-100 px-1 rounded">
                                      {scope.id}
                                    </code>
                                  </div>
                                  <p className="text-3xs text-slate-500 mt-0.5 line-clamp-1" title={scope.description}>
                                    {scope.description}
                                  </p>
                                </div>
                              </label>
                            )
                          })}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Auto-Pause Inactivity Control */}
              <div className="p-3 rounded-xl border border-slate-200 bg-slate-50/80">
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoPauseEnabled}
                    onChange={(e) => setAutoPauseEnabled(e.target.checked)}
                    className="mt-0.5 rounded text-ink border-slate-300 focus:ring-0 focus:outline-none"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-ink">Auto-pause after 30 min of inactivity</span>
                      <span className={`text-3xs font-mono font-medium px-1.5 py-0.2 rounded border ${
                        autoPauseEnabled
                          ? 'bg-amber-50 text-amber-800 border-amber-200'
                          : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      }`}>
                        {autoPauseEnabled ? '⏱ 30m Auto-pause' : '⚡ 24/7 Always Active'}
                      </span>
                    </div>
                    <p className="text-3xs text-slate-500 mt-0.5">
                      Leave unchecked (recommended) for production integrations, n8n automations, WhatsApp bots, and AI Programme Guide links.
                    </p>
                  </div>
                </label>
              </div>
            </div>

            {/* Docked Footer Actions */}
            <div className="px-6 py-3.5 border-t border-slate-100 bg-slate-50/60 flex items-center justify-between shrink-0">
              <span className="text-2xs text-slate-500 font-mono">
                {selectedScopes.length} scopes active
              </span>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleClose}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-200/60 rounded-xl transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 text-xs font-bold text-ink bg-yellow hover:bg-[#fff945] rounded-xl shadow-sm transition-all cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? 'Generating...' : 'Generate API Key'}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
