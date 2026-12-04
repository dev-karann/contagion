'use client'

import React, { useState, useMemo } from 'react'
import {
  Braces,
  Copy,
  Check,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  User,
  Calendar,
  Building2,
  FileText,
  HelpCircle,
} from 'lucide-react'
import {
  GLOBAL_VARIABLES_MAP,
  extractVariableTokens,
  normalizeVariableTag,
} from '@/lib/globalVariables'

export interface DetectedVariableItem {
  id: string
  rawToken: string
  key: string
  label: string
  category: string
  sampleValue: string
  count: number
  isKnown: boolean
  isDocument: boolean
}

export interface TemplateVariablesResolverProps {
  htmlContent: string
  subject?: string
  onNotify?: (type: 'success' | 'error' | 'info', message: string) => void
}

/**
 * Extracts and categorizes all dynamic {{variable}} tokens from HTML and subject
 */
export function extractVariablesFromContent(htmlContent: string, subject = ''): DetectedVariableItem[] {
  const combined = `${subject}\n${htmlContent}`
  const rawTokens = extractVariableTokens(combined)
  if (rawTokens.length === 0) return []

  // Count occurrences of each token
  const countMap = new Map<string, number>()
  for (const t of rawTokens) {
    const escaped = t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const regex = new RegExp(escaped, 'g')
    const matches = combined.match(regex)
    countMap.set(t, matches ? matches.length : 1)
  }

  return rawTokens.map((token, idx) => {
    const norm = normalizeVariableTag(token)
    const def = GLOBAL_VARIABLES_MAP.get(norm)
    const isDoc = /^[a-z0-9_]+_(url|view_url|viewurl|download_url|trigger_url|expiry)$/i.test(norm)

    let category = 'custom'
    let label = norm.replace(/[_-]/g, ' ')
    let sample = '—'
    let isKnown = false

    if (def) {
      category = def.category
      label = def.label
      sample = def.sample || def.defaultValue || '—'
      isKnown = true
    } else if (isDoc) {
      category = 'document'
      label = `${norm.replace(/[_-]/g, ' ')} (Document)`
      sample = 'https://www.studioincubator.com/docs/...'
      isKnown = true
    }

    return {
      id: `var-${idx}-${norm}`,
      rawToken: token,
      key: norm,
      label,
      category,
      sampleValue: sample,
      count: countMap.get(token) || 1,
      isKnown,
      isDocument: isDoc,
    }
  })
}

export function TemplateVariablesResolver({
  htmlContent,
  subject = '',
  onNotify,
}: TemplateVariablesResolverProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const detectedVariables = useMemo(
    () => extractVariablesFromContent(htmlContent, subject),
    [htmlContent, subject]
  )

  const handleCopyToken = (item: DetectedVariableItem) => {
    navigator.clipboard.writeText(item.rawToken)
    setCopiedId(item.id)
    onNotify?.('info', `Copied ${item.rawToken} to clipboard`)
    setTimeout(() => setCopiedId(null), 2000)
  }

  const getCategoryBadge = (category: string) => {
    switch (category) {
      case 'candidate':
        return {
          label: 'Candidate Profile',
          bg: 'bg-blue-50 border-blue-200 text-blue-800',
          icon: <User className="w-3 h-3 text-blue-600" />,
        }
      case 'programme':
        return {
          label: 'Programme & Term',
          bg: 'bg-purple-50 border-purple-200 text-purple-800',
          icon: <Calendar className="w-3 h-3 text-purple-600" />,
        }
      case 'studio':
        return {
          label: 'Studio Campus',
          bg: 'bg-emerald-50 border-emerald-200 text-emerald-800',
          icon: <Building2 className="w-3 h-3 text-emerald-600" />,
        }
      case 'document':
        return {
          label: 'Document Guide',
          bg: 'bg-amber-50 border-amber-200 text-amber-800',
          icon: <FileText className="w-3 h-3 text-amber-600" />,
        }
      default:
        return {
          label: 'Custom / Imported',
          bg: 'bg-slate-100 border-slate-200 text-slate-700',
          icon: <Sparkles className="w-3 h-3 text-slate-500" />,
        }
    }
  }

  if (detectedVariables.length === 0) {
    return (
      <div className="p-8 text-center bg-white rounded-2xl border border-[var(--line-2)] shadow-2xs space-y-2">
        <Braces className="w-8 h-8 text-[var(--dim)] mx-auto opacity-50" />
        <p className="text-xs font-semibold text-[var(--ink)]">No Dynamic Variables Detected</p>
        <p className="text-[11px] text-[var(--fg-3)] max-w-sm mx-auto leading-relaxed">
          This template uses only static text. Add tokens like <code className="font-mono bg-slate-100 px-1 py-0.5 rounded">{`{{first_name}}`}</code>, <code className="font-mono bg-slate-100 px-1 py-0.5 rounded">{`{{portal_url}}`}</code>, or <code className="font-mono bg-slate-100 px-1 py-0.5 rounded">{`{{credits}}`}</code> to personalize dispatches dynamically.
        </p>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-2xl border border-[var(--line-2)] p-4 sm:p-5 shadow-2xs space-y-4">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--line-2)]">
        <div className="flex items-center gap-2">
          <Braces className="w-4 h-4 text-purple-600" />
          <h4 className="text-xs sm:text-sm font-bold text-[var(--ink)]">
            Variables Detected in Template ({detectedVariables.length})
          </h4>
          <span className="text-[10.5px] font-mono px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200 font-semibold">
            Auto-Sync
          </span>
        </div>
        <div className="flex items-center gap-2 text-2xs text-[var(--dim)] font-mono">
          <span>Click any variable to copy its token</span>
        </div>
      </div>

      {/* Variables Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {detectedVariables.map((item) => {
          const badge = getCategoryBadge(item.category)
          const isCopied = copiedId === item.id

          return (
            <div
              key={item.id}
              className="p-3.5 rounded-xl border border-[var(--line-2)] bg-slate-50/70 hover:bg-slate-50 transition-all space-y-2.5 shadow-3xs"
            >
              {/* Top row: Label & Category Badge */}
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--dim)] block">
                    Variable Purpose
                  </span>
                  <p className="text-xs font-bold text-[var(--ink)] truncate" title={item.label}>
                    {item.label}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span
                    className={`inline-flex items-center gap-1 text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full border ${badge.bg}`}
                  >
                    {badge.icon}
                    <span>{badge.label}</span>
                  </span>
                  {item.count > 1 && (
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-200 text-slate-700 font-semibold" title={`Used ${item.count} times in template`}>
                      {item.count}x
                    </span>
                  )}
                </div>
              </div>

              {/* Token Pill & Sample Value */}
              <div className="space-y-1.5 bg-white p-2.5 rounded-lg border border-[var(--line-2)]">
                <div className="flex items-center justify-between gap-2">
                  <code className="text-xs font-mono font-bold text-purple-900 select-all">
                    {item.rawToken}
                  </code>
                  <span className="text-[10px] font-mono text-emerald-700 font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                    <span>Resolvable</span>
                  </span>
                </div>
                <div className="text-[11px] text-[var(--fg-2)] flex items-center gap-1.5 truncate pt-0.5 border-t border-slate-100">
                  <span className="text-[var(--dim)] font-mono text-[10px]">Sample:</span>
                  <span className="truncate font-medium text-[var(--ink)]" title={item.sampleValue}>
                    &ldquo;{item.sampleValue}&rdquo;
                  </span>
                </div>
              </div>

              {/* Actions row */}
              <div className="flex items-center justify-end gap-1.5 pt-0.5">
                <button
                  type="button"
                  onClick={() => handleCopyToken(item)}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--fg-2)] hover:text-[var(--ink)] px-2.5 py-1 rounded-md hover:bg-white cursor-pointer transition-colors border border-transparent hover:border-[var(--line-2)] shadow-3xs"
                  title="Copy token to clipboard"
                >
                  {isCopied ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-600" />
                      <span className="text-emerald-700 font-semibold">Copied Token</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3 text-[var(--dim)]" />
                      <span>Copy Token</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
