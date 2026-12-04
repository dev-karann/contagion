'use client'

import React, { useState } from 'react'
import {
  Key,
  Plus,
  Trash2,
  Copy,
  Check,
  Terminal,
  ExternalLink,
  SlidersHorizontal,
  Eye,
  EyeOff,
  RefreshCw,
  Clock,
  ShieldAlert,
} from 'lucide-react'
import { type ApiKeyItem } from '../types'
import {
  toggleAiApiKeyStatus,
  toggleAiApiKeyAutoPause,
  revokeAiApiKey,
  regenerateAiApiKeySecret,
} from '@/app/(admin)/_actions/aiKeyActions'
import { ConfirmDialog, ConfirmDialogConfig } from '@/components/ui/ConfirmDialog'
import { EditApiKeyModal } from '../modals/EditApiKeyModal'

interface ApiKeyVaultTableProps {
  keys: ApiKeyItem[]
  onGenerateClick: () => void
  onMcpConfigClick: () => void
  onMcpKeyClick?: (key: ApiKeyItem) => void
  onKeysChange: (newKeys: ApiKeyItem[]) => void
}

export function ApiKeyVaultTable({
  keys,
  onGenerateClick,
  onMcpConfigClick,
  onMcpKeyClick,
  onKeysChange,
}: ApiKeyVaultTableProps) {
  const [copiedId, setCopiedId] = useState<number | null>(null)
  const [deletingId, setDeletingId] = useState<number | null>(null)
  const [regeneratingId, setRegeneratingId] = useState<number | null>(null)
  const [revealedIds, setRevealedIds] = useState<number[]>([])
  const [editingKey, setEditingKey] = useState<ApiKeyItem | null>(null)
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogConfig | null>(null)

  const handleCopy = (id: number, text: string) => {
    navigator.clipboard.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  const isKeyTimedOut = (k: ApiKeyItem) => {
    if (!k.autoPauseEnabled) return false
    const lastActive = k.lastUsedAt ? new Date(k.lastUsedAt).getTime() : new Date(k.createdAt).getTime()
    return Date.now() - lastActive > 30 * 60 * 1000
  }

  const isKeyActive = (k: ApiKeyItem) => {
    return k.isActive && !isKeyTimedOut(k)
  }

  const handleToggleAutoPause = async (key: ApiKeyItem) => {
    const nextState = !key.autoPauseEnabled
    const updated = keys.map((k) =>
      k.id === key.id
        ? {
            ...k,
            autoPauseEnabled: nextState,
          }
        : k
    )
    onKeysChange(updated)

    try {
      const res = await toggleAiApiKeyAutoPause(key.id, nextState)
      if (!res.success) {
        onKeysChange(keys) // rollback
      }
    } catch {
      onKeysChange(keys)
    }
  }

  const handleToggleActive = async (key: ApiKeyItem) => {
    // If key is currently active (not timed out), clicking turns it OFF.
    // If it is timed out (Auto-paused) or currently disabled, clicking turns it ON in 1 single click!
    const currentlyActive = isKeyActive(key)
    const nextState = !currentlyActive

    const updated = keys.map((k) =>
      k.id === key.id
        ? {
            ...k,
            isActive: nextState,
            lastUsedAt: nextState ? new Date().toISOString() : k.lastUsedAt,
          }
        : k
    )
    onKeysChange(updated)

    try {
      const res = await toggleAiApiKeyStatus(key.id, nextState)
      if (!res.success) {
        onKeysChange(keys) // rollback
        setConfirmDialog({
          isOpen: true,
          title: 'Update Key Status Failed',
          description: `Failed to update key: ${res.error || 'Unknown error'}`,
          confirmLabel: 'Dismiss',
          cancelLabel: '',
          variant: 'danger',
          onConfirm: () => {},
        })
      }
    } catch {
      onKeysChange(keys)
      setConfirmDialog({
        isOpen: true,
        title: 'Network Error',
        description: 'Network error while updating key status.',
        confirmLabel: 'Dismiss',
        cancelLabel: '',
        variant: 'danger',
        onConfirm: () => {},
      })
    }
  }

  const handleRegenerate = (key: ApiKeyItem) => {
    setConfirmDialog({
      isOpen: true,
      title: 'Regenerate API Key Secret',
      description: (
        <span>
          Are you sure you want to regenerate the secret for{' '}
          <strong className="text-[var(--ink)] font-semibold">"{key.name}"</strong>?
          A fresh full secret key will be generated, granting a new 30-minute active window. Any agent currently using the previous key will need the new snippet.
        </span>
      ),
      confirmLabel: 'Regenerate Secret',
      cancelLabel: 'Cancel',
      variant: 'yellow',
      onConfirm: async () => {
        setRegeneratingId(key.id)
        try {
          const res = await regenerateAiApiKeySecret(key.id)
          if (res.success && res.data) {
            onKeysChange(keys.map((k) => (k.id === key.id ? { ...k, ...res.data } : k)))
          } else {
            setConfirmDialog({
              isOpen: true,
              title: 'Regeneration Failed',
              description: `Failed to regenerate secret: ${res.error || 'Unknown error'}`,
              confirmLabel: 'Dismiss',
              cancelLabel: '',
              variant: 'danger',
              onConfirm: () => {},
            })
          }
        } finally {
          setRegeneratingId(null)
        }
      },
    })
  }

  const handleDelete = (key: ApiKeyItem) => {
    setConfirmDialog({
      isOpen: true,
      title: 'Revoke API Key',
      description: (
        <span>
          Are you sure you want to permanently revoke API key{' '}
          <strong className="text-[var(--ink)] font-semibold">"{key.name}"</strong>? Any agent or external integration using this key will immediately fail authentication.
        </span>
      ),
      confirmLabel: 'Revoke Key',
      cancelLabel: 'Cancel',
      variant: 'danger',
      requireConfirmationText: 'CONFIRM',
      onConfirm: async () => {
        setDeletingId(key.id)
        try {
          const res = await revokeAiApiKey(key.id)
          if (res.success) {
            onKeysChange(keys.filter((k) => k.id !== key.id))
          } else {
            setConfirmDialog({
              isOpen: true,
              title: 'Revocation Failed',
              description: `Failed to revoke key: ${res.error}`,
              confirmLabel: 'Dismiss',
              cancelLabel: '',
              variant: 'danger',
              onConfirm: () => {},
            })
          }
        } catch {
          setConfirmDialog({
            isOpen: true,
            title: 'Network Error',
            description: 'Network error while revoking API key. Please check your connection.',
            confirmLabel: 'Dismiss',
            cancelLabel: '',
            variant: 'danger',
            onConfirm: () => {},
          })
        } finally {
          setDeletingId(null)
        }
      },
    })
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-700">
            <Key className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-ink">API Key Vault & Permissions</h2>
            <p className="text-xs text-slate-500">
              Manage client secrets, scoped roles, and connection endpoints for external AI agents.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onMcpConfigClick}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
          >
            <Terminal className="w-3.5 h-3.5 text-slate-500" />
            MCP Client Config
          </button>
          <button
            type="button"
            onClick={onGenerateClick}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-ink bg-yellow hover:bg-[#fff945] rounded-xl shadow-sm transition-all"
          >
            <Plus className="w-4 h-4" />
            Generate New Key
          </button>
        </div>
      </div>

      <div className="pt-5 overflow-x-auto">
        {keys.length === 0 ? (
          <div className="text-center py-12 px-4 rounded-xl border border-dashed border-slate-200 bg-slate-50/50">
            <Key className="w-8 h-8 text-slate-400 mx-auto mb-2" />
            <h3 className="text-sm font-semibold text-ink">No API keys created yet</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              Create your first API key to connect Claude Desktop, Cursor, Antigravity IDE, or automated agents.
            </p>
            <button
              type="button"
              onClick={onGenerateClick}
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-ink bg-yellow rounded-xl shadow-sm hover:bg-[#fff945]"
            >
              <Plus className="w-4 h-4" />
              Generate API Key
            </button>
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 text-2xs font-mono uppercase tracking-wider text-slate-400">
                <th className="pb-3 font-semibold">Key Name & Prefix</th>
                <th className="pb-3 font-semibold">Scopes</th>
                <th className="pb-3 font-semibold">Requests</th>
                <th className="pb-3 font-semibold">Last Used</th>
                <th className="pb-3 font-semibold">Status</th>
                <th className="pb-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {keys.map((k) => (
                <tr key={k.id} className="hover:bg-slate-50/60 transition-colors">
                  <td className="py-3.5 pr-4">
                    <div className="font-semibold text-ink flex items-center gap-2">
                      <span>{k.name}</span>
                      {k.keyPrefix.endsWith('...') && (
                        <span
                          className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200"
                          title="Key was created with legacy masked format. Click regenerate icon to make it 1-click copyable."
                        >
                          Legacy
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 mt-1">
                      <code className="text-xs font-mono text-slate-600 bg-slate-100 px-2 py-0.5 rounded border border-slate-200 select-all">
                        {revealedIds.includes(k.id) || k.keyPrefix.length <= 26
                          ? k.keyPrefix
                          : `${k.keyPrefix.substring(0, 16)}••••••••${k.keyPrefix.substring(k.keyPrefix.length - 4)}`}
                      </code>
                      {k.keyPrefix.length > 26 && (
                        <button
                          type="button"
                          onClick={() =>
                            setRevealedIds((prev) =>
                              prev.includes(k.id) ? prev.filter((id) => id !== k.id) : [...prev, k.id]
                            )
                          }
                          className="text-slate-400 hover:text-ink p-1 rounded transition-colors"
                          title={revealedIds.includes(k.id) ? 'Mask Key' : 'Reveal Full Key'}
                        >
                          {revealedIds.includes(k.id) ? (
                            <EyeOff className="w-3.5 h-3.5" />
                          ) : (
                            <Eye className="w-3.5 h-3.5" />
                          )}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleCopy(k.id, k.keyPrefix)}
                        className="text-slate-400 hover:text-ink p-1 rounded transition-colors"
                        title="Copy Secret Key"
                      >
                        {copiedId === k.id ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                      {k.keyPrefix.endsWith('...') && (
                        <button
                          type="button"
                          disabled={regeneratingId === k.id}
                          onClick={() => handleRegenerate(k)}
                          className="text-amber-600 hover:text-amber-800 p-1 rounded transition-colors ml-0.5"
                          title="Upgrade to full copyable key (Regenerate secret)"
                        >
                          <RefreshCw className={`w-3.5 h-3.5 ${regeneratingId === k.id ? 'animate-spin' : ''}`} />
                        </button>
                      )}
                    </div>
                  </td>

                  <td className="py-3.5 pr-4">
                    <button
                      type="button"
                      onClick={() => setEditingKey(k)}
                      className="flex flex-wrap items-center gap-1 max-w-xs text-left group cursor-pointer"
                      title="Click to update access & permission scopes"
                    >
                      {k.scopes.slice(0, 3).map((scope) => (
                        <span
                          key={scope}
                          className="px-2 py-0.5 rounded text-2xs font-mono bg-slate-100 text-slate-600 border border-slate-200 group-hover:border-purple-300 group-hover:bg-purple-50 group-hover:text-purple-700 transition-colors"
                        >
                          {scope}
                        </span>
                      ))}
                      {k.scopes.length > 3 && (
                        <span className="px-1.5 py-0.5 rounded text-2xs font-mono bg-amber-50 text-amber-700 border border-amber-200 group-hover:bg-amber-100 transition-colors">
                          +{k.scopes.length - 3} more
                        </span>
                      )}
                      <span className="text-2xs text-[var(--blue-link)] opacity-0 group-hover:opacity-100 font-semibold underline transition-opacity ml-1">
                        Edit
                      </span>
                    </button>
                  </td>

                  <td className="py-3.5 pr-4 text-xs font-mono text-slate-600">
                    {k.totalRequests.toLocaleString()} reqs
                  </td>

                  <td className="py-3.5 pr-4 text-xs text-slate-500">
                    {k.lastUsedAt ? new Date(k.lastUsedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : 'Never used'}
                  </td>

                  <td className="py-3.5 pr-4">
                    {(() => {
                      const timedOut = isKeyTimedOut(k)
                      const active = isKeyActive(k)

                      return (
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              role="switch"
                              aria-checked={active}
                              onClick={() => handleToggleActive(k)}
                              className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                                active
                                  ? 'bg-emerald-500'
                                  : timedOut
                                  ? 'bg-amber-300 hover:bg-amber-400'
                                  : 'bg-slate-300 hover:bg-slate-400'
                              }`}
                              title={
                                active
                                  ? k.autoPauseEnabled
                                    ? 'Key is active (30m idle window). Click to disable.'
                                    : 'Key is active 24/7 continuously. Click to disable.'
                                  : timedOut
                                  ? 'Key auto-paused after 30 min of inactivity. Click to reactivate immediately.'
                                  : 'Key is disabled. Click to activate.'
                              }
                            >
                              <span
                                className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                                  active ? 'translate-x-4' : 'translate-x-0'
                                }`}
                              />
                            </button>
                            <span className="text-2xs font-mono font-medium">
                              {active ? (
                                <span className="text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded flex items-center gap-1">
                                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                  {k.autoPauseEnabled ? 'Active (30m)' : 'Active (24/7)'}
                                </span>
                              ) : timedOut ? (
                                <button
                                  type="button"
                                  onClick={() => handleToggleActive(k)}
                                  className="text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200 px-1.5 py-0.5 rounded flex items-center gap-1 cursor-pointer transition-colors"
                                  title="Click to reactivate immediately in 1 click"
                                >
                                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                                  Auto-paused • Click to ON
                                </button>
                              ) : (
                                <span className="text-slate-400">Disabled</span>
                              )}
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleToggleAutoPause(k)}
                            className={`text-3xs font-mono font-medium block transition-colors cursor-pointer ${
                              k.autoPauseEnabled
                                ? 'text-amber-700 hover:text-amber-900 underline'
                                : 'text-slate-400 hover:text-slate-700'
                            }`}
                            title={
                              k.autoPauseEnabled
                                ? 'Auto-pause is enabled: Key will pause after 30 min of inactivity. Click to keep active 24/7.'
                                : 'Auto-pause is disabled: Key stays permanently active 24/7. Click to enable 30m auto-pause.'
                            }
                          >
                            {k.autoPauseEnabled ? '⏱ Auto-pause: ON (30m)' : '⚡ Auto-pause: OFF (24/7)'}
                          </button>
                        </div>
                      )
                    })()}
                  </td>

                  <td className="py-3.5 text-right space-x-1">
                    <button
                      type="button"
                      onClick={() => onMcpKeyClick?.(k)}
                      className="text-slate-500 hover:text-ink p-1.5 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                      title="View MCP Config & Agent Instructions for this key"
                    >
                      <Terminal className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingKey(k)}
                      className="text-slate-500 hover:text-purple-700 p-1.5 rounded-lg hover:bg-purple-50 transition-colors cursor-pointer"
                      title="Update Access & Permission Scopes"
                    >
                      <SlidersHorizontal className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      disabled={deletingId === k.id}
                      onClick={() => handleDelete(k)}
                      className="text-slate-400 hover:text-rose-600 p-1.5 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer"
                      title="Revoke API Key"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <ConfirmDialog dialog={confirmDialog} onClose={() => setConfirmDialog(null)} />

      {/* Edit Access & Scopes Modal */}
      <EditApiKeyModal
        keyItem={editingKey}
        isOpen={Boolean(editingKey)}
        onClose={() => setEditingKey(null)}
        onKeyUpdated={(updatedKey) => {
          onKeysChange(keys.map((k) => (k.id === updatedKey.id ? { ...k, ...updatedKey } : k)))
          setEditingKey(null)
        }}
      />
    </div>
  )
}
