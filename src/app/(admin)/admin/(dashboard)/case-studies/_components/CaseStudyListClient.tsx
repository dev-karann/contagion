'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import type { CaseStudy } from '@/db/schema'
import { deleteCaseStudyAction } from '@/app/(admin)/_actions/caseStudyActions'
import { Plus, ExternalLink, Pencil, Trash2 } from 'lucide-react'

interface CaseStudyListClientProps {
  initialItems: CaseStudy[]
}

export default function CaseStudyListClient({ initialItems }: CaseStudyListClientProps) {
  const router = useRouter()
  const [items, setItems] = useState<CaseStudy[]>(initialItems)
  const [deletingId, setDeletingId] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function handleDelete(id: number, title: string) {
    if (!confirm(`Delete case study "${title}"? This cannot be undone.`)) return
    setDeletingId(id)
    setError(null)
    const res = await deleteCaseStudyAction(id)
    setDeletingId(null)
    if (!res.success) {
      setError(res.error || 'Failed to delete case study')
      return
    }
    setItems((prev) => prev.filter((item) => item.id !== id))
    router.refresh()
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl-minus font-semibold text-[var(--ink)]">Case Studies</h1>
          <p className="text-sm-plus text-[var(--fg-2)] mt-1">
            Hybrid case studies at <code className="font-mono text-xs">/case-study/[slug]</code> — use modular blocks or a custom TSX component.
          </p>
        </div>
        <Link
          href="/admin/case-studies/new"
          className="inline-flex items-center gap-2 rounded-lg bg-[var(--yellow)] px-4 py-2.5 text-sm-minus font-semibold text-[var(--ink)] border border-[var(--ink)]/15 hover:opacity-90 transition"
        >
          <Plus className="w-4 h-4" />
          New Case Study
        </Link>
      </div>

      {error && (
        <div className="rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}

      {items.length === 0 ? (
        <div className="rounded-xl border border-[var(--line-2)] bg-white p-12 text-center">
          <p className="text-base font-medium text-[var(--ink)]">No case studies yet</p>
          <p className="text-sm text-[var(--fg-3)] mt-1">
            Create your first case study using modular blocks or a custom TSX component.
          </p>
          <Link
            href="/admin/case-studies/new"
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[var(--ink)] px-4 py-2 text-sm-minus font-medium text-white hover:opacity-90 transition"
          >
            <Plus className="w-4 h-4" />
            Create Case Study
          </Link>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-[var(--line-2)] bg-white">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[var(--line-2)] bg-[var(--bg)] text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)]">
                <th className="py-3 px-4">Title &amp; Slug</th>
                <th className="py-3 px-4">Client / Industry</th>
                <th className="py-3 px-4">Render Mode</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--line-2)] text-sm">
              {items.map((item) => (
                <tr key={item.id} className="hover:bg-[var(--bg)]/50 transition">
                  <td className="py-3.5 px-4">
                    <div className="font-medium text-[var(--ink)]">{item.title}</div>
                    <div className="text-xs font-mono text-[var(--fg-3)] mt-0.5">
                      /case-study/{item.slug}
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-[var(--fg-2)]">
                    <div>{item.clientName || '—'}</div>
                    {item.industry && (
                      <div className="text-xs text-[var(--fg-3)]">{item.industry}</div>
                    )}
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="inline-flex items-center rounded-md border border-[var(--line-2)] bg-[var(--bg)] px-2 py-0.5 text-2xs font-mono uppercase text-[var(--fg-2)]">
                      {item.renderMode === 'custom_component'
                        ? `custom: ${item.componentKey || 'unset'}`
                        : `blocks (${item.blocks?.length || 0})`}
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-2xs font-mono uppercase ${
                        item.status === 'published'
                          ? 'bg-[var(--yellow)] text-[var(--ink)]'
                          : 'bg-[var(--bg)] text-[var(--fg-3)] border border-[var(--line-2)]'
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="inline-flex items-center gap-2">
                      {item.status === 'published' && (
                        <Link
                          href={`/case-study/${item.slug}`}
                          target="_blank"
                          className="p-1.5 rounded-md text-[var(--fg-3)] hover:text-[var(--blue-link)] hover:bg-[var(--bg)] transition"
                          title="View live"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </Link>
                      )}
                      <Link
                        href={`/admin/case-studies/${item.id}`}
                        className="p-1.5 rounded-md text-[var(--fg-3)] hover:text-[var(--ink)] hover:bg-[var(--bg)] transition"
                        title="Edit"
                      >
                        <Pencil className="w-4 h-4" />
                      </Link>
                      <button
                        type="button"
                        disabled={deletingId === item.id}
                        onClick={() => handleDelete(item.id, item.title)}
                        className="p-1.5 rounded-md text-[var(--fg-3)] hover:text-red-600 hover:bg-red-50 transition disabled:opacity-40"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
