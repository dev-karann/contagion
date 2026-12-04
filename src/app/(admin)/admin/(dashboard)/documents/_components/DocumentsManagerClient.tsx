'use client'

import React, { useState, useTransition } from 'react'
import {
  FileText,
  Link2,
  Download,
  Eye,
  Clock,
  ShieldCheck,
  RefreshCw,
  Plus,
  Sparkles,
  ExternalLink,
  BookOpen,
  Mail,
} from 'lucide-react'
import { DownloadableDocument } from '@/db/schema'
import {
  DocumentStats,
  getDocumentsOverviewAction,
} from '@/app/(admin)/_actions/documentActions'
import { DocumentsLibraryTab } from './DocumentsLibraryTab'
import { IssuedLinksTab } from './IssuedLinksTab'
import { DocumentModal } from './DocumentModal'
import { DocumentsHelpTab } from './DocumentsHelpTab'
import { DocumentsEmailTab } from './DocumentsEmailTab'

interface DocumentsManagerClientProps {
  initialDocuments: DownloadableDocument[]
  initialStats: DocumentStats
  defaultRecipientEmail?: string
}

export function DocumentsManagerClient({
  initialDocuments,
  initialStats,
  defaultRecipientEmail,
}: DocumentsManagerClientProps) {
  const [activeTab, setActiveTab] = useState<'library' | 'links' | 'email' | 'help'>('library')
  const [documents, setDocuments] = useState<DownloadableDocument[]>(initialDocuments)
  const [stats, setStats] = useState<DocumentStats>(initialStats)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null)
  const [, startTransition] = useTransition()

  const showNotification = (type: 'success' | 'error', message: string) => {
    setToast({ type, message })
    setTimeout(() => {
      setToast(null)
    }, 4000)
  }

  const handleRefreshData = async () => {
    setIsRefreshing(true)
    try {
      const res = await getDocumentsOverviewAction()
      setDocuments(res.documents)
      setStats(res.stats)
      showNotification('success', 'Documents & metrics updated.')
    } catch {
      showNotification('error', 'Failed to refresh data.')
    } finally {
      setIsRefreshing(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed top-18 right-8 z-50 flex items-center gap-2.5 px-4 py-2.5 rounded-lg shadow-lg text-xs font-mono border transition-all ${
            toast.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
              : 'bg-rose-50 text-rose-800 border-rose-300'
          }`}
        >
          {toast.type === 'success' ? (
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <span className="w-2 h-2 rounded-full bg-rose-600 shrink-0" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Top Header & Metrics Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-2 border-b border-[var(--line-2)]">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--ink)]">
              Downloadable Documents
            </h1>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-2xs font-mono font-medium bg-[var(--yellow)]/30 border border-[var(--yellow)] text-[var(--ink)]">
              <Sparkles className="w-3 h-3" />
              Dynamic Expirable Links
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[var(--fg-2)] mt-1 max-w-2xl">
            Configure candidate downloads (Programme Guide, Syllabus Pack) with auto-generated dynamic
            variables ({'{{slug_url}}'}) and unique, time-expiring cryptographic download links.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleRefreshData}
            disabled={isRefreshing}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-mono border border-[var(--line-2)] rounded-lg text-[var(--fg-2)] hover:text-[var(--ink)] hover:border-[var(--line)] bg-white transition-all disabled:opacity-50 cursor-pointer"
            title="Refresh documents and metrics"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>Sync</span>
          </button>

          <button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-mono font-medium bg-[var(--yellow)] text-[var(--ink)] border border-[var(--yellow)] rounded-lg hover:brightness-95 transition-all shadow-xs cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Document</span>
          </button>
        </div>
      </div>

      {/* Metrics Counter Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="p-3.5 rounded-xl border border-[var(--line-2)] bg-white/70 backdrop-blur-xs">
          <div className="flex items-center justify-between text-2xs font-mono text-[var(--fg-3)] uppercase tracking-wider">
            <span>Documents Configured</span>
            <FileText className="w-3.5 h-3.5 text-[var(--dim)]" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-xl sm:text-2xl font-medium font-mono text-[var(--ink)]">
              {stats.totalDocuments}
            </span>
            <span className="text-2xs text-[var(--fg-3)] font-mono">active library</span>
          </div>
        </div>

        <div className="p-3.5 rounded-xl border border-[var(--line-2)] bg-white/70 backdrop-blur-xs">
          <div className="flex items-center justify-between text-2xs font-mono text-[var(--fg-3)] uppercase tracking-wider">
            <span>Issued Links</span>
            <Link2 className="w-3.5 h-3.5 text-blue-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-xl sm:text-2xl font-medium font-mono text-[var(--ink)]">
              {stats.totalIssuedLinks.toLocaleString()}
            </span>
            <span className="text-2xs text-[var(--fg-3)] font-mono">lifetime tokens</span>
          </div>
        </div>

        <div className="p-3.5 rounded-xl border border-[var(--line-2)] bg-white/70 backdrop-blur-xs">
          <div className="flex items-center justify-between text-2xs font-mono font-medium text-[var(--fg-3)] uppercase tracking-wider">
            <span>Views &amp; Downloads</span>
            <Eye className="w-3.5 h-3.5 text-emerald-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-xl sm:text-2xl font-medium font-mono text-emerald-600">
              {stats.totalDownloads.toLocaleString()}
            </span>
            <span className="text-2xs text-[var(--fg-3)] font-mono font-medium">verified reads &amp; fetches</span>
          </div>
        </div>

        <div className="p-3.5 rounded-xl border border-[var(--line-2)] bg-white/70 backdrop-blur-xs">
          <div className="flex items-center justify-between text-2xs font-mono text-[var(--fg-3)] uppercase tracking-wider">
            <span>Active Valid Links</span>
            <Clock className="w-3.5 h-3.5 text-amber-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-xl sm:text-2xl font-medium font-mono text-amber-600">
              {stats.activeLinksCount.toLocaleString()}
            </span>
            <span className="text-2xs text-[var(--fg-3)] font-mono">unexpired window</span>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-[var(--line-2)]">
        <button
          type="button"
          onClick={() => setActiveTab('library')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-mono font-medium border-b-2 transition-all ${
            activeTab === 'library'
              ? 'border-[var(--ink)] text-[var(--ink)] bg-neutral-50/50'
              : 'border-transparent text-[var(--fg-2)] hover:text-[var(--ink)]'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          <span>Document Library & Variables</span>
          <span className="px-1.5 py-0.2 rounded text-2xs bg-neutral-200/80 text-[var(--ink)]">
            {documents.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('links')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-mono font-medium border-b-2 transition-all cursor-pointer ${
            activeTab === 'links'
              ? 'border-[var(--ink)] text-[var(--ink)] bg-neutral-50/50'
              : 'border-transparent text-[var(--fg-2)] hover:text-[var(--ink)]'
          }`}
        >
          <Link2 className="w-3.5 h-3.5" />
          <span>Issued Expiring Links Registry</span>
          <span className="px-1.5 py-0.2 rounded text-2xs bg-blue-100 text-blue-700">
            {stats.totalIssuedLinks}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('email')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-mono font-medium border-b-2 transition-all cursor-pointer ${
            activeTab === 'email'
              ? 'border-[var(--ink)] text-[var(--ink)] bg-neutral-50/50'
              : 'border-transparent text-[var(--fg-2)] hover:text-[var(--ink)]'
          }`}
        >
          <Mail className="w-3.5 h-3.5" />
          <span>Outbound Communications</span>
          <span className="px-1.5 py-0.2 rounded text-2xs bg-purple-100 text-purple-700 font-bold">
            Email &amp; WA
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('help')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-mono font-medium border-b-2 transition-all cursor-pointer ${
            activeTab === 'help'
              ? 'border-[var(--ink)] text-[var(--ink)] bg-neutral-50/50'
              : 'border-transparent text-[var(--fg-2)] hover:text-[var(--ink)]'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>Help & Integration Guide</span>
          <span className="px-1.5 py-0.2 rounded text-2xs bg-[var(--yellow)] text-[var(--ink)] font-bold">
            Docs &amp; API
          </span>
        </button>
      </div>

      {/* Tab Panels */}
      {activeTab === 'library' ? (
        <DocumentsLibraryTab
          documents={documents}
          onRefresh={handleRefreshData}
          onNotify={showNotification}
        />
      ) : activeTab === 'links' ? (
        <IssuedLinksTab documents={documents} onNotify={showNotification} />
      ) : activeTab === 'email' ? (
        <DocumentsEmailTab
          documents={documents}
          onNotify={showNotification}
          defaultRecipientEmail={defaultRecipientEmail}
        />
      ) : (
        <DocumentsHelpTab documents={documents} onNotify={showNotification} />
      )}

      {/* Add Document Modal */}
      {isAddModalOpen && (
        <DocumentModal
          isOpen={isAddModalOpen}
          initialDoc={null}
          onClose={() => setIsAddModalOpen(false)}
          onSaved={() => {
            setIsAddModalOpen(false)
            handleRefreshData()
            showNotification('success', 'Document registered and variable synced to Global Variables!')
          }}
          onNotify={showNotification}
        />
      )}
    </div>
  )
}
