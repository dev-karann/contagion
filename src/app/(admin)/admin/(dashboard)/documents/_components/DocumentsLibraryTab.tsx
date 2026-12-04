'use client'

import React, { useState } from 'react'
import {
  FileText,
  Clock,
  Globe,
  Eye,
  Copy,
  Check,
  Edit2,
  Trash2,
  ExternalLink,
  Plus,
  ShieldCheck,
  Download,
  AlertCircle,
  Code2,
} from 'lucide-react'
import { DownloadableDocument } from '@/db/schema'
import { deleteDocumentAction, saveDocumentAction } from '@/app/(admin)/_actions/documentActions'
import { DocumentModal } from './DocumentModal'
import { DocumentVariablesModal } from './DocumentVariablesModal'

export interface DocumentsLibraryTabProps {
  documents: DownloadableDocument[]
  onRefresh: () => void
  onNotify: (type: 'success' | 'error', msg: string) => void
}

export function DocumentsLibraryTab({
  documents,
  onRefresh,
  onNotify,
}: DocumentsLibraryTabProps) {
  const [selectedDoc, setSelectedDoc] = useState<DownloadableDocument | null>(null)
  const [viewingVariablesDoc, setViewingVariablesDoc] = useState<DownloadableDocument | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [copiedKey, setCopiedKey] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<number | null>(null)

  const handleCopyTag = (tag: string) => {
    navigator.clipboard.writeText(tag)
    setCopiedKey(tag)
    setTimeout(() => setCopiedKey(null), 2000)
    onNotify('success', `Copied variable ${tag} to clipboard!`)
  }

  const handleDelete = async (doc: DownloadableDocument) => {
    if (!confirm(`Are you sure you want to delete '${doc.title}'? The variable {{${doc.variableKey}}} will also be removed.`)) {
      return
    }

    setDeletingId(doc.id)
    try {
      const res = await deleteDocumentAction(doc.id)
      if (res.success) {
        onNotify('success', res.message || 'Document deleted.')
        onRefresh()
      } else {
        onNotify('error', res.error || 'Failed to delete document.')
      }
    } catch (err: unknown) {
      onNotify('error', err instanceof Error ? err.message : 'Error deleting document.')
    } finally {
      setDeletingId(null)
    }
  }

  const handleToggleActive = async (doc: DownloadableDocument) => {
    try {
      const res = await saveDocumentAction({
        id: doc.id,
        title: doc.title,
        slug: doc.slug,
        fileUrl: doc.fileUrl,
        fileName: doc.fileName,
        description: doc.description || undefined,
        category: doc.category,
        expiryHours: doc.expiryHours,
        maxDownloads: doc.maxDownloads,
        allowDownload: doc.allowDownload,
        isEnabled: !doc.isEnabled,
      })
      if (res.success) {
        onNotify('success', `Document '${doc.title}' ${!doc.isEnabled ? 'activated' : 'paused'}.`)
        onRefresh()
      } else {
        onNotify('error', res.error || 'Failed to update status.')
      }
    } catch {
      onNotify('error', 'Error toggling document status.')
    }
  }

  return (
    <div className="space-y-4">
      {/* Documents Grid */}
      {documents.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-white border border-dashed border-[var(--line-2)] space-y-3">
          <FileText className="w-8 h-8 text-[var(--dim)] mx-auto" />
          <h3 className="text-sm font-bold text-[var(--ink)]">No documents in library yet</h3>
          <p className="text-xs text-[var(--fg-2)] max-w-sm mx-auto">
            Get started by adding your first syllabus pack, curriculum guide, or brochure.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedDoc(null)
              setIsModalOpen(true)
            }}
            className="btn btn-sm !bg-[var(--yellow)] !text-[var(--ink)] hover:brightness-95 inline-flex items-center gap-1.5 text-xs font-bold px-4 py-2 cursor-pointer shadow-2xs mt-2"
          >
            <Plus className="w-4 h-4" />
            <span>Add First Document</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {documents.map((doc) => {
            const isCopied = copiedKey === doc.variableTag
            return (
              <div
                key={doc.id}
                className={`p-5 rounded-2xl border transition-all bg-white shadow-2xs space-y-3.5 ${
                  doc.isEnabled ? 'border-[var(--line-2)] hover:border-slate-300' : 'border-slate-200 opacity-75'
                }`}
              >
                {/* Header: Title, Category & Active Toggle */}
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-sm text-[var(--ink)] truncate">
                        {doc.title}
                      </span>
                      <span className="text-3xs font-mono font-medium uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-100 text-[var(--fg-2)] border border-[var(--line-2)]">
                        {doc.category}
                      </span>
                    </div>
                    {doc.description && (
                      <p className="text-xs text-[var(--fg-2)] line-clamp-2 leading-relaxed">
                        {doc.description}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={doc.isEnabled}
                    onClick={() => handleToggleActive(doc)}
                    className="relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors duration-200 ease-in-out cursor-pointer focus:outline-none"
                    style={{ backgroundColor: doc.isEnabled ? 'var(--ink)' : '#cbd5e1' }}
                    title={doc.isEnabled ? 'Active (click to pause)' : 'Paused (click to activate)'}
                  >
                    <span
                      className={`pointer-events-none inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-sm transition duration-200 ease-in-out ${
                        doc.isEnabled ? 'translate-x-[19px]' : 'translate-x-[3px]'
                      }`}
                    />
                  </button>
                </div>

                {/* Auto Dynamic Variable Pill (Adapts to download vs view-only) */}
                {(() => {
                  const isViewOnly = doc.allowDownload === false
                  const activeTag = isViewOnly ? `{{${doc.slug}_view_url}}` : `{{${doc.slug}_url}}`
                  const isTagCopied = copiedKey === activeTag

                  return (
                    <div className="p-2.5 rounded-xl bg-slate-50 border border-[var(--line-2)] flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        {isViewOnly ? (
                          <Eye className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                        ) : (
                          <Globe className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                        )}
                        <code className="text-xs font-mono font-medium text-[var(--ink)] truncate" title={activeTag}>
                          {activeTag}
                        </code>
                        {isViewOnly && (
                          <span className="text-3xs font-mono font-medium px-1.5 py-0.2 rounded bg-blue-50 text-blue-700 border border-blue-200 shrink-0">
                            view-only
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleCopyTag(activeTag)}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded text-2xs font-mono font-medium text-[var(--fg-3)] hover:text-[var(--ink)] hover:bg-slate-200 transition-colors cursor-pointer"
                          title={isViewOnly ? 'Copy protected viewer variable' : 'Copy download variable'}
                        >
                          {isTagCopied ? (
                            <span className="text-3xs font-mono text-emerald-700 font-medium flex items-center gap-0.5">
                              <Check className="w-3 h-3" /> Copied
                            </span>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  )
                })()}

                {/* Metadata Row: Expiry, Limits, Download Permission */}
                <div className="grid grid-cols-3 gap-2 text-2xs text-[var(--dim)] font-mono font-medium pt-1 border-t border-[var(--line-2)] items-center">
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3 h-3 text-amber-600 shrink-0" />
                    <span>Expires: <strong>{doc.expiryHours === 168 ? '7 days' : `${doc.expiryHours}h`}</strong></span>
                  </div>

                  <div className="flex items-center gap-1.5 truncate">
                    <ShieldCheck
                      className={`w-3 h-3 shrink-0 ${
                        doc.allowDownload !== false ? 'text-emerald-600' : 'text-amber-600'
                      }`}
                    />
                    <span>
                      {doc.allowDownload !== false ? (
                        <>
                          Downloads: <strong>{doc.maxDownloads ? `Max ${doc.maxDownloads}` : 'Unlimited'}</strong>
                        </>
                      ) : (
                        <span className="text-amber-800 font-semibold">
                          Offline Save: <strong>Blocked (Web Reader)</strong>
                        </span>
                      )}
                    </span>
                  </div>

                  <div className="flex items-center justify-end">
                    {doc.allowDownload !== false ? (
                      <span className="text-3xs font-mono font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded">
                        Download OK
                      </span>
                    ) : (
                      <span className="text-3xs font-mono font-medium text-amber-700 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded">
                        View-Only
                      </span>
                    )}
                  </div>
                </div>

                {/* File Link & Actions Bar */}
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--line-2)]">
                  <a
                    href={doc.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-2xs font-mono font-medium text-blue-700 hover:text-blue-900 flex items-center gap-1 truncate max-w-[200px]"
                    title={doc.fileUrl}
                  >
                    <ExternalLink className="w-3 h-3 shrink-0" />
                    <span className="truncate">{doc.fileName}</span>
                  </a>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setViewingVariablesDoc(doc)}
                      className="px-2 py-1.5 rounded-lg border border-[var(--line-2)] hover:bg-amber-50 text-[var(--ink)] transition-colors cursor-pointer flex items-center gap-1 text-2xs font-mono font-medium"
                      title="View all dynamic variables for this document"
                    >
                      <Code2 className="w-3.5 h-3.5 text-amber-600" />
                      <span className="hidden sm:inline">Variables</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setSelectedDoc(doc)
                        setIsModalOpen(true)
                      }}
                      className="p-1.5 rounded-lg border border-[var(--line-2)] hover:bg-slate-50 text-[var(--ink)] transition-colors cursor-pointer"
                      title="Edit Document"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      disabled={deletingId === doc.id}
                      onClick={() => handleDelete(doc)}
                      className="p-1.5 rounded-lg border border-[var(--line-2)] hover:bg-red-50 text-slate-400 hover:text-red-600 transition-colors cursor-pointer disabled:opacity-50"
                      title="Delete Document"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Document Create/Edit Modal */}
      <DocumentModal
        isOpen={isModalOpen}
        initialDoc={selectedDoc}
        onClose={() => {
          setIsModalOpen(false)
          setSelectedDoc(null)
        }}
        onSaved={() => {
          onRefresh()
        }}
        onNotify={onNotify}
      />

      {/* Document Variables Modal */}
      <DocumentVariablesModal
        isOpen={viewingVariablesDoc !== null}
        document={viewingVariablesDoc}
        onClose={() => setViewingVariablesDoc(null)}
        onNotify={onNotify}
      />
    </div>
  )
}
