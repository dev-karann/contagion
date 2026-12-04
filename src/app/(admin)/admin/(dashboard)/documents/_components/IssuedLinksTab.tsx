'use client'

import React, { useState, useEffect, useTransition } from 'react'
import {
  Search,
  Filter,
  Clock,
  CheckCircle2,
  AlertCircle,
  XCircle,
  Copy,
  Check,
  ExternalLink,
  RotateCcw,
  Ban,
  User,
  Smartphone,
  Mail,
  ChevronLeft,
  ChevronRight,
  Download,
  Send,
  Link2,
  Zap,
} from 'lucide-react'
import { DocumentAccessLink, DownloadableDocument } from '@/db/schema'
import {
  getIssuedLinksAction,
  revokeDocumentLinkAction,
  extendLinkExpiryAction,
  dispatchDocumentLinkAction,
} from '@/app/(admin)/_actions/documentActions'

export interface IssuedLinksTabProps {
  documents: DownloadableDocument[]
  onNotify: (type: 'success' | 'error', msg: string) => void
}

export function IssuedLinksTab({ documents, onNotify }: IssuedLinksTabProps) {
  const [links, setLinks] = useState<DocumentAccessLink[]>([])
  const [totalCount, setTotalCount] = useState(0)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [search, setSearch] = useState('')
  const [selectedDocSlug, setSelectedDocSlug] = useState<string>('all')
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending_dispatch' | 'dispatched' | 'active' | 'expired' | 'revoked'>('all')
  const [isLoading, setIsLoading] = useState(false)
  const [copiedToken, setCopiedToken] = useState<string | null>(null)
  const [copiedTriggerToken, setCopiedTriggerToken] = useState<string | null>(null)
  const [dispatchingToken, setDispatchingToken] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  const loadLinks = async (targetPage = page) => {
    setIsLoading(true)
    try {
      const res = await getIssuedLinksAction({
        page: targetPage,
        limit: 25,
        search,
        documentSlug: selectedDocSlug,
        status: statusFilter,
      })
      setLinks(res.links)
      setTotalCount(res.totalCount)
      setPage(res.page)
      setTotalPages(res.totalPages)
    } catch {
      onNotify('error', 'Failed to load issued document links.')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      loadLinks(1)
    }, 250)
    return () => clearTimeout(timer)
  }, [search, selectedDocSlug, statusFilter])

  const handleCopyLink = (token: string) => {
    const baseUrl = window.location.origin
    const url = `${baseUrl}/d/${token}`
    navigator.clipboard.writeText(url)
    setCopiedToken(token)
    setTimeout(() => setCopiedToken(null), 2000)
    onNotify('success', 'Unique download link copied to clipboard!')
  }

  const handleCopyTriggerUrl = (token: string) => {
    const baseUrl = window.location.origin
    const url = `${baseUrl}/api/documents/trigger-dispatch?token=${token}&channel=email`
    navigator.clipboard.writeText(url)
    setCopiedTriggerToken(token)
    setTimeout(() => setCopiedTriggerToken(null), 2000)
    onNotify('success', 'One-click webhook trigger URL copied! Accessing this URL immediately sends the PDF email.')
  }

  const handleDispatch = async (token: string, channel: 'email' | 'n8n' = 'email') => {
    if (!confirm(`Are you sure you want to dispatch the Programme Guide PDF via ${channel === 'email' ? 'Email' : 'n8n Webhook'} to this candidate?`)) return
    setDispatchingToken(token)
    try {
      const res = await dispatchDocumentLinkAction({ token, channel, triggeredBy: 'admin' })
      if (res.success) {
        onNotify('success', res.message || 'Dispatched successfully!')
        loadLinks()
      } else {
        onNotify('error', res.error || 'Failed to dispatch document.')
      }
    } catch {
      onNotify('error', 'Error dispatching document.')
    } finally {
      setDispatchingToken(null)
    }
  }

  const handleRevoke = async (token: string) => {
    if (!confirm('Are you sure you want to revoke this download link immediately?')) return
    startTransition(async () => {
      const res = await revokeDocumentLinkAction(token)
      if (res.success) {
        onNotify('success', res.message || 'Link revoked.')
        loadLinks()
      } else {
        onNotify('error', res.error || 'Failed to revoke link.')
      }
    })
  }

  const handleExtend = async (token: string, hours: number) => {
    startTransition(async () => {
      const res = await extendLinkExpiryAction(token, hours)
      if (res.success) {
        onNotify('success', res.message || `Extended by ${hours} hours.`)
        loadLinks()
      } else {
        onNotify('error', res.error || 'Failed to extend expiry.')
      }
    })
  }

  const getLinkStatus = (link: DocumentAccessLink) => {
    if (link.isRevoked) {
      return {
        label: 'Revoked',
        color: 'bg-red-50 text-red-700 border-red-200',
        icon: <Ban className="w-3 h-3 text-red-600" />,
      }
    }
    const now = new Date().getTime()
    const expires = new Date(link.expiresAt).getTime()
    if (now > expires) {
      return {
        label: 'Expired',
        color: 'bg-amber-50 text-amber-800 border-amber-200',
        icon: <AlertCircle className="w-3 h-3 text-amber-600" />,
      }
    }
    const diffHours = Math.round((expires - now) / (1000 * 60 * 60))
    return {
      label: `Active (${diffHours}h left)`,
      color: 'bg-emerald-50 text-emerald-800 border-emerald-200',
      icon: <CheckCircle2 className="w-3 h-3 text-emerald-600" />,
    }
  }

  return (
    <div className="space-y-4">
      {/* Filter and Search Bar */}
      <div className="p-4 rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[var(--dim)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by candidate name, email, phone or token..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] shadow-2xs"
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Document Filter */}
            <select
              value={selectedDocSlug}
              onChange={(e) => setSelectedDocSlug(e.target.value)}
              className="px-3 py-2 rounded-xl border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] shadow-2xs cursor-pointer"
            >
              <option value="all">All Documents</option>
              {documents.map((d) => (
                <option key={d.slug} value={d.slug}>
                  {d.title}
                </option>
              ))}
            </select>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="px-3 py-2 rounded-xl border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] shadow-2xs cursor-pointer"
            >
              <option value="all">All Statuses</option>
              <option value="pending_dispatch">Pending Dispatch</option>
              <option value="dispatched">Dispatched Only</option>
              <option value="active">Active Only</option>
              <option value="expired">Expired Only</option>
              <option value="revoked">Revoked Only</option>
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between text-2xs text-[var(--dim)] font-mono pt-1 border-t border-[var(--line-2)]">
          <span>Showing {links.length} of {totalCount} issued links</span>
          <span>Automatic 48-Hour Cryptographic Links</span>
        </div>
      </div>

      {/* Table of Issued Links */}
      <div className="rounded-2xl border border-[var(--line-2)] bg-white shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[var(--line-2)] bg-[var(--canvas-subtle)] text-2xs font-mono font-medium uppercase tracking-wider text-[var(--fg-3)]">
                <th className="py-3 px-4">Recipient</th>
                <th className="py-3 px-4">Document</th>
                <th className="py-3 px-4">Dispatch</th>
                <th className="py-3 px-4">Link Status</th>
                <th className="py-3 px-4">Opens &amp; Fetches</th>
                <th className="py-3 px-4">Expires At</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--line-2)] font-sans">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-xs text-[var(--dim)]">
                    Loading issued links...
                  </td>
                </tr>
              ) : links.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-xs text-[var(--dim)] space-y-1">
                    <div>No issued download links found.</div>
                    <div className="text-2xs">When visitors submit the Programme Guide form, their unique links will show up here.</div>
                  </td>
                </tr>
              ) : (
                links.map((link) => {
                  const status = getLinkStatus(link)
                  const isCopied = copiedToken === link.token
                  const isTriggerCopied = copiedTriggerToken === link.token
                  const isDispatching = dispatchingToken === link.token

                  return (
                    <tr key={link.id} className="hover:bg-slate-50/70 transition-colors">
                      {/* Recipient */}
                      <td className="py-3 px-4">
                        <div className="space-y-0.5">
                          <div className="font-bold text-[var(--ink)]">
                            {link.recipientName || 'Prospective Candidate'}
                          </div>
                          <div className="text-2xs font-mono font-medium text-[var(--dim)] flex items-center gap-1.5">
                            <span className="truncate max-w-[170px]">{link.recipientEmail}</span>
                            {link.recipientPhone && <span>· {link.recipientPhone}</span>}
                          </div>
                        </div>
                      </td>

                      {/* Document Slug */}
                      <td className="py-3 px-4">
                        <span className="font-mono font-medium text-2xs px-2 py-0.5 rounded bg-slate-100 text-[var(--ink)] border border-[var(--line-2)]">
                          {link.documentSlug}
                        </span>
                      </td>

                      {/* Dispatch Status */}
                      <td className="py-3 px-4">
                        {link.isDispatched ? (
                          <div className="space-y-0.5">
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-3xs font-mono font-medium uppercase tracking-wider bg-emerald-50 text-emerald-800 border border-emerald-200">
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                              <span>Sent ({link.dispatchChannel || 'Email'})</span>
                            </span>
                            {link.dispatchedAt && (
                              <div className="text-3xs font-mono font-medium text-[var(--dim)]">
                                {new Date(link.dispatchedAt).toLocaleDateString('en-IN', {
                                  day: 'numeric',
                                  month: 'short',
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </div>
                            )}
                          </div>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-3xs font-mono font-medium uppercase tracking-wider bg-amber-50 text-amber-800 border border-amber-200">
                            <Clock className="w-3 h-3 text-amber-600" />
                            <span>Pending Dispatch</span>
                          </span>
                        )}
                      </td>

                      {/* Link Status */}
                      <td className="py-3 px-4">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-3xs font-mono font-medium uppercase tracking-wider border ${status.color}`}>
                          {status.icon}
                          <span>{status.label}</span>
                        </span>
                      </td>

                      {/* Views & Downloads Telemetry */}
                      <td className="py-3 px-4">
                        <div className="space-y-0.5">
                          <div className="font-mono font-medium text-xs text-[var(--ink)]">
                            {link.downloadCount > 0 ? (
                              <span className="text-emerald-700 font-medium">
                                {link.downloadCount} {link.downloadCount > 1 ? 'opens / views' : 'open / view'}
                              </span>
                            ) : (
                              <span className="text-slate-400">Not opened yet</span>
                            )}
                          </div>
                          {link.lastDownloadedAt && (
                            <div className="text-3xs font-mono font-medium text-[var(--dim)]">
                              Last: {new Date(link.lastDownloadedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Expiry */}
                      <td className="py-3 px-4 text-2xs font-mono text-[var(--dim)]">
                        {new Date(link.expiresAt).toLocaleString('en-IN', {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5 flex-wrap">
                          {/* Send / Resend Email Button */}
                          <button
                            type="button"
                            disabled={isDispatching}
                            onClick={() => handleDispatch(link.token, 'email')}
                            className="px-2.5 py-1.5 rounded-lg bg-[var(--yellow)] hover:bg-[#fff940] text-[var(--ink)] font-bold text-2xs inline-flex items-center gap-1 cursor-pointer shadow-2xs transition-all active:scale-95 disabled:opacity-50"
                            title="Send Programme Guide PDF email to candidate"
                          >
                            <Mail className="w-3 h-3" />
                            <span>{link.isDispatched ? 'Resend' : 'Send PDF'}</span>
                          </button>

                          {/* Copy Trigger Webhook URL */}
                          <button
                            type="button"
                            onClick={() => handleCopyTriggerUrl(link.token)}
                            className="p-1.5 rounded-lg border border-[var(--line-2)] hover:bg-slate-100 text-[var(--ink)] transition-colors cursor-pointer"
                            title="Copy custom webhook trigger URL (accessing or clicking this URL triggers PDF email)"
                          >
                            {isTriggerCopied ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <Link2 className="w-3.5 h-3.5 text-blue-600" />
                            )}
                          </button>

                          {/* Copy Download Link */}
                          <button
                            type="button"
                            onClick={() => handleCopyLink(link.token)}
                            className="p-1.5 rounded-lg border border-[var(--line-2)] hover:bg-slate-100 text-[var(--ink)] transition-colors cursor-pointer"
                            title="Copy Unique Download Link"
                          >
                            {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                          </button>

                          {/* Test Open */}
                          <a
                            href={`/d/${link.token}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 rounded-lg border border-[var(--line-2)] hover:bg-slate-100 text-[var(--ink)] transition-colors"
                            title="Open / Test Download Link"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>

                          {/* Extend Expiry +48h */}
                          <button
                            type="button"
                            onClick={() => handleExtend(link.token, 48)}
                            className="p-1.5 rounded-lg border border-amber-200 hover:bg-amber-50 text-amber-800 transition-colors cursor-pointer"
                            title="Extend link expiry by +48 hours"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                          </button>

                          {/* Revoke */}
                          {!link.isRevoked && (
                            <button
                              type="button"
                              onClick={() => handleRevoke(link.token)}
                              className="p-1.5 rounded-lg border border-red-200 hover:bg-red-50 text-red-600 transition-colors cursor-pointer"
                              title="Revoke link immediately"
                            >
                              <Ban className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-[var(--line-2)] bg-[var(--canvas-subtle)] text-xs text-[var(--dim)]">
            <span>
              Page {page} of {totalPages}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => loadLinks(page - 1)}
                className="p-1.5 rounded-lg border border-[var(--line-2)] bg-white hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => loadLinks(page + 1)}
                className="p-1.5 rounded-lg border border-[var(--line-2)] bg-white hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
