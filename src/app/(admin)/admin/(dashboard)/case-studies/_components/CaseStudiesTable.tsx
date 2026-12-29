'use client'

import React from 'react'
import Link from 'next/link'
import {
  Edit3,
  Star,
  Trash2,
  Image as ImageIcon,
  FolderCode,
  Copy,
  Eye,
  SlidersHorizontal,
} from 'lucide-react'
import type { CaseStudyStatus, CaseStudyWithCategories } from './types'

interface CaseStudiesTableProps {
  items: CaseStudyWithCategories[]
  categoryNameMap: Map<string, string>
  onEdit: (item: CaseStudyWithCategories) => void
  onToggleFeatured: (item: CaseStudyWithCategories) => void
  onChangeStatus: (item: CaseStudyWithCategories, status: CaseStudyStatus) => void
  onDuplicate: (item: CaseStudyWithCategories) => void
  onDeleteOrphan: (item: CaseStudyWithCategories) => void
  busyId: number | null
}

function getStatusBadgeClasses(status: string): string {
  switch (status) {
    case 'published':
      return 'bg-emerald-50 text-emerald-800 border-emerald-200'
    case 'archived':
      return 'bg-slate-100 text-slate-600 border-slate-200'
    default:
      return 'bg-amber-50 text-amber-800 border-amber-200'
  }
}

export function CaseStudiesTable({
  items,
  categoryNameMap,
  onEdit,
  onToggleFeatured,
  onChangeStatus,
  onDuplicate,
  onDeleteOrphan,
  busyId,
}: CaseStudiesTableProps) {
  if (items.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-[var(--line-2)] p-12 text-center">
        <FolderCode className="w-8 h-8 text-[var(--dim)] mx-auto mb-3" />
        <p className="text-sm font-semibold text-ink">No matching case study pages</p>
        <p className="text-xs text-[var(--fg-3)] mt-1 max-w-md mx-auto">
          Add a hardcoded page at{' '}
          <code className="font-mono text-xs bg-canvas-subtle px-1.5 py-0.5 rounded">
            src/app/(frontend)/case-study/&lt;slug&gt;/page.tsx
          </code>{' '}
          and click <strong>Sync Routes</strong> to register it here.
        </p>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-2xl border border-[var(--line-2)] overflow-hidden shadow-2xs">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-canvas-subtle/70 border-b border-[var(--line-2)] text-[10.5px] font-mono uppercase tracking-wider text-[var(--fg-3)]">
              <th className="py-3 px-4 w-12">#</th>
              <th className="py-3 px-4 min-w-[260px]">Case Study Page</th>
              <th className="py-3 px-4 min-w-[180px]">Categories</th>
              <th className="py-3 px-4">Type</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-center">Featured</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--line-2)]/70">
            {items.map((item) => {
              const isBusy = busyId === item.id
              const primaryLabel = item.primaryCategorySlug
                ? categoryNameMap.get(item.primaryCategorySlug) || item.primaryCategorySlug
                : null

              return (
                <tr
                  key={item.id}
                  className={`transition-colors hover:bg-canvas-subtle/40 ${
                    isBusy ? 'opacity-60 pointer-events-none' : ''
                  }`}
                >
                  <td className="py-3.5 px-4 text-xs font-mono text-[var(--fg-3)]">
                    {item.displayOrder}
                  </td>

                  <td className="py-3.5 px-4">
                    <div className="flex items-start gap-3">
                      <div className="w-16 h-12 rounded-lg overflow-hidden border border-[var(--line-2)] bg-canvas-subtle shrink-0 flex items-center justify-center">
                        {item.coverImage ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={item.coverImage}
                            alt={item.coverImageAlt || item.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <ImageIcon className="w-4 h-4 text-[var(--dim)]" />
                        )}
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <Link
                            href={`/admin/case-studies/${item.id}`}
                            className="text-sm font-semibold text-ink hover:text-blue-link transition-colors text-left"
                          >
                            {item.title}
                          </Link>
                        </div>
                        <div className="text-xs font-mono text-[var(--fg-3)] mt-0.5 truncate">
                          {item.routePath}
                          {` · ${Array.isArray(item.sections) ? item.sections.length : 0} sections`}
                          {item.clientName ? ` · ${item.clientName}` : ''}
                          {item.year ? ` · ${item.year}` : ''}
                        </div>
                        {item.excerpt ? (
                          <p className="text-xs text-[var(--fg-2)] mt-1 line-clamp-1 max-w-md">
                            {item.excerpt}
                          </p>
                        ) : (
                          <p className="text-xs text-[var(--dim)] italic mt-1">
                            No excerpt added yet
                          </p>
                        )}
                      </div>
                    </div>
                  </td>

                  <td className="py-3.5 px-4">
                    {item.categories.length === 0 ? (
                      <span className="text-xs text-[var(--dim)] italic">Unassigned</span>
                    ) : (
                      <div className="flex flex-wrap gap-1.5">
                        {item.categories.map((cat) => {
                          const isPrimary = cat.slug === item.primaryCategorySlug
                          return (
                            <span
                              key={cat.id}
                              className={`inline-flex items-center px-2 py-0.5 rounded-full text-2xs font-mono border ${
                                isPrimary
                                  ? 'bg-yellow text-ink border-ink/20 font-medium'
                                  : 'bg-canvas-subtle text-[var(--fg-2)] border-[var(--line-2)]'
                              }`}
                              title={isPrimary ? 'Primary category' : undefined}
                            >
                              {cat.name}
                            </span>
                          )
                        })}
                        {primaryLabel &&
                          !item.categories.some((c) => c.slug === item.primaryCategorySlug) && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-2xs font-mono border bg-yellow text-ink border-ink/20">
                              {primaryLabel}
                            </span>
                          )}
                      </div>
                    )}
                  </td>

                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded text-2xs font-mono border ${
                        item.workType === 'concept'
                          ? 'bg-purple-50 text-purple-700 border-purple-200'
                          : 'bg-blue-50 text-blue-700 border-blue-200'
                      }`}
                    >
                      {item.workType === 'concept' ? 'Concept' : 'Commissioned'}
                    </span>
                  </td>

                  <td className="py-3.5 px-4">
                    <button
                      type="button"
                      onClick={() => {
                        const next: CaseStudyStatus =
                          item.status === 'published' ? 'draft' : 'published'
                        onChangeStatus(item, next)
                      }}
                      title="Click to toggle Published / Draft"
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-2xs font-mono border capitalize cursor-pointer transition-opacity hover:opacity-80 ${getStatusBadgeClasses(
                        item.status
                      )}`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          item.status === 'published'
                            ? 'bg-emerald-500'
                            : item.status === 'archived'
                            ? 'bg-slate-400'
                            : 'bg-amber-500'
                        }`}
                      />
                      {item.status}
                    </button>
                  </td>

                  <td className="py-3.5 px-4 text-center">
                    <button
                      type="button"
                      onClick={() => onToggleFeatured(item)}
                      className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                        item.isFeatured
                          ? 'bg-yellow border-ink/20 text-ink'
                          : 'bg-white border-[var(--line-2)] text-[var(--dim)] hover:text-ink'
                      }`}
                      title={item.isFeatured ? 'Featured (click to remove)' : 'Mark as featured'}
                    >
                      <Star
                        className={`w-3.5 h-3.5 ${item.isFeatured ? 'fill-ink' : ''}`}
                      />
                    </button>
                  </td>

                  <td className="py-3.5 px-4">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => onEdit(item)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[var(--line-2)] bg-white text-xs font-semibold text-[var(--ink)] hover:bg-slate-50 transition-colors cursor-pointer"
                        title="Quick Edit Metadata"
                      >
                        <SlidersHorizontal className="w-3.5 h-3.5" />
                        <span>Quick</span>
                      </button>

                      {(item.status === 'published' || item.uuid) && (
                        <a
                          href={
                            item.status === 'published'
                              ? item.routePath
                              : `/case-study/preview/${item.uuid}`
                          }
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 rounded-lg border border-[var(--line-2)] bg-white text-[var(--fg-2)] hover:text-ink hover:bg-canvas-subtle transition-colors"
                          title={
                            item.status === 'published'
                              ? `Open Live ${item.routePath}`
                              : 'Open Secret Draft Preview'
                          }
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </a>
                      )}

                      <Link
                        href={`/admin/case-studies/${item.id}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[var(--line-2)] bg-white text-xs font-semibold text-[var(--ink)] hover:bg-slate-50 transition-colors"
                        title="Open Section Editor"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </Link>

                      <button
                        type="button"
                        onClick={() => onDuplicate(item)}
                        className="p-1.5 rounded-lg border border-[var(--line-2)] bg-white text-[var(--fg-2)] hover:text-ink hover:bg-canvas-subtle transition-colors cursor-pointer"
                        title="Duplicate Case Study"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => onDeleteOrphan(item)}
                        className="p-1.5 rounded-lg border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 transition-colors cursor-pointer"
                        title="Delete Case Study"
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
    </div>
  )
}
