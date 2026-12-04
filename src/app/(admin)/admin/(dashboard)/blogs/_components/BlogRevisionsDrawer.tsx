'use client'

import React, { useState, useEffect } from 'react'
import {
  X,
  History,
  RotateCcw,
  Clock,
  Settings,
  ShieldCheck,
  Check,
  AlertTriangle,
  FileText,
  Calendar,
  Save,
} from 'lucide-react'
import {
  type BlogRevisionItem,
  type BlogRevisionSettings,
  DEFAULT_REVISION_SETTINGS,
} from '@/lib/blog/blogRevisionTypes'
import {
  getBlogRevisionsAction,
  getBlogRevisionSettingsAction,
  saveBlogRevisionSettingsAction,
} from '@/app/(admin)/_actions/blogRevisionActions'

export interface BlogRevisionsDrawerProps {
  isOpen: boolean
  onClose: () => void
  postId?: number
  currentContentMarkdown: string
  onRestore: (revision: BlogRevisionItem) => void
}

export function BlogRevisionsDrawer({
  isOpen,
  onClose,
  postId,
  currentContentMarkdown,
  onRestore,
}: BlogRevisionsDrawerProps) {
  const [revisions, setRevisions] = useState<BlogRevisionItem[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [selectedRevision, setSelectedRevision] = useState<BlogRevisionItem | null>(null)
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)
  const [settings, setSettings] = useState<BlogRevisionSettings>(DEFAULT_REVISION_SETTINGS)
  const [isSavingSettings, setIsSavingSettings] = useState(false)
  const [settingsSavedToast, setSettingsSavedToast] = useState(false)

  // Fetch revisions when drawer opens
  useEffect(() => {
    if (!isOpen || !postId) return
    setIsLoading(true)
    Promise.all([getBlogRevisionsAction(postId), getBlogRevisionSettingsAction()])
      .then(([revRes, setRes]) => {
        if (revRes.success) {
          setRevisions(revRes.revisions)
          if (revRes.revisions.length > 0) {
            setSelectedRevision(revRes.revisions[0])
          }
        }
        if (setRes.success) {
          setSettings(setRes.settings)
        }
      })
      .catch((err) => console.error('Error fetching revisions:', err))
      .finally(() => setIsLoading(false))
  }, [isOpen, postId])

  if (!isOpen) return null

  const handleSaveSettings = async () => {
    setIsSavingSettings(true)
    try {
      const res = await saveBlogRevisionSettingsAction(settings)
      if (res.success) {
        setSettingsSavedToast(true)
        setTimeout(() => setSettingsSavedToast(false), 2500)
        setIsSettingsOpen(false)
      }
    } finally {
      setIsSavingSettings(false)
    }
  }

  const formatRelativeTime = (isoString: string) => {
    try {
      const date = new Date(isoString)
      const now = new Date()
      const diffMs = now.getTime() - date.getTime()
      const diffMin = Math.round(diffMs / 60000)
      if (diffMin < 1) return 'Just now'
      if (diffMin < 60) return `${diffMin}m ago`
      const diffHr = Math.round(diffMin / 60)
      if (diffHr < 24) return `${diffHr}h ago`
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    } catch {
      return isoString
    }
  }

  const getRevisionBadge = (type: BlogRevisionItem['revisionType']) => {
    switch (type) {
      case 'published':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" /> Published
          </span>
        )
      case 'hourly_snapshot':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-purple-100 text-purple-800">
            <span className="w-1.5 h-1.5 rounded-full bg-purple-600" /> Milestone Snapshot
          </span>
        )
      case 'manual':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-blue-100 text-blue-800">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-600" /> Manual Save
          </span>
        )
      case 'autosave':
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-100 text-amber-800">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" /> Auto-Save
          </span>
        )
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="w-full max-w-2xl bg-white h-full shadow-2xl flex flex-col border-l border-[var(--line-2)] animate-in slide-in-from-right duration-250">
        {/* Drawer Header */}
        <div className="p-4 sm:p-5 border-b border-[var(--line-2)] bg-slate-50/80 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-[var(--yellow)] text-ink">
              <History className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-ink">Article Revision History</h2>
              <p className="text-xs text-fg-3">
                {revisions.length} recorded versions with 1-click restore
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsSettingsOpen((prev) => !prev)}
              className={`p-2 rounded-lg border transition-colors cursor-pointer ${
                isSettingsOpen
                  ? 'bg-amber-100 border-amber-300 text-ink'
                  : 'bg-white border-[var(--line-2)] text-fg-3 hover:text-ink'
              }`}
              title="Global Auto-Save & Retention Settings"
            >
              <Settings className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg bg-white border border-[var(--line-2)] text-fg-3 hover:text-ink cursor-pointer transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Global Revision Controls Popover Panel */}
        {isSettingsOpen && (
          <div className="p-4 bg-amber-50/70 border-b border-amber-200/80 text-xs text-ink space-y-3 shrink-0">
            <div className="flex items-center justify-between">
              <span className="font-bold text-[13px] flex items-center gap-1.5 text-ink">
                <Settings className="w-3.5 h-3.5 text-amber-700" /> Global Revision Controls
              </span>
              {settingsSavedToast && (
                <span className="text-emerald-700 font-semibold flex items-center gap-1 text-2xs">
                  <Check className="w-3 h-3" /> Settings Saved
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              {/* Enable Auto-Save */}
              <label className="flex items-center justify-between bg-white p-2.5 rounded-lg border border-amber-200 cursor-pointer">
                <span className="font-medium text-fg-2">Enable Auto-Save</span>
                <input
                  type="checkbox"
                  checked={settings.autosave_enabled}
                  onChange={(e) =>
                    setSettings({ ...settings, autosave_enabled: e.target.checked })
                  }
                  className="w-4 h-4 accent-[var(--ink)]"
                />
              </label>

              {/* Interval */}
              <div className="bg-white p-2.5 rounded-lg border border-amber-200 flex items-center justify-between">
                <span className="font-medium text-fg-2">Interval</span>
                <select
                  value={settings.autosave_interval_seconds}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      autosave_interval_seconds: Number(e.target.value),
                    })
                  }
                  className="text-xs bg-slate-50 border border-[var(--line-2)] rounded px-2 py-1 font-mono text-ink focus:outline-none"
                >
                  <option value={30}>Every 30s</option>
                  <option value={60}>Every 60s (Default)</option>
                  <option value={120}>Every 2 mins</option>
                  <option value={300}>Every 5 mins</option>
                </select>
              </div>

              {/* Max Auto-Saves to Keep */}
              <div className="bg-white p-2.5 rounded-lg border border-amber-200 flex items-center justify-between">
                <span className="font-medium text-fg-2">Max Auto-Saves</span>
                <select
                  value={settings.max_revisions_to_keep}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      max_revisions_to_keep: Number(e.target.value),
                    })
                  }
                  className="text-xs bg-slate-50 border border-[var(--line-2)] rounded px-2 py-1 font-mono text-ink focus:outline-none"
                >
                  <option value={10}>Keep last 10</option>
                  <option value={30}>Keep last 30 (Default)</option>
                  <option value={50}>Keep last 50</option>
                  <option value={100}>Keep last 100</option>
                </select>
              </div>

              {/* Hourly Milestone Snapshot */}
              <label className="flex items-center justify-between bg-white p-2.5 rounded-lg border border-amber-200 cursor-pointer">
                <div>
                  <div className="font-medium text-fg-2">Hourly Snapshot</div>
                  <div className="text-[10px] text-fg-3">While editing only · Never 24x7</div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.hourly_snapshot_enabled}
                  onChange={(e) =>
                    setSettings({ ...settings, hourly_snapshot_enabled: e.target.checked })
                  }
                  className="w-4 h-4 accent-[var(--ink)]"
                />
              </label>
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={handleSaveSettings}
                disabled={isSavingSettings}
                className="px-3 py-1.5 bg-ink text-white rounded-lg text-xs font-semibold hover:bg-ink/90 cursor-pointer disabled:opacity-50"
              >
                {isSavingSettings ? 'Saving...' : 'Save Settings'}
              </button>
            </div>
          </div>
        )}

        {/* Drawer Body: 2 Columns (Timeline List & Revision Preview) */}
        <div className="flex-1 flex overflow-hidden">
          {/* Timeline Sidebar */}
          <div className="w-64 border-r border-[var(--line-2)] overflow-y-auto p-3 space-y-2 bg-slate-50/50">
            {isLoading ? (
              <div className="p-6 text-center text-xs text-fg-3">Loading history...</div>
            ) : revisions.length === 0 ? (
              <div className="p-6 text-center text-xs text-fg-3">
                No revisions saved yet. Changes will be recorded automatically as you write.
              </div>
            ) : (
              revisions.map((rev) => {
                const isSelected = selectedRevision?.id === rev.id
                return (
                  <button
                    key={rev.id}
                    type="button"
                    onClick={() => setSelectedRevision(rev)}
                    className={`w-full text-left p-3 rounded-xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-white border-yellow shadow-xs ring-1 ring-yellow'
                        : 'bg-white/80 border-[var(--line-2)] hover:border-slate-300 hover:bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 mb-1.5">
                      {getRevisionBadge(rev.revisionType)}
                      <span className="text-[11px] font-mono text-fg-3">
                        {formatRelativeTime(rev.createdAt)}
                      </span>
                    </div>

                    <div className="font-semibold text-xs text-ink line-clamp-1 mb-1">
                      {rev.title}
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-fg-3 font-mono">
                      <span>{rev.wordCount} words</span>
                      <span>{rev.authorName}</span>
                    </div>
                  </button>
                )
              })
            )}
          </div>

          {/* Revision Preview Pane */}
          <div className="flex-1 overflow-y-auto p-5 flex flex-col bg-white">
            {selectedRevision ? (
              <div className="flex flex-col h-full">
                {/* Revision Header Details */}
                <div className="border-b border-[var(--line-2)] pb-4 mb-4">
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        {getRevisionBadge(selectedRevision.revisionType)}
                        <span className="text-xs text-fg-3 flex items-center gap-1 font-mono">
                          <Clock className="w-3.5 h-3.5" />
                          {new Date(selectedRevision.createdAt).toLocaleString()}
                        </span>
                      </div>
                      <h3 className="text-lg font-bold text-ink leading-snug">
                        {selectedRevision.title}
                      </h3>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        if (
                          confirm(
                            `Restore revision from ${formatRelativeTime(
                              selectedRevision.createdAt
                            )}? Your current work will be safely snapshotted first.`
                          )
                        ) {
                          onRestore(selectedRevision)
                          onClose()
                        }
                      }}
                      className="px-3.5 py-2 rounded-xl bg-[var(--yellow)] text-ink font-bold text-xs flex items-center gap-1.5 shadow-xs hover:bg-[var(--yellow)]/90 cursor-pointer shrink-0"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Restore Version</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-4 text-xs font-mono text-fg-3 bg-slate-50 px-3 py-2 rounded-lg border border-[var(--line-2)]">
                    <span>Words: <strong className="text-ink">{selectedRevision.wordCount}</strong></span>
                    <span>Chars: <strong className="text-ink">{selectedRevision.charCount}</strong></span>
                    <span>Saved by: <strong className="text-ink">{selectedRevision.authorName}</strong></span>
                  </div>
                </div>

                {/* Content Snapshot Preview */}
                <div className="flex-1 overflow-y-auto">
                  <h4 className="text-2xs font-mono uppercase tracking-wider text-fg-3 mb-2">
                    Content Markdown Snapshot
                  </h4>
                  <pre className="p-4 bg-slate-50 border border-[var(--line-2)] rounded-xl font-mono text-xs text-ink whitespace-pre-wrap leading-relaxed overflow-x-auto max-h-[480px]">
                    {selectedRevision.contentMarkdown}
                  </pre>
                </div>
              </div>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-fg-3">
                Select a revision to preview and restore
              </div>
            )}
          </div>
        </div>

        {/* Drawer Footer */}
        <div className="p-4 border-t border-[var(--line-2)] bg-slate-50/80 flex items-center justify-between text-2xs text-fg-3 shrink-0">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Manual saves and hourly snapshots are never deleted during pruning.</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 bg-white border border-[var(--line-2)] rounded-lg text-ink font-medium hover:bg-slate-100 cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}
