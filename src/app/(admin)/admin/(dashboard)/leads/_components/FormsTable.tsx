'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  ExternalLink,
  Copy,
  Check,
  Inbox,
  ArrowRight,
  SlidersHorizontal,
  ShieldCheck,
  ChevronRight,
  Trash2,
} from 'lucide-react'
import { FormConfigItem } from './types'
import { DeleteFormModal } from '../[id]/_components/modals/DeleteFormModal'

interface FormsTableProps {
  forms: FormConfigItem[]
  onDeleteForm?: (slug: string) => void
}

export function FormsTable({
  forms,
  onDeleteForm,
}: FormsTableProps) {
  const router = useRouter()
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null)
  const [formToDelete, setFormToDelete] = useState<FormConfigItem | null>(null)

  const handleCopy = (e: React.MouseEvent, slug: string) => {
    e.stopPropagation()
    navigator.clipboard.writeText(slug)
    setCopiedSlug(slug)
    setTimeout(() => setCopiedSlug(null), 2000)
  }

  const handleRowClick = (formId: string) => {
    router.push(`/admin/leads/${formId}`)
  }

  const handleOpenDelete = (e: React.MouseEvent, form: FormConfigItem) => {
    e.stopPropagation()
    setFormToDelete(form)
  }

  return (
    <div className="bg-white rounded-2xl border border-[var(--line-2)] shadow-2xs overflow-hidden font-sans">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-[var(--line-2)] bg-slate-50/80 text-[11px] font-mono uppercase tracking-wider text-[var(--dim)]">
              <th className="py-3.5 px-5 font-semibold">Form & Public Route</th>
              <th className="py-3.5 px-4 font-semibold">Slug / Key</th>
              <th className="py-3.5 px-4 font-semibold">Submissions</th>
              <th className="py-3.5 px-4 font-semibold">Status</th>
              <th className="py-3.5 px-5 font-semibold text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--line-2)]">
            {forms.map((form) => {
              return (
                <tr
                  key={form.id}
                  onClick={() => handleRowClick(form.id)}
                  className="hover:bg-slate-50/80 transition-colors group cursor-pointer"
                >
                  {/* Column 1: Form Name, Subtext & Route */}
                  <td className="py-4 px-5 align-middle">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm text-[var(--ink)] group-hover:text-blue-900 transition-colors">
                          {form.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 pt-0.5">
                        <span className="text-xs text-[var(--fg-2)] line-clamp-1 max-w-sm hidden sm:inline">
                          {form.description}
                        </span>
                        <a
                          href={form.route}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1 text-[11px] font-mono text-blue-700 hover:text-blue-900 transition-colors shrink-0"
                          title="Open live page in new tab"
                        >
                          <span>{form.route}</span>
                          <ExternalLink className="w-3 h-3 text-blue-500" />
                        </a>
                      </div>
                    </div>
                  </td>

                  {/* Column 2: Slug / Key */}
                  <td className="py-4 px-4 align-middle">
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-100 border border-slate-200 text-[11px] font-mono text-[var(--ink)]">
                      <span>{form.slug}</span>
                      <button
                        type="button"
                        onClick={(e) => handleCopy(e, form.slug)}
                        className="text-[var(--dim)] hover:text-[var(--ink)] cursor-pointer"
                        title="Copy slug"
                      >
                        {copiedSlug === form.slug ? (
                          <Check className="w-3 h-3 text-emerald-600" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                      </button>
                    </div>
                  </td>

                  {/* Column 3: Submissions Count */}
                  <td className="py-4 px-4 align-middle">
                    <Link
                      href={`/admin/inbox?form=${form.slug || form.id}`}
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 hover:bg-slate-200 border border-[var(--line-2)] text-xs font-semibold text-[var(--ink)] transition-colors cursor-pointer"
                      title="View inquiries for this form in Inbox"
                    >
                      <Inbox className="w-3.5 h-3.5 text-[var(--fg-3)]" />
                      <span>{form.submissionCount} {form.submissionCount === 1 ? 'Lead' : 'Leads'}</span>
                      <ArrowRight className="w-3 h-3 opacity-60" />
                    </Link>
                  </td>

                  {/* Column 4: Status */}
                  <td className="py-4 px-4 align-middle">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      <span>{form.status}</span>
                    </span>
                  </td>

                  {/* Column 5: Action (Configure & Delete) */}
                  <td className="py-4 px-5 align-middle text-right">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      <Link
                        href={`/admin/leads/${form.id}`}
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--ink)] hover:bg-blue-950 text-white text-xs font-semibold transition-colors cursor-pointer shadow-2xs"
                        title="Open Form Edit & Details Page"
                      >
                        <SlidersHorizontal className="w-3.5 h-3.5 text-[var(--yellow)]" />
                        <span>Configure</span>
                        <ChevronRight className="w-3 h-3 text-white/60" />
                      </Link>
                      <button
                        type="button"
                        onClick={(e) => handleOpenDelete(e, form)}
                        className="inline-flex items-center justify-center p-1.5 rounded-lg border border-transparent hover:border-rose-200 hover:bg-rose-50 text-[var(--dim)] hover:text-rose-600 transition-colors cursor-pointer"
                        title={`Delete form ${form.name}`}
                        aria-label={`Delete form ${form.name}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Wrong-click proof Delete Form Modal */}
      <DeleteFormModal
        isOpen={!!formToDelete}
        formName={formToDelete?.name || ''}
        formSlug={formToDelete?.slug || ''}
        formRoute={formToDelete?.route || ''}
        submissionsCount={formToDelete?.submissionCount || 0}
        onClose={() => setFormToDelete(null)}
        onSuccess={() => {
          if (formToDelete) {
            onDeleteForm?.(formToDelete.slug)
          }
          setFormToDelete(null)
          router.refresh()
        }}
      />

      {/* Footer Info Banner */}
      <div className="p-3.5 bg-slate-50 border-t border-[var(--line-2)] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[var(--dim)]">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>
            Click any row or &quot;Configure&quot; to open the dedicated form edit page with 2 email templates, webhooks, and fields.
          </span>
        </div>
        <div className="font-mono text-[11px] text-[var(--fg-3)]">
          {forms.length} active forms
        </div>
      </div>
    </div>
  )
}
