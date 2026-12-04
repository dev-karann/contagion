'use client'

import React, { useState } from 'react'
import {
  X,
  Copy,
  Check,
  Code2,
  ExternalLink,
  ShieldCheck,
  Eye,
  Zap,
  Globe,
  Sparkles,
  Link2,
} from 'lucide-react'
import { DownloadableDocument } from '@/db/schema'

export interface DocumentVariablesModalProps {
  isOpen: boolean
  document: DownloadableDocument | null
  onClose: () => void
  onNotify?: (type: 'success' | 'error', msg: string) => void
}

export function DocumentVariablesModal({
  isOpen,
  document: doc,
  onClose,
  onNotify,
}: DocumentVariablesModalProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null)

  if (!isOpen || !doc) return null

  const slug = doc.slug || 'document'

  const copyText = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedKey(label)
      if (onNotify) onNotify('success', `Copied ${label} to clipboard!`)
      setTimeout(() => setCopiedKey(null), 2000)
    } catch {
      if (onNotify) onNotify('error', 'Failed to copy to clipboard')
    }
  }

  const variables = [
    {
      id: 'download_url',
      tag: `{{${slug}_url}}`,
      name: 'Dynamic Expiring Download Link',
      icon: <Link2 className="w-4 h-4 text-emerald-600" />,
      badge: 'Download Link',
      badgeColor: 'bg-emerald-50 text-emerald-800 border-emerald-200',
      description:
        'Resolves to the candidate’s personalized, time-expiring cryptographic download link (e.g. /d/sec_8f91...).',
      example: 'https://www.studioincubator.com/d/TOKEN',
    },
    {
      id: 'view_url',
      tag: `{{${slug}_view_url}}`,
      name: 'Protected View-Only Web Reader',
      icon: <Eye className="w-4 h-4 text-blue-600" />,
      badge: 'Protected Reader',
      badgeColor: 'bg-blue-50 text-blue-800 border-blue-200',
      description:
        'Opens document in a secure, canvas-rendered reader with right-click, download, and printing options blocked.',
      example: 'https://www.studioincubator.com/d/TOKEN?view=1',
    },
    {
      id: 'trigger_dispatch_url',
      tag: `{{${slug}_trigger_dispatch_url}}`,
      name: '1-Click Dispatch Webhook Trigger',
      icon: <Zap className="w-4 h-4 text-amber-500" />,
      badge: 'Webhook Action',
      badgeColor: 'bg-amber-50 text-amber-800 border-amber-200',
      description:
        'When accessed by external bots (WhatsApp/n8n) or clicked by admin, automatically marks this link as Dispatched in the registry.',
      example: 'https://www.studioincubator.com/api/documents/trigger-dispatch?token=TOKEN',
    },
  ]

  const apiFilterUrl = `https://www.studioincubator.com/api/documents/requests?slug=${slug}&status=pending`

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs font-sans animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      aria-labelledby="variables-modal-title"
    >
      <div className="relative w-full max-w-2xl bg-white rounded-2xl border border-[var(--line-2)] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-[var(--line-2)] bg-slate-50/80 shrink-0">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[var(--yellow)]/40 border border-[var(--yellow)] text-[var(--ink)] flex items-center justify-center shrink-0">
              <Code2 className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 id="variables-modal-title" className="text-base font-bold text-[var(--ink)]">
                  {doc.title}
                </h3>
                <span className="text-2xs font-mono font-medium px-2 py-0.5 rounded-full bg-white text-[var(--fg-2)] border border-[var(--line-2)] shrink-0">
                  slug: {slug}
                </span>
              </div>
              <p className="text-xs text-[var(--fg-3)] mt-0.5">
                Dedicated dynamic template variables auto-registered for this document.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-[var(--dim)] hover:text-[var(--ink)] hover:bg-slate-200 transition-colors cursor-pointer shrink-0 ml-3"
            title="Close dialog"
            aria-label="Close dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-4">
          <p className="text-xs sm:text-sm text-[var(--fg-2)] leading-relaxed">
            Paste these variables into any email template in <strong>Journey &amp; Automations</strong>, transactional emails, or external webhook templates. Each candidate who submits the form will have these variables dynamically populated with their unique tokens:
          </p>

          {/* Variables List */}
          <div className="space-y-3.5">
            {variables.map((v) => {
              const isCopied = copiedKey === v.tag
              return (
                <div
                  key={v.id}
                  className="p-4 rounded-xl border border-[var(--line-2)] bg-white hover:border-slate-300 transition-colors shadow-2xs space-y-2.5"
                >
                  <div className="flex items-center gap-2">
                    {v.icon}
                    <span className="font-bold text-xs sm:text-sm text-[var(--ink)]">{v.name}</span>
                    <span className={`text-3xs font-mono font-medium px-2 py-0.5 rounded border ${v.badgeColor}`}>
                      {v.badge}
                    </span>
                  </div>

                  {/* Tag display with direct copy button */}
                  <div className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg bg-[var(--canvas-subtle)] border border-[var(--line-2)]">
                    <code className="text-xs sm:text-sm font-mono font-medium text-[var(--ink)] select-all break-all">
                      {v.tag}
                    </code>
                    <button
                      type="button"
                      onClick={() => copyText(v.tag, v.tag)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-mono font-medium transition-colors cursor-pointer shrink-0 ${
                        isCopied
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                          : 'bg-white hover:bg-[var(--yellow)] hover:text-[var(--ink)] text-[var(--fg-2)] border border-[var(--line-2)] shadow-2xs'
                      }`}
                      title="Copy variable tag"
                    >
                      {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{isCopied ? 'Copied!' : 'Copy'}</span>
                    </button>
                  </div>

                  <p className="text-xs text-[var(--fg-2)] leading-relaxed">
                    {v.description}
                  </p>

                  <div className="text-2xs font-mono font-medium text-[var(--dim)] truncate pt-0.5">
                    <span className="text-[var(--fg-3)]">Resolves to:</span> {v.example}
                  </div>
                </div>
              )
            })}
          </div>

          {/* External n8n / API Query Box */}
          <div className="p-4 rounded-xl bg-slate-50 border border-[var(--line-2)] space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono font-medium text-2xs uppercase tracking-wider text-[var(--fg-3)]">
                Dedicated n8n / Webhook Query for this Document
              </span>
              <button
                type="button"
                onClick={() => copyText(apiFilterUrl, 'api_filter')}
                className="text-xs font-mono font-medium text-blue-700 hover:text-blue-900 flex items-center gap-1 cursor-pointer"
              >
                {copiedKey === 'api_filter' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedKey === 'api_filter' ? 'Copied' : 'Copy Query URL'}</span>
              </button>
            </div>
            <code className="block text-xs font-mono font-medium p-2.5 rounded-lg bg-white border border-[var(--line-2)] text-[var(--ink)] overflow-x-auto break-all select-all">
              {apiFilterUrl}
            </code>
            <p className="text-2xs text-[var(--dim)]">
              Use this endpoint in your n8n or WhatsApp webhook node to fetch only pending requests specifically for <strong>{doc.title}</strong>.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-[var(--line-2)] bg-[var(--canvas-subtle)] flex items-center justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-mono font-medium bg-[var(--ink)] text-[var(--yellow)] hover:brightness-110 transition-all cursor-pointer shadow-xs"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  )
}
