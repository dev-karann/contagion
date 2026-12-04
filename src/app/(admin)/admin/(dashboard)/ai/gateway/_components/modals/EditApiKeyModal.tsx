'use client'

import React, { useState, useEffect } from 'react'
import { X, Key, ShieldCheck, Check, SlidersHorizontal, Sparkles } from 'lucide-react'
import { ALL_AI_SCOPES, type AiGatewayScope } from '@/lib/ai-gateway/types'
import { updateAiApiKey } from '@/app/(admin)/_actions/aiKeyActions'
import { type ApiKeyItem } from '../types'

interface EditApiKeyModalProps {
  keyItem: ApiKeyItem | null
  isOpen: boolean
  onClose: () => void
  onKeyUpdated: (updatedKey: ApiKeyItem) => void
}

export function EditApiKeyModal({
  keyItem,
  isOpen,
  onClose,
  onKeyUpdated,
}: EditApiKeyModalProps) {
  const [name, setName] = useState('')
  const [rateLimit, setRateLimit] = useState(60)
  const [selectedScopes, setSelectedScopes] = useState<string[]>([])
  const [autoPauseEnabled, setAutoPauseEnabled] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  // Sync state whenever the opened key changes
  useEffect(() => {
    if (keyItem) {
      setName(keyItem.name || '')
      setRateLimit(keyItem.rateLimitPerMin || 60)
      setSelectedScopes(keyItem.scopes || [])
      setAutoPauseEnabled(Boolean(keyItem.autoPauseEnabled))
      setError(null)
      setSuccessMessage(null)
    }
  }, [keyItem])

  if (!isOpen || !keyItem) return null

  const handleToggleScope = (scopeId: string) => {
    setSelectedScopes((prev) =>
      prev.includes(scopeId) ? prev.filter((s) => s !== scopeId) : [...prev, scopeId]
    )
  }

  const handleToggleGroup = (groupName: string) => {
    const groupScopeIds = ALL_AI_SCOPES.filter((s) => s.group === groupName).map((s) => s.id)
    const allGroupSelected = groupScopeIds.every((id) => selectedScopes.includes(id))

    if (allGroupSelected) {
      setSelectedScopes((prev) => prev.filter((id) => !groupScopeIds.includes(id as any)))
    } else {
      setSelectedScopes((prev) => Array.from(new Set([...prev, ...groupScopeIds])))
    }
  }

  const handleSelectAll = () => {
    setSelectedScopes(ALL_AI_SCOPES.map((s) => s.id))
  }

  const handleSelectSafe = () => {
    setSelectedScopes([
      'blogs:read',
      'blogs:create',
      'blogs:update',
      'seo:read',
      'seo:write',
      'media:read',
      'media:upload',
      'components:read',
      'categories:read',
    ])
  }

  const handleSelectDocuments = () => {
    setSelectedScopes((prev) => {
      const docScopes: AiGatewayScope[] = ['documents:read', 'documents:create_link', 'documents:dispatch']
      const merged = new Set([...prev, ...docScopes])
      return Array.from(merged)
    })
  }

  const handleSelectForms = () => {
    setSelectedScopes((prev) => {
      const formScopes: AiGatewayScope[] = ['forms:read', 'students:read']
      const merged = new Set([...prev, ...formScopes])
      return Array.from(merged)
    })
  }

  const handleClearAll = () => {
    setSelectedScopes([])
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) {
      setError('Please provide a descriptive name for this API key.')
      return
    }

    setIsSubmitting(true)
    setError(null)

    try {
      const res = await updateAiApiKey(keyItem.id, {
        name: name.trim(),
        scopes: selectedScopes,
        rateLimitPerMin: rateLimit,
        autoPauseEnabled,
      })

      if (res.success && res.data) {
        setSuccessMessage('Access permissions updated successfully.')
        onKeyUpdated(res.data as any)
        setTimeout(() => {
          onClose()
        }, 1000)
      } else {
        setError(res.error || 'Failed to update API key access.')
      }
    } catch {
      setError('Network error while updating API key.')
    } finally {
      setIsSubmitting(false)
    }
  }

  // Group scopes by domain
  const scopeGroups = Array.from(new Set(ALL_AI_SCOPES.map((s) => s.group)))

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/60 backdrop-blur-xs animate-fade-in font-sans">
      <div className="relative w-full max-w-4xl bg-white rounded-2xl max-h-[92vh] shadow-2xl border border-slate-200/90 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/60 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center shadow-xs">
              <SlidersHorizontal className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-ink">Update Access &amp; Permission Scopes</h3>
              <p className="text-2xs text-slate-500">
                Extend or restrict capabilities for key{' '}
                <code className="font-mono text-purple-700 bg-purple-50 px-1 py-0.2 rounded border border-purple-200">
                  {keyItem.keyPrefix}
                </code>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-ink hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0 overflow-hidden">
          <div className="p-6 space-y-4 overflow-y-auto flex-1">
            {error && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                {error}
              </div>
            )}

            {successMessage && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-600" />
                <span>{successMessage}</span>
              </div>
            )}

            {/* Key Identity & Rate Limit */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2 space-y-1">
                <label className="text-xs font-semibold text-slate-700">Client / Agent Name</label>
                <input
                  type="text"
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
                    Granular Permission Scopes ({selectedScopes.length} of {ALL_AI_SCOPES.length} selected)
                  </label>
                  <p className="text-3xs text-slate-500">
                    Multi-column grouped access control. Use quick presets or category toggles below.
                  </p>
                </div>

                <div className="flex items-center gap-1.5 text-2xs flex-wrap">
                  <button
                    type="button"
                    onClick={handleSelectForms}
                    className="text-amber-700 hover:underline font-semibold bg-amber-50 px-2 py-0.5 rounded-lg border border-amber-200 cursor-pointer shadow-2xs"
                    title="Add forms:read and students:read"
                  >
                    📋 Add Forms
                  </button>
                  <span className="text-slate-300">•</span>
                  <button
                    type="button"
                    onClick={handleSelectDocuments}
                    className="text-purple-700 hover:underline font-semibold bg-purple-50 px-2 py-0.5 rounded-lg border border-purple-200 cursor-pointer shadow-2xs"
                    title="Add documents:read, documents:create_link, and documents:dispatch"
                  >
                    📄 Add Programme Guide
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
            <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoPauseEnabled}
                  onChange={(e) => setAutoPauseEnabled(e.target.checked)}
                  className="mt-0.5 rounded text-ink border-slate-300 focus:ring-0 focus:outline-none"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-ink">Auto-pause after 30 min of inactivity</span>
                    <span className={`text-[10px] font-mono font-medium px-1.5 py-0.2 rounded border ${
                      autoPauseEnabled
                        ? 'bg-amber-50 text-amber-800 border-amber-200'
                        : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    }`}>
                      {autoPauseEnabled ? '⏱ 30m Auto-pause' : '⚡ 24/7 Always Active'}
                    </span>
                  </div>
                  <p className="text-2xs text-slate-500 mt-0.5">
                    When enabled, the key enters a paused state if inactive for 30 minutes until reactivated. Disable for continuous webhooks, WhatsApp bots, and production background workers.
                  </p>
                </div>
              </label>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="px-6 py-3.5 border-t border-slate-100 bg-slate-50/60 flex items-center justify-between shrink-0">
            <span className="text-[11px] text-slate-500">
              Changes apply instantly without regenerating the secret key token.
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-200/60 rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-5 py-2 text-xs font-bold text-ink bg-yellow hover:bg-[#fff945] rounded-xl shadow-sm transition-all cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? 'Saving Access...' : 'Save Scopes & Access'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
